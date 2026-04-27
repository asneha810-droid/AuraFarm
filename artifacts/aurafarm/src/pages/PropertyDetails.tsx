import { useGetProperty, useCheckAvailability, getGetPropertyQueryKey, getCheckAvailabilityQueryKey } from "@workspace/api-client-react";
import { useRoute, Link, useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Star, Users, Bath, Bed, Check, IndianRupee } from "lucide-react";
import { useState } from "react";
import { format, addDays } from "date-fns";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { motion } from "framer-motion";

export default function PropertyDetails() {
  const [, params] = useRoute("/property/:id");
  const id = Number(params?.id);
  const [, setLocation] = useLocation();
  
  const { data: property, isLoading } = useGetProperty(id, {
    query: { enabled: !!id, queryKey: getGetPropertyQueryKey(id) },
  });

  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });

  const checkInStr = dateRange.from ? format(dateRange.from, "yyyy-MM-dd") : "";
  const checkOutStr = dateRange.to ? format(dateRange.to, "yyyy-MM-dd") : "";

  const { data: availability, isLoading: isChecking } = useCheckAvailability(
    id,
    { checkIn: checkInStr, checkOut: checkOutStr },
    {
      query: {
        enabled: !!id && !!checkInStr && !!checkOutStr,
        queryKey: getCheckAvailabilityQueryKey(id, {
          checkIn: checkInStr,
          checkOut: checkOutStr,
        }),
      },
    }
  );

  const handleBook = () => {
    if (availability?.available && checkInStr && checkOutStr) {
      setLocation(`/property/${id}/book?checkIn=${checkInStr}&checkOut=${checkOutStr}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 space-y-8">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-[500px] w-full rounded-2xl" />
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-2/3" />
            </div>
            <Skeleton className="h-[400px] w-full rounded-2xl" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-center">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8">
          <h1 className="text-2xl font-serif mb-4">Property not found</h1>
          <Link href="/rooms" className="text-primary hover:underline">Back to all rooms</Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-2">{property.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {property.location}</span>
              <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-primary text-primary" /> {property.rating.toFixed(1)} ({property.reviewCount} reviews)</span>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12 h-[400px] md:h-[500px]">
          <div className="h-full rounded-2xl overflow-hidden">
            <img src={property.images[0] || "/images/hero.jpg"} alt={property.name} className="w-full h-full object-cover" />
          </div>
          <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-4 h-full">
            {property.images.slice(1, 5).map((img, i) => (
              <div key={i} className="rounded-2xl overflow-hidden h-full">
                <img src={img} alt={`${property.name} view`} className="w-full h-full object-cover" />
              </div>
            ))}
            {property.images.length < 5 && Array.from({ length: 5 - property.images.length }).map((_, i) => (
              <div key={`fallback-${i}`} className="rounded-2xl bg-muted/30 h-full" />
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-12 relative">
          <div className="lg:col-span-2 space-y-12">
            {/* Overview */}
            <section>
              <div className="flex flex-wrap gap-6 py-6 border-y border-border mb-8">
                <div className="flex items-center gap-2"><Users className="w-5 h-5 text-muted-foreground" /> <span>{property.maxGuests} guests</span></div>
                <div className="flex items-center gap-2"><Bed className="w-5 h-5 text-muted-foreground" /> <span>{property.bedrooms} bedrooms</span></div>
                <div className="flex items-center gap-2"><Bath className="w-5 h-5 text-muted-foreground" /> <span>{property.bathrooms} baths</span></div>
              </div>
              <h2 className="font-serif text-2xl mb-4">About this home</h2>
              <div className="prose prose-stone max-w-none text-foreground/80">
                <p className="whitespace-pre-line leading-relaxed">{property.description}</p>
              </div>
            </section>

            {/* Amenities */}
            <section>
              <h2 className="font-serif text-2xl mb-6">What this place offers</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {property.amenities.map((amenity, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-primary" />
                    <span className="text-foreground/80">{amenity}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Booking Widget */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white border border-border rounded-2xl p-6 shadow-xl">
              <div className="flex items-baseline gap-1 mb-6">
                <IndianRupee className="w-5 h-5" />
                <span className="text-3xl font-bold">{property.pricePerNight}</span>
                <span className="text-muted-foreground">/night</span>
              </div>

              <div className="border border-border rounded-xl overflow-hidden mb-6">
                <div className="p-4 bg-background/50 border-b border-border text-center">
                  <span className="text-sm font-medium">Select dates</span>
                </div>
                <div className="p-4 flex justify-center bg-white">
                  <DayPicker
                    mode="range"
                    selected={dateRange}
                    onSelect={(range) => setDateRange({ from: range?.from, to: range?.to })}
                    min={1}
                    disabled={{ before: new Date() }}
                    classNames={{
                      day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                      day_today: "bg-accent text-accent-foreground",
                    }}
                  />
                </div>
              </div>

              {isChecking ? (
                <div className="p-4 text-center text-muted-foreground">Checking availability...</div>
              ) : availability ? (
                availability.available ? (
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">₹{property.pricePerNight} x {availability.nights} nights</span>
                      <span>₹{property.pricePerNight * availability.nights}</span>
                    </div>
                    <div className="border-t border-border pt-4 flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>₹{availability.totalPrice}</span>
                    </div>
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleBook}
                      className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-medium text-lg"
                    >
                      Book Now
                    </motion.button>
                  </div>
                ) : (
                  <div className="p-4 bg-destructive/10 text-destructive text-center rounded-xl font-medium">
                    Those dates are not available.
                  </div>
                )
              ) : (
                <div className="w-full bg-muted text-muted-foreground py-4 rounded-xl font-medium text-lg text-center cursor-not-allowed">
                  Select dates to book
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
