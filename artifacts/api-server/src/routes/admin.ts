import { Router, type IRouter, type Response } from "express";
import { eq, sql, count, desc, gte, asc } from "drizzle-orm";
import {
  db,
  propertiesTable,
  bookingsTable,
  contactMessagesTable,
  destinationsTable,
} from "@workspace/db";
import {
  GetAdminStatsResponse,
  ListAdminPropertiesResponse,
  CreatePropertyBody,
  UpdatePropertyParams,
  UpdatePropertyBody,
  UpdatePropertyResponse,
  DeletePropertyParams,
  ListAdminBookingsResponse,
  UpdateBookingStatusParams,
  UpdateBookingStatusBody,
  UpdateBookingStatusResponse,
  ListContactMessagesResponse,
} from "@workspace/api-zod";
import { type AuthRequest, requireAdmin } from "../lib/auth";

const router: IRouter = Router();

router.use(requireAdmin);

router.get("/admin/stats", async (_req: AuthRequest, res: Response): Promise<void> => {
  const [propCount] = await db
    .select({ c: count() })
    .from(propertiesTable);
  const [bookingCount] = await db
    .select({ c: count() })
    .from(bookingsTable);
  const [activeCount] = await db
    .select({ c: count() })
    .from(bookingsTable)
    .where(eq(bookingsTable.status, "confirmed"));
  const [cancelledCount] = await db
    .select({ c: count() })
    .from(bookingsTable)
    .where(eq(bookingsTable.status, "cancelled"));
  const [revenueRow] = await db
    .select({
      total: sql<number>`COALESCE(SUM(${bookingsTable.totalPrice}), 0)`,
    })
    .from(bookingsTable)
    .where(eq(bookingsTable.status, "confirmed"));
  const [unread] = await db
    .select({ c: count() })
    .from(contactMessagesTable)
    .where(eq(contactMessagesTable.read, false));

  const today = new Date().toISOString().slice(0, 10);
  const upcomingRows = await db
    .select()
    .from(bookingsTable)
    .innerJoin(
      propertiesTable,
      eq(bookingsTable.propertyId, propertiesTable.id),
    )
    .where(
      sql`${bookingsTable.status} = 'confirmed' AND ${bookingsTable.checkIn} >= ${today}`,
    )
    .orderBy(asc(bookingsTable.checkIn))
    .limit(5);

  const byDest = await db
    .select({
      destinationSlug: propertiesTable.destinationSlug,
      destinationName: destinationsTable.name,
      count: count(bookingsTable.id),
    })
    .from(bookingsTable)
    .innerJoin(
      propertiesTable,
      eq(bookingsTable.propertyId, propertiesTable.id),
    )
    .innerJoin(
      destinationsTable,
      eq(propertiesTable.destinationSlug, destinationsTable.slug),
    )
    .groupBy(propertiesTable.destinationSlug, destinationsTable.name)
    .orderBy(desc(count(bookingsTable.id)));

  res.json(
    GetAdminStatsResponse.parse({
      totalProperties: Number(propCount?.c ?? 0),
      totalBookings: Number(bookingCount?.c ?? 0),
      activeBookings: Number(activeCount?.c ?? 0),
      cancelledBookings: Number(cancelledCount?.c ?? 0),
      totalRevenue: Number(revenueRow?.total ?? 0),
      unreadMessages: Number(unread?.c ?? 0),
      upcomingCheckIns: upcomingRows.map((r) => ({
        ...r.bookings,
        property: r.properties,
      })),
      bookingsByDestination: byDest.map((r) => ({
        destinationSlug: r.destinationSlug,
        destinationName: r.destinationName,
        count: Number(r.count),
      })),
    }),
  );
  void gte;
});

router.get("/admin/properties", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(propertiesTable)
    .orderBy(desc(propertiesTable.createdAt));
  res.json(ListAdminPropertiesResponse.parse(rows));
});

router.post("/admin/properties", async (req, res): Promise<void> => {
  const parsed = CreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(propertiesTable)
    .values(parsed.data)
    .returning();
  res.status(201).json(row);
});

router.patch("/admin/properties/:id", async (req, res): Promise<void> => {
  const params = UpdatePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (Object.keys(parsed.data).length === 0) {
    const [row] = await db
      .select()
      .from(propertiesTable)
      .where(eq(propertiesTable.id, params.data.id));
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(UpdatePropertyResponse.parse(row));
    return;
  }
  const [row] = await db
    .update(propertiesTable)
    .set(parsed.data)
    .where(eq(propertiesTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(UpdatePropertyResponse.parse(row));
});

router.delete("/admin/properties/:id", async (req, res): Promise<void> => {
  const params = DeletePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db
    .delete(propertiesTable)
    .where(eq(propertiesTable.id, params.data.id));
  res.sendStatus(204);
});

router.get("/admin/bookings", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(bookingsTable)
    .innerJoin(
      propertiesTable,
      eq(bookingsTable.propertyId, propertiesTable.id),
    )
    .orderBy(desc(bookingsTable.createdAt));
  const out = rows.map((r) => ({
    ...r.bookings,
    property: r.properties,
  }));
  res.json(ListAdminBookingsResponse.parse(out));
});

router.patch(
  "/admin/bookings/:id/status",
  async (req, res): Promise<void> => {
    const params = UpdateBookingStatusParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const parsed = UpdateBookingStatusBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [row] = await db
      .update(bookingsTable)
      .set({ status: parsed.data.status })
      .where(eq(bookingsTable.id, params.data.id))
      .returning();
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(UpdateBookingStatusResponse.parse(row));
  },
);

router.get("/admin/contact-messages", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(contactMessagesTable)
    .orderBy(desc(contactMessagesTable.createdAt));
  // Mark as read on view
  const unreadIds = rows.filter((r) => !r.read).map((r) => r.id);
  if (unreadIds.length > 0) {
    await db
      .update(contactMessagesTable)
      .set({ read: true })
      .where(sql`${contactMessagesTable.id} = ANY(${unreadIds})`);
  }
  res.json(ListContactMessagesResponse.parse(rows));
});

export default router;
