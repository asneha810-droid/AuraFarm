import { useListProperties, Property } from "@workspace/api-client-react";
import { useLocation, useSearch } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, Star, IndianRupee } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function PropertyCard({ property, index = 0 }: { property: Property, index?: number }) {
  return (
    <Link href={`/property/${property.id}`}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-border hover:shadow-lg transition-all flex flex-col h-full"
      >
        <div className="relative h-64 overflow-hidden">
          <img 
            src={property.images[0] || "/images/hero.jpg"} 
            alt={property.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1 text-sm font-medium">
            <Star className="w-4 h-4 fill-primary text-primary" />
            <span>{property.rating.toFixed(1)}</span>
          </div>
        </div>
        
        <div className="p-6 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-serif text-xl text-foreground line-clamp-1">{property.name}</h3>
          </div>
          
          <div className="flex items-center gap-1 text-muted-foreground text-sm mb-4">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="line-clamp-1">{property.location}</span>
          </div>
          
          <p className="text-foreground/70 text-sm line-clamp-2 mb-6 flex-1">
            {property.description}
          </p>
          
          <div className="flex justify-between items-center mt-auto pt-4 border-t border-border">
            <div className="flex items-baseline gap-1">
              <IndianRupee className="w-4 h-4" />
              <span className="text-lg font-bold text-foreground">{property.pricePerNight}</span>
              <span className="text-muted-foreground text-sm">/night</span>
            </div>
            <span className="text-primary font-medium group-hover:underline">View details</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-border h-full flex flex-col">
      <Skeleton className="h-64 w-full" />
      <div className="p-6 flex flex-col flex-1 space-y-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="pt-4 border-t border-border flex justify-between">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-6 w-1/4" />
        </div>
      </div>
    </div>
  );
}

export default function Rooms() {
  const searchStr = useSearch();
  const searchParams = new URLSearchParams(searchStr);
  const destinationSlug = searchParams.get("destination") || undefined;
  
  const { data: properties, isLoading } = useListProperties({ destinationSlug });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="mb-10">
          <h1 className="font-serif text-4xl text-foreground mb-4">
            {destinationSlug ? `Stays in ${destinationSlug.charAt(0).toUpperCase() + destinationSlug.slice(1)}` : "All Properties"}
          </h1>
          <p className="text-muted-foreground text-lg">
            Handpicked homes, cottages, and retreats for your unhurried escape.
          </p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : properties && properties.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property, i) => (
              <PropertyCard key={property.id} property={property} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-2xl border border-border">
            <h3 className="font-serif text-2xl text-foreground mb-2">No properties found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or exploring another region.</p>
            {destinationSlug && (
              <Link href="/rooms">
                <span className="inline-block mt-6 px-6 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors cursor-pointer">
                  View all regions
                </span>
              </Link>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
