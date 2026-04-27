import { useRoute, Link } from "wouter";
import { useGetBooking, getGetBookingQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckCircle2, Calendar, MapPin, Users, Mail, Phone, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export default function BookingConfirmation() {
  const [, params] = useRoute("/booking/:id/confirmation");
  const id = Number(params?.id);
  
  const { data: booking, isLoading } = useGetBooking(id, {
    query: { enabled: !!id, queryKey: getGetBookingQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your booking details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!booking) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container max-w-3xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-6">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-serif text-4xl mb-4">Your booking is confirmed</h1>
          <p className="text-muted-foreground text-lg">
            We've sent a confirmation email to {booking.guestEmail}.<br/>
            Get ready to unplug and unwind.
          </p>
        </div>

        <div className="bg-white border border-border rounded-3xl overflow-hidden shadow-sm">
          <div className="p-8 border-b border-border">
            <h2 className="font-serif text-2xl mb-6">Booking Details</h2>
            <div className="grid sm:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Dates</p>
                    <p className="font-medium">
                      {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d, yyyy")}
                    </p>
                    <p className="text-sm text-muted-foreground">{booking.nights} nights</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Guests</p>
                    <p className="font-medium">{booking.guests} guests</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{booking.guestEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{booking.guestPhone}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-8 bg-muted/20">
            <h3 className="font-serif text-xl mb-4">Property Info</h3>
            <div className="flex gap-4">
              <img src={booking.property.images[0]} alt={booking.property.name} className="w-24 h-24 object-cover rounded-xl shrink-0" />
              <div>
                <h4 className="font-medium text-lg mb-1">{booking.property.name}</h4>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {booking.property.location}
                </div>
                <Link href={`/property/${booking.propertyId}`}>
                  <span className="text-sm text-primary font-medium flex items-center hover:underline cursor-pointer">
                    View listing <ChevronRight className="w-4 h-4" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
          
          <div className="p-8 border-t border-border flex justify-between items-center bg-white">
            <span className="font-serif text-xl">Total Paid</span>
            <span className="font-bold text-2xl">₹{booking.totalPrice}</span>
          </div>
        </div>

        <div className="mt-12 text-center">
          <Link href="/">
            <span className="inline-block px-8 py-3 border border-border bg-white rounded-full font-medium hover:bg-muted/50 transition-colors cursor-pointer">
              Back to Home
            </span>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
