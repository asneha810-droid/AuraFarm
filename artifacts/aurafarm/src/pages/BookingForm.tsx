import { useState, useEffect } from "react";
import { useRoute, useSearch, useLocation } from "wouter";
import { useGetProperty, useCreateBooking, getGetPropertyQueryKey, getListMyBookingsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";

const bookingSchema = z.object({
  guestName: z.string().min(2, "Name is required"),
  guestEmail: z.string().email("Invalid email address"),
  guestPhone: z.string().min(10, "Valid phone number required"),
  guests: z.coerce.number().min(1).max(20),
  notes: z.string().optional(),
});

export default function BookingForm() {
  const [, params] = useRoute("/property/:id/book");
  const id = Number(params?.id);
  const searchStr = useSearch();
  const searchParams = new URLSearchParams(searchStr);
  const checkIn = searchParams.get("checkIn");
  const checkOut = searchParams.get("checkOut");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: property, isLoading } = useGetProperty(id, {
    query: { enabled: !!id, queryKey: getGetPropertyQueryKey(id) },
  });
  const createBooking = useCreateBooking();

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      guestName: "",
      guestEmail: "",
      guestPhone: "",
      guests: 1,
      notes: "",
    }
  });

  useEffect(() => {
    if (!checkIn || !checkOut) {
      toast({ title: "Missing dates", description: "Please select dates first.", variant: "destructive" });
      setLocation(`/property/${id}`);
    }
  }, [checkIn, checkOut, id, setLocation, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container max-w-3xl mx-auto px-4 py-12 space-y-8">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-[400px] w-full rounded-2xl" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!property || !checkIn || !checkOut) return null;

  // Simple date diff for display
  const ci = new Date(checkIn);
  const co = new Date(checkOut);
  const nights = Math.max(1, Math.ceil((co.getTime() - ci.getTime()) / (1000 * 60 * 60 * 24)));
  const total = nights * property.pricePerNight;

  const onSubmit = async (data: z.infer<typeof bookingSchema>) => {
    try {
      const res = await createBooking.mutateAsync({
        data: {
          propertyId: property.id,
          checkIn,
          checkOut,
          ...data
        }
      });
      setLocation(`/booking/${res.id}/confirmation`);
    } catch (e: any) {
      toast({
        title: "Booking failed",
        description: e.message || "An error occurred",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container max-w-4xl mx-auto px-4 py-12">
        <Link href={`/property/${id}`}>
          <span className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 cursor-pointer">
            <ChevronLeft className="w-4 h-4" />
            Back to property
          </span>
        </Link>
        
        <h1 className="font-serif text-4xl mb-8">Complete your booking</h1>
        
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="guestName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="guestEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="john@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="guestPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="+91..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="guests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Guests</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} max={property.maxGuests} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Special Requests (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Any dietary requirements or arrival time notes..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <button 
                  type="submit" 
                  disabled={createBooking.isPending}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {createBooking.isPending ? "Processing..." : `Confirm Booking • ₹${total}`}
                </button>
              </form>
            </Form>
          </div>

          <div>
            <div className="bg-white border border-border p-6 rounded-2xl sticky top-24 shadow-sm">
              <div className="flex gap-4 mb-6 pb-6 border-b border-border">
                <img src={property.images[0]} alt={property.name} className="w-24 h-24 object-cover rounded-xl shrink-0" />
                <div>
                  <h3 className="font-serif text-lg leading-tight mb-1">{property.name}</h3>
                  <p className="text-muted-foreground text-sm">{property.location}</p>
                </div>
              </div>
              
              <div className="space-y-4 mb-6 pb-6 border-b border-border">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Check-in</span>
                  <span className="font-medium">{ci.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Check-out</span>
                  <span className="font-medium">{co.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Length of stay</span>
                  <span className="font-medium">{nights} nights</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-muted-foreground">
                  <span>₹{property.pricePerNight} x {nights} nights</span>
                  <span>₹{total}</span>
                </div>
                <div className="flex justify-between font-bold text-xl pt-4">
                  <span>Total (INR)</span>
                  <span>₹{total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
