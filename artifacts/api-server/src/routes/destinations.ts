import { Router, type IRouter } from "express";
import { eq, count, min } from "drizzle-orm";
import { db, destinationsTable, propertiesTable } from "@workspace/db";
import {
  ListDestinationsResponse,
  ListFeaturedDestinationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/destinations", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(destinationsTable)
    .orderBy(destinationsTable.name);
  res.json(ListDestinationsResponse.parse(rows));
});

router.get("/destinations/featured", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      slug: destinationsTable.slug,
      name: destinationsTable.name,
      region: destinationsTable.region,
      description: destinationsTable.description,
      latitude: destinationsTable.latitude,
      longitude: destinationsTable.longitude,
      heroImage: destinationsTable.heroImage,
      propertyCount: count(propertiesTable.id),
      startingPrice: min(propertiesTable.pricePerNight),
    })
    .from(destinationsTable)
    .leftJoin(
      propertiesTable,
      eq(propertiesTable.destinationSlug, destinationsTable.slug),
    )
    .groupBy(destinationsTable.slug)
    .orderBy(destinationsTable.name);

  const out = rows.map((r) => ({
    ...r,
    startingPrice: r.startingPrice == null ? null : Number(r.startingPrice),
  }));
  res.json(ListFeaturedDestinationsResponse.parse(out));
});

export default router;
