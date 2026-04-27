import { Router, type IRouter, type Response } from "express";
import { eq, and, gt, sql, desc } from "drizzle-orm";
import { db, bookingsTable, propertiesTable } from "@workspace/db";
import {
  CreateBookingBody,
  ListMyBookingsResponse,
  GetBookingParams,
  GetBookingResponse,
  CancelBookingParams,
  CancelBookingResponse,
} from "@workspace/api-zod";
import { type AuthRequest, requireAuth } from "../lib/auth";
import { sendBookingConfirmationEmail } from "../lib/email";

const router: IRouter = Router();

function nightsBetween(checkIn: Date, checkOut: Date): number {
  const ms = 1000 * 60 * 60 * 24;
  return Math.max(
    0,
    Math.round((checkOut.getTime() - checkIn.getTime()) / ms),
  );
}

router.post(
  "/bookings",
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    const parsed = CreateBookingBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const data = parsed.data;
    const checkIn =
      data.checkIn instanceof Date
        ? data.checkIn
        : new Date(data.checkIn as unknown as string);
    const checkOut =
      data.checkOut instanceof Date
        ? data.checkOut
        : new Date(data.checkOut as unknown as string);
    const nights = nightsBetween(checkIn, checkOut);
    if (nights <= 0) {
      res.status(400).json({ error: "Check-out must be after check-in" });
      return;
    }

    const [property] = await db
      .select()
      .from(propertiesTable)
      .where(eq(propertiesTable.id, data.propertyId));
    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }
    if (data.guests > property.maxGuests) {
      res
        .status(400)
        .json({ error: `Maximum ${property.maxGuests} guests allowed` });
      return;
    }

    const checkInIso = checkIn.toISOString().slice(0, 10);
    const checkOutIso = checkOut.toISOString().slice(0, 10);

    const conflicts = await db
      .select({ id: bookingsTable.id })
      .from(bookingsTable)
      .where(
        and(
          eq(bookingsTable.propertyId, data.propertyId),
          eq(bookingsTable.status, "confirmed"),
          gt(bookingsTable.checkOut, checkInIso),
          sql`${bookingsTable.checkIn} < ${checkOutIso}`,
        ),
      );
    if (conflicts.length > 0) {
      res
        .status(400)
        .json({ error: "These dates are no longer available" });
      return;
    }

    const totalPrice = nights * property.pricePerNight;

    const [booking] = await db
      .insert(bookingsTable)
      .values({
        propertyId: data.propertyId,
        userId: req.userId!,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
        guests: data.guests,
        checkIn: checkInIso,
        checkOut: checkOutIso,
        nights,
        totalPrice,
        notes: data.notes ?? null,
        status: "confirmed",
      })
      .returning();

    void sendBookingConfirmationEmail({
      to: data.guestEmail,
      guestName: data.guestName,
      propertyName: property.name,
      location: property.location,
      checkIn: checkInIso,
      checkOut: checkOutIso,
      guests: data.guests,
      totalPrice,
      bookingId: booking!.id,
    });

    res.status(201).json(booking);
  },
);

router.get(
  "/bookings/me",
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    const rows = await db
      .select()
      .from(bookingsTable)
      .innerJoin(
        propertiesTable,
        eq(bookingsTable.propertyId, propertiesTable.id),
      )
      .where(eq(bookingsTable.userId, req.userId!))
      .orderBy(desc(bookingsTable.createdAt));
    const out = rows.map((r) => ({
      ...r.bookings,
      property: r.properties,
    }));
    res.json(ListMyBookingsResponse.parse(out));
  },
);

router.get(
  "/bookings/:id",
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    const params = GetBookingParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const [row] = await db
      .select()
      .from(bookingsTable)
      .innerJoin(
        propertiesTable,
        eq(bookingsTable.propertyId, propertiesTable.id),
      )
      .where(eq(bookingsTable.id, params.data.id));
    if (!row) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    if (row.bookings.userId !== req.userId && !req.isAdmin) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    res.json(
      GetBookingResponse.parse({
        ...row.bookings,
        property: row.properties,
      }),
    );
  },
);

router.post(
  "/bookings/:id/cancel",
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    const params = CancelBookingParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const [existing] = await db
      .select()
      .from(bookingsTable)
      .where(eq(bookingsTable.id, params.data.id));
    if (!existing) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    if (existing.userId !== req.userId && !req.isAdmin) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    const [updated] = await db
      .update(bookingsTable)
      .set({ status: "cancelled" })
      .where(eq(bookingsTable.id, params.data.id))
      .returning();
    res.json(CancelBookingResponse.parse(updated));
  },
);

export default router;
