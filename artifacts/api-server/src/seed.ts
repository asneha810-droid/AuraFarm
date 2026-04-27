import { db, destinationsTable, propertiesTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { logger } from "./lib/logger";

interface SeedDestination {
  slug: string;
  name: string;
  region: string;
  description: string;
  latitude: number;
  longitude: number;
  heroImage: string;
}

interface SeedProperty {
  name: string;
  location: string;
  destinationSlug: string;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  description: string;
  amenities: string[];
  images: string[];
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  host: string;
}

const destinations: SeedDestination[] = [
  {
    slug: "manali",
    name: "Manali",
    region: "Himachal Pradesh",
    description:
      "Pine-shrouded valleys, snow-dusted ridgelines, and the Beas river running cold and quick. Wake up to the smell of woodsmoke and mountain air.",
    latitude: 32.2396,
    longitude: 77.1887,
    heroImage: "/images/manali-hero-0.jpg",
  },
  {
    slug: "munnar",
    name: "Munnar",
    region: "Kerala",
    description:
      "Endless tea hills folded into clouds, kissed by morning mist. Slow mornings, slower afternoons, and the gentle scent of cardamom on every breeze.",
    latitude: 10.0889,
    longitude: 77.0595,
    heroImage: "/images/munnar-hero-0.jpg",
  },
  {
    slug: "goa",
    name: "Goa",
    region: "Goa",
    description:
      "Palm-lined sands, Portuguese tile, and the kind of sunsets that re-set your nervous system. Find the quiet beaches; we know the people who live on them.",
    latitude: 15.2993,
    longitude: 74.124,
    heroImage: "/images/goa-hero-0.jpg",
  },
  {
    slug: "udaipur",
    name: "Udaipur",
    region: "Rajasthan",
    description:
      "Lake palaces that float at dawn, marble courtyards, and a city that has perfected the art of evening light. Stay in a haveli that feels like a heirloom.",
    latitude: 24.5854,
    longitude: 73.7125,
    heroImage: "/images/udaipur-hero-0.jpg",
  },
  {
    slug: "coorg",
    name: "Coorg",
    region: "Karnataka",
    description:
      "Coffee under canopy, rivers you can walk into, and homes that smell of cardamom-roasted beans. The Western Ghats at their most generous.",
    latitude: 12.4244,
    longitude: 75.7382,
    heroImage: "/images/coorg-hero-0.jpg",
  },
  {
    slug: "rishikesh",
    name: "Rishikesh",
    region: "Uttarakhand",
    description:
      "The Ganges turning emerald between Himalayan foothills. Stay close to the river — close enough to hear it through the night.",
    latitude: 30.0869,
    longitude: 78.2676,
    heroImage: "/images/rishikesh-hero-0.jpg",
  },
  {
    slug: "pondicherry",
    name: "Pondicherry",
    region: "Tamil Nadu",
    description:
      "Bougainvillea spilling over yellow walls, French-quarter cafes, and the quietest stretch of the Coromandel. Slower than slow.",
    latitude: 11.9416,
    longitude: 79.8083,
    heroImage: "/images/pondicherry-hero-0.jpg",
  },
  {
    slug: "darjeeling",
    name: "Darjeeling",
    region: "West Bengal",
    description:
      "Tea estates climbing into clouds, Kanchenjunga at sunrise, and the satisfying creak of a colonial wooden floorboard. Bring a sweater.",
    latitude: 27.041,
    longitude: 88.2663,
    heroImage: "/images/darjeeling-hero-0.jpg",
  },
];

const propertiesByDest: Record<string, SeedProperty[]> = {
  manali: [
    {
      name: "Pinecone Cabin",
      location: "Old Manali, Himachal Pradesh",
      destinationSlug: "manali",
      pricePerNight: 4800,
      rating: 4.8,
      reviewCount: 142,
      description:
        "A four-room timber cabin tucked into the deodar trees above Old Manali, with a stone hearth, an iron kettle that's always warm, and a balcony that faces the Hidimba forest. Breakfast is parathas and apple jam.",
      amenities: ["Wood-burning fireplace", "Mountain view", "Heated rooms", "Breakfast included", "Wi-Fi", "Hot water"],
      images: ["/images/manali-prop-0.jpg", "/images/manali-prop-1.jpg", "/images/manali-prop-2.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Tashi & Pema",
    },
    {
      name: "Solang View Lodge",
      location: "Solang Valley, Himachal Pradesh",
      destinationSlug: "manali",
      pricePerNight: 6200,
      rating: 4.9,
      reviewCount: 88,
      description:
        "A three-bedroom alpine lodge with floor-to-ceiling glass that opens onto Solang's snowfields. Snowshoes by the door in winter, a wildflower meadow in summer.",
      amenities: ["Snow view", "Fireplace", "Hot tub", "Breakfast included", "Heated floors", "Wi-Fi"],
      images: ["/images/manali-prop-1.jpg", "/images/manali-prop-2.jpg", "/images/manali-prop-0.jpg"],
      bedrooms: 3,
      bathrooms: 3,
      maxGuests: 6,
      host: "Anil",
    },
    {
      name: "Vashisht Stone House",
      location: "Vashisht, Himachal Pradesh",
      destinationSlug: "manali",
      pricePerNight: 3600,
      rating: 4.6,
      reviewCount: 210,
      description:
        "A two-room stone-and-slate cottage above the hot springs of Vashisht, with a kitchen garden of mint and oregano and a host who teaches you to make siddu.",
      amenities: ["Kitchen garden", "Hot springs nearby", "Fireplace", "Wi-Fi", "Pet friendly"],
      images: ["/images/manali-prop-2.jpg", "/images/manali-prop-0.jpg", "/images/manali-prop-1.jpg"],
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 3,
      host: "Reema",
    },
  ],
  munnar: [
    {
      name: "Tea Garden Bungalow",
      location: "Chinnakanal, Kerala",
      destinationSlug: "munnar",
      pricePerNight: 5400,
      rating: 4.9,
      reviewCount: 167,
      description:
        "A planter's bungalow on a working tea estate. Wraparound veranda, heritage furniture, and a guided morning walk through the leaf-plucking lines.",
      amenities: ["Tea estate walks", "Veranda", "Breakfast included", "Wi-Fi", "Library"],
      images: ["/images/munnar-prop-0.jpg", "/images/munnar-prop-1.jpg", "/images/munnar-prop-2.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Joseph & Mary",
    },
    {
      name: "Misty Hills Cottage",
      location: "Pothamedu, Kerala",
      destinationSlug: "munnar",
      pricePerNight: 4200,
      rating: 4.7,
      reviewCount: 124,
      description:
        "A one-room hill cottage with a private garden, where the mist rolls in by 5pm and stays till sunrise. Includes a hot stone bath outside.",
      amenities: ["Private garden", "Outdoor bath", "Mountain view", "Breakfast included", "Wi-Fi"],
      images: ["/images/munnar-prop-1.jpg", "/images/munnar-prop-2.jpg", "/images/munnar-prop-0.jpg"],
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      host: "Saji",
    },
    {
      name: "Cardamom Hills Retreat",
      location: "Anaerangal, Kerala",
      destinationSlug: "munnar",
      pricePerNight: 7800,
      rating: 4.8,
      reviewCount: 96,
      description:
        "A four-bedroom estate house surrounded by spice plantations. Breakfasts of appam and stew, and a dinner table that becomes a long conversation.",
      amenities: ["Spice plantation tour", "All meals included", "Pool", "Veranda", "Wi-Fi"],
      images: ["/images/munnar-prop-2.jpg", "/images/munnar-prop-0.jpg", "/images/munnar-prop-1.jpg"],
      bedrooms: 4,
      bathrooms: 4,
      maxGuests: 8,
      host: "The Kurien Family",
    },
  ],
  goa: [
    {
      name: "Casa Bougainvillea",
      location: "Assagao, North Goa",
      destinationSlug: "goa",
      pricePerNight: 8500,
      rating: 4.9,
      reviewCount: 203,
      description:
        "A restored 1940s Portuguese villa with a lap pool, a courtyard of frangipani, and bicycles to ride to the beach. Five minutes from the quietest cafes in Assagao.",
      amenities: ["Private pool", "Bicycles", "Air conditioning", "Wi-Fi", "Breakfast included", "Garden"],
      images: ["/images/goa-prop-0.jpg", "/images/goa-prop-1.jpg", "/images/goa-prop-2.jpg"],
      bedrooms: 3,
      bathrooms: 3,
      maxGuests: 6,
      host: "Lavinia",
    },
    {
      name: "Palm & Surf Hut",
      location: "Patnem Beach, South Goa",
      destinationSlug: "goa",
      pricePerNight: 3400,
      rating: 4.6,
      reviewCount: 185,
      description:
        "A two-bedroom beachfront hut on the calmer end of Patnem. The waves are your alarm clock. Surfboards on the porch.",
      amenities: ["Beachfront", "Surfboards", "Hammocks", "Wi-Fi", "Outdoor shower"],
      images: ["/images/goa-prop-1.jpg", "/images/goa-prop-2.jpg", "/images/goa-prop-0.jpg"],
      bedrooms: 2,
      bathrooms: 1,
      maxGuests: 4,
      host: "Reuben",
    },
    {
      name: "Saudade Riverside",
      location: "Aldona, North Goa",
      destinationSlug: "goa",
      pricePerNight: 6200,
      rating: 4.8,
      reviewCount: 119,
      description:
        "An indigo-shuttered house on the Mapusa river, with a kayak at the foot of the garden and a kitchen full of Goan recipes you'll learn before you leave.",
      amenities: ["River access", "Kayak", "Cooking class", "Air conditioning", "Wi-Fi", "Garden"],
      images: ["/images/goa-prop-2.jpg", "/images/goa-prop-0.jpg", "/images/goa-prop-1.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Gabriella",
    },
  ],
  udaipur: [
    {
      name: "Haveli of Blue Doors",
      location: "Old City, Udaipur",
      destinationSlug: "udaipur",
      pricePerNight: 7400,
      rating: 4.9,
      reviewCount: 158,
      description:
        "A 19th-century haveli on a quiet lane near Pichola, with frescoed ceilings, a rooftop that looks across to the City Palace, and chai brought up at sunset.",
      amenities: ["Rooftop terrace", "Lake view", "Heritage building", "Air conditioning", "Wi-Fi", "Breakfast included"],
      images: ["/images/udaipur-prop-0.jpg", "/images/udaipur-prop-1.jpg", "/images/udaipur-prop-2.jpg"],
      bedrooms: 3,
      bathrooms: 3,
      maxGuests: 6,
      host: "Kunal & Ritika",
    },
    {
      name: "Lakeside Heritage House",
      location: "Lake Pichola, Udaipur",
      destinationSlug: "udaipur",
      pricePerNight: 9200,
      rating: 4.9,
      reviewCount: 94,
      description:
        "Built into the ghats themselves. Step out of your room onto the water. Long dinners under the marble archways.",
      amenities: ["Lake-front", "Boat ride included", "Air conditioning", "Wi-Fi", "All meals", "Concierge"],
      images: ["/images/udaipur-prop-1.jpg", "/images/udaipur-prop-2.jpg", "/images/udaipur-prop-0.jpg"],
      bedrooms: 4,
      bathrooms: 4,
      maxGuests: 8,
      host: "Maharaj Family",
    },
    {
      name: "Mewar Courtyard Suite",
      location: "Hanuman Ghat, Udaipur",
      destinationSlug: "udaipur",
      pricePerNight: 4800,
      rating: 4.7,
      reviewCount: 211,
      description:
        "A two-room suite around an inner courtyard with a stepwell. Hand-painted Mewar miniatures on every wall.",
      amenities: ["Courtyard", "Heritage building", "Air conditioning", "Wi-Fi", "Breakfast included"],
      images: ["/images/udaipur-prop-2.jpg", "/images/udaipur-prop-0.jpg", "/images/udaipur-prop-1.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Bhanwar",
    },
  ],
  coorg: [
    {
      name: "Coffee Estate Lodge",
      location: "Pollibetta, Coorg",
      destinationSlug: "coorg",
      pricePerNight: 5800,
      rating: 4.8,
      reviewCount: 132,
      description:
        "A planter's lodge on a 40-acre coffee estate, with a wraparound veranda and a guided cupping in the on-site roastery.",
      amenities: ["Coffee tasting", "Plantation walk", "Veranda", "Breakfast included", "Wi-Fi", "Library"],
      images: ["/images/coorg-prop-0.jpg", "/images/coorg-prop-1.jpg", "/images/coorg-prop-2.jpg"],
      bedrooms: 3,
      bathrooms: 3,
      maxGuests: 6,
      host: "Cariappa",
    },
    {
      name: "Bamboo Forest Cottage",
      location: "Madikeri, Coorg",
      destinationSlug: "coorg",
      pricePerNight: 3900,
      rating: 4.7,
      reviewCount: 98,
      description:
        "A stilted bamboo cottage above a stream, with a private deck for monsoon afternoons and a fireplace for cold ones.",
      amenities: ["Stream access", "Fireplace", "Private deck", "Breakfast included", "Wi-Fi"],
      images: ["/images/coorg-prop-1.jpg", "/images/coorg-prop-2.jpg", "/images/coorg-prop-0.jpg"],
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 3,
      host: "Ganesh",
    },
    {
      name: "Misty Ghats Bungalow",
      location: "Virajpet, Coorg",
      destinationSlug: "coorg",
      pricePerNight: 6800,
      rating: 4.9,
      reviewCount: 76,
      description:
        "A four-bedroom estate bungalow with a lawn that drops into the valley. Pandi curry and akki roti for dinner.",
      amenities: ["Lawn", "All meals included", "Plantation tour", "Wi-Fi", "Pet friendly"],
      images: ["/images/coorg-prop-2.jpg", "/images/coorg-prop-0.jpg", "/images/coorg-prop-1.jpg"],
      bedrooms: 4,
      bathrooms: 3,
      maxGuests: 8,
      host: "The Belliappa Family",
    },
  ],
  rishikesh: [
    {
      name: "Ganga Cottage",
      location: "Tapovan, Rishikesh",
      destinationSlug: "rishikesh",
      pricePerNight: 4200,
      rating: 4.8,
      reviewCount: 141,
      description:
        "A riverside cottage with a yoga deck above the Ganges. Sunrise pranayama is part of the package, but only if you want it.",
      amenities: ["River view", "Yoga deck", "Breakfast included", "Wi-Fi", "Vegetarian kitchen"],
      images: ["/images/rishikesh-prop-0.jpg", "/images/rishikesh-prop-1.jpg", "/images/rishikesh-prop-2.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Anand",
    },
    {
      name: "Himalayan Stone Retreat",
      location: "Neer Garh, Rishikesh",
      destinationSlug: "rishikesh",
      pricePerNight: 5600,
      rating: 4.7,
      reviewCount: 88,
      description:
        "A stone house above the Neer Garh waterfall, with a meditation room, an organic kitchen, and a clear view of the Himalayan ridgeline.",
      amenities: ["Waterfall nearby", "Meditation room", "All meals included", "Wi-Fi", "Library"],
      images: ["/images/rishikesh-prop-1.jpg", "/images/rishikesh-prop-2.jpg", "/images/rishikesh-prop-0.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Saraswati",
    },
    {
      name: "Beatles Lane Studio",
      location: "Swarg Ashram, Rishikesh",
      destinationSlug: "rishikesh",
      pricePerNight: 2800,
      rating: 4.6,
      reviewCount: 196,
      description:
        "A minimalist studio near the old Maharishi ashram, with white walls, a low bed, and a window onto a banyan tree. Quiet, intentional, low-cost.",
      amenities: ["Air conditioning", "Wi-Fi", "Walking distance to ghats", "Vegetarian breakfast"],
      images: ["/images/rishikesh-prop-2.jpg", "/images/rishikesh-prop-0.jpg", "/images/rishikesh-prop-1.jpg"],
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      host: "Naveen",
    },
  ],
  pondicherry: [
    {
      name: "Maison Jaune",
      location: "White Town, Pondicherry",
      destinationSlug: "pondicherry",
      pricePerNight: 6400,
      rating: 4.9,
      reviewCount: 174,
      description:
        "A restored French villa on Rue Suffren, with a courtyard of mango trees, a four-poster bed, and croissants from Baker Street next door.",
      amenities: ["Courtyard", "Air conditioning", "Wi-Fi", "Breakfast included", "Bicycles"],
      images: ["/images/pondicherry-prop-0.jpg", "/images/pondicherry-prop-1.jpg", "/images/pondicherry-prop-2.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Aurélie & Vikram",
    },
    {
      name: "The Yellow House",
      location: "Goubert Avenue, Pondicherry",
      destinationSlug: "pondicherry",
      pricePerNight: 5200,
      rating: 4.7,
      reviewCount: 121,
      description:
        "A heritage house a block from the promenade, with a sea-facing terrace and the kind of bougainvillea that earns its own postcard.",
      amenities: ["Sea view", "Terrace", "Air conditioning", "Wi-Fi", "Breakfast included"],
      images: ["/images/pondicherry-prop-1.jpg", "/images/pondicherry-prop-2.jpg", "/images/pondicherry-prop-0.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Kavita",
    },
    {
      name: "Auroville Earth House",
      location: "Auroville, Pondicherry",
      destinationSlug: "pondicherry",
      pricePerNight: 3800,
      rating: 4.6,
      reviewCount: 89,
      description:
        "A rammed-earth house in Auroville, surrounded by the regenerated forest. Solar-powered, off-grid in spirit.",
      amenities: ["Off-grid", "Garden", "Bicycles", "Wi-Fi", "Vegetarian kitchen"],
      images: ["/images/pondicherry-prop-2.jpg", "/images/pondicherry-prop-0.jpg", "/images/pondicherry-prop-1.jpg"],
      bedrooms: 2,
      bathrooms: 1,
      maxGuests: 4,
      host: "Devi",
    },
  ],
  darjeeling: [
    {
      name: "Glenburn Tea Bungalow",
      location: "Glenburn Estate, Darjeeling",
      destinationSlug: "darjeeling",
      pricePerNight: 8800,
      rating: 4.9,
      reviewCount: 102,
      description:
        "A heritage planter's bungalow on a 1,600-acre tea estate, with a clear view of Kanchenjunga at sunrise and a tea-tasting at every breakfast.",
      amenities: ["Tea estate", "Mountain view", "All meals included", "Wi-Fi", "Library", "Bonfire"],
      images: ["/images/darjeeling-prop-0.jpg", "/images/darjeeling-prop-1.jpg", "/images/darjeeling-prop-2.jpg"],
      bedrooms: 4,
      bathrooms: 4,
      maxGuests: 8,
      host: "The Prakash Family",
    },
    {
      name: "Kanchenjunga Cottage",
      location: "Jorebunglow, Darjeeling",
      destinationSlug: "darjeeling",
      pricePerNight: 4600,
      rating: 4.7,
      reviewCount: 138,
      description:
        "A two-bedroom wooden cottage on a quiet ridge, with a clear north-facing view of Kanchenjunga and a wood-burning stove.",
      amenities: ["Mountain view", "Wood stove", "Breakfast included", "Wi-Fi", "Library"],
      images: ["/images/darjeeling-prop-1.jpg", "/images/darjeeling-prop-2.jpg", "/images/darjeeling-prop-0.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Tenzin",
    },
    {
      name: "Heritage Pine House",
      location: "Lebong, Darjeeling",
      destinationSlug: "darjeeling",
      pricePerNight: 3800,
      rating: 4.6,
      reviewCount: 167,
      description:
        "A British-era pine house above the Lebong tea plot, with a garden of dahlias and a pot of momos always being made.",
      amenities: ["Garden", "Mountain view", "Breakfast included", "Wi-Fi", "Pet friendly"],
      images: ["/images/darjeeling-prop-2.jpg", "/images/darjeeling-prop-0.jpg", "/images/darjeeling-prop-1.jpg"],
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      host: "Pemba",
    },
  ],
};

export async function seed(): Promise<void> {
  logger.info("Seeding destinations and properties...");

  for (const d of destinations) {
    await db
      .insert(destinationsTable)
      .values(d)
      .onConflictDoUpdate({
        target: destinationsTable.slug,
        set: {
          name: d.name,
          region: d.region,
          description: d.description,
          latitude: d.latitude,
          longitude: d.longitude,
          heroImage: d.heroImage,
        },
      });
  }

  // Only seed properties if there aren't any yet, so admin edits aren't blown away.
  const [{ c }] = await db
    .select({ c: sql<number>`COUNT(*)::int` })
    .from(propertiesTable);
  if (Number(c) > 0) {
    logger.info({ count: Number(c) }, "Properties already seeded — skipping");
    return;
  }

  for (const slug of Object.keys(propertiesByDest)) {
    for (const p of propertiesByDest[slug]!) {
      await db.insert(propertiesTable).values(p);
    }
  }
  logger.info("Seed complete");
}
