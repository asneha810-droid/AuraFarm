import { pgTable, text, doublePrecision } from "drizzle-orm/pg-core";

export const destinationsTable = pgTable("destinations", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  region: text("region").notNull(),
  description: text("description").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  heroImage: text("hero_image").notNull(),
});

export type Destination = typeof destinationsTable.$inferSelect;
export type InsertDestination = typeof destinationsTable.$inferInsert;
