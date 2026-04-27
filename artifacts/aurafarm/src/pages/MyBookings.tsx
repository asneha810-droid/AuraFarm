import { useListMyBookings, useCancelBooking, getListMyBookingsQueryKey, BookingWithProperty } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { format } from "date-fns";
import { MapPin, Calendar, IndianRupee } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

function BookingCard({ booking }: { booking: BookingWithProperty }) {
  const cancelBooking = useCancelBooking();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    
    try {
      await cancelBooking.mutateAsync({ id: booking.id });
      queryClient.invalidateQueries({ queryKey: getListMyBookingsQueryKey() });
      toast({ title: "Booking cancelled", description: "Your booking has been successfully cancelled." });
    } catch (e: any) {
      toast({ title: "Failed to cancel", description: e.message || "An error occurred", variant: "destructive" });
    }
  };

  const isPast = new Date(booking.checkIn) < new Date();
  const canCancel = booking.status === "confirmed" && !isPast;

  return (
    <div className="bg-white border border-border rounded-2xl overflow-hidden flex flex-col md:flex-row gap-6">
      <div className="md:w-1/3 h-48 md:h-auto shrink-0 relative">
        <img src={booking.property.images[0]} alt={booking.property.name} className="w-full h-full object-cover" />
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md ${
            booking.status === "confirmed" ? "bg-green-500/20 text-green-900 border border-green-500/30" : 
            booking.status === "cancelled" ? "bg-red-500/20 text-red-900 border border-red-500/30" : 
            "bg-gray-500/20 text-gray-900 border border-gray-500/30"
          }`}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
        </div>
      </div>
      
      <div className="p-6 md:p-8 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-serif text-2xl mb-2">{booking.property.name}</h3>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              {booking.property.location}
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-baseline gap-1 font-bold text-xl">
              <IndianRupee className="w-4 h-4" />
              {booking.totalPrice}
            </div>
            <p className="text-sm text-muted-foreground">{booking.nights} nights</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm font-medium bg-muted/30 p-3 rounded-lg inline-flex w-fit mb-6">
          <Calendar className="w-4 h-4 text-primary" />
          {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d, yyyy")}
        </div>

        <div className="mt-auto flex flex-wrap gap-4 items-center">
          <Link href={`/property/${booking.propertyId}`}>
            <span className="text-primary font-medium hover:underline cursor-pointer">View Property</span>
          </Link>
          {canCancel && (
            <button 
              onClick={handleCancel}
              disabled={cancelBooking.isPending}
              className="text-destructive font-medium hover:underline ml-auto disabled:opacity-50"
            >
              {cancelBooking.isPending ? "Cancelling..." : "Cancel Booking"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MyBookings() {
  const { data: bookings, isLoading } = useListMyBookings();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container max-w-4xl mx-auto px-4 py-12">
        <h1 className="font-serif text-4xl mb-8">My Bookings</h1>
        
        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-[200px] w-full rounded-2xl" />
            <Skeleton className="h-[200px] w-full rounded-2xl" />
          </div>
        ) : bookings && bookings.length > 0 ? (
          <div className="space-y-6">
            {bookings.map(booking => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white border border-border rounded-2xl">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-serif text-2xl mb-2">No bookings yet</h3>
            <p className="text-muted-foreground mb-8">It's time to plan your next escape.</p>
            <Link href="/rooms">
              <span className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-full font-medium hover:bg-primary/90 transition-colors cursor-pointer">
                Explore Properties
              </span>
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
