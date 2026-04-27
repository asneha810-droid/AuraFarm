import { Router, type IRouter } from "express";
import { eq, ilike, and, or, desc, sql, count, gt } from "drizzle-orm";
import { db, propertiesTable, bookingsTable } from "@workspace/db";
import {
  ListPropertiesQueryParams,
  ListPropertiesResponse,
  ListPopularPropertiesResponse,
  GetPropertyParams,
  GetPropertyResponse,
  CheckAvailabilityParams,
  CheckAvailabilityQueryParams,
  CheckAvailabilityResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/properties", async (req, res): Promise<void> => {
  const parsed = ListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { destinationSlug, search } = parsed.data;
  const conditions = [];
  if (destinationSlug) {
    conditions.push(eq(propertiesTable.destinationSlug, destinationSlug));
  }
  if (search) {
    const pattern = `%${search}%`;
    conditions.push(
      or(
        ilike(propertiesTable.name, pattern),
        ilike(propertiesTable.location, pattern),
        ilike(propertiesTable.description, pattern),
      )!,
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const rows = await db
    .select()
    .from(propertiesTable)
    .where(where)
    .orderBy(desc(propertiesTable.rating), propertiesTable.name);
  res.json(ListPropertiesResponse.parse(rows));
});

router.get("/properties/popular", async (_req, res): Promise<void> => {
  const popular = await db
    .select({
      id: propertiesTable.id,
      bookings: count(bookingsTable.id),
    })
    .from(propertiesTable)
    .leftJoin(bookingsTable, eq(bookingsTable.propertyId, propertiesTable.id))
    .groupBy(propertiesTable.id)
    .orderBy(desc(count(bookingsTable.id)), desc(propertiesTable.rating))
    .limit(6);

  const ids = popular.map((p) => p.id);
  if (ids.length === 0) {
    res.json(ListPopularPropertiesResponse.parse([]));
    return;
  }
  const rows = await db
    .select()
    .from(propertiesTable)
    .where(sql`${propertiesTable.id} = ANY(${ids})`);

  const ordered = ids
    .map((id) => rows.find((r) => r.id === id))
    .filter((r): r is (typeof rows)[number] => r !== undefined);

  res.json(ListPopularPropertiesResponse.parse(ordered));
});

router.get("/properties/:id", async (req, res): Promise<void> => {
  const params = GetPropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Property not found" });
    return;
  }
  res.json(GetPropertyResponse.parse(row));
});

router.get("/properties/:id/availability", async (req, res): Promise<void> => {
  const params = CheckAvailabilityParams.safeParse(req.params);
  const query = CheckAvailabilityQueryParams.safeParse(req.query);
  if (!params.success || !query.success) {
    res.status(400).json({
      error: params.success
        ? query.error!.message
        : params.error.message,
    });
    return;
  }
  const { id } = params.data;
  const { checkIn, checkOut } = query.data;

  const [property] = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.id, id));
  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  const checkInDate =
    checkIn instanceof Date ? checkIn : new Date(checkIn as unknown as string);
  const checkOutDate =
    checkOut instanceof Date
      ? checkOut
      : new Date(checkOut as unknown as string);

  const msPerNight = 1000 * 60 * 60 * 24;
  const nights = Math.max(
    0,
    Math.round((checkOutDate.getTime() - checkInDate.getTime()) / msPerNight),
  );

  const checkInIso = checkInDate.toISOString().slice(0, 10);
  const checkOutIso = checkOutDate.toISOString().slice(0, 10);

  // Conflicting bookings: confirmed bookings where date ranges overlap.
  const [conflicts] = await db
    .select({ c: count() })
    .from(bookingsTable)
    .where(
      and(
        eq(bookingsTable.propertyId, id),
        eq(bookingsTable.status, "confirmed"),
        gt(bookingsTable.checkOut, checkInIso),
        sql`${bookingsTable.checkIn} < ${checkOutIso}`,
      ),
    );

  const conflictingBookings = Number(conflicts?.c ?? 0);
  const available = nights > 0 && conflictingBookings === 0;
  const totalPrice = nights * property.pricePerNight;

  res.json(
    CheckAvailabilityResponse.parse({
      available,
      nights,
      totalPrice,
      conflictingBookings,
    }),
  );
});

export default router;
