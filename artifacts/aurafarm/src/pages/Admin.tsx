import { useGetMe, useGetAdminStats, useListAdminBookings, useUpdateBookingStatus, getListAdminBookingsQueryKey, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Link, Redirect } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { LayoutDashboard, Users, Home as HomeIcon, IndianRupee, MessageSquare, CalendarCheck } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Admin() {
  const { data: me, isLoading: isMeLoading } = useGetMe();
  const { data: stats, isLoading: isStatsLoading } = useGetAdminStats({
    query: { enabled: !!me?.isAdmin, queryKey: getGetAdminStatsQueryKey() },
  });
  const { data: bookings, isLoading: isBookingsLoading } = useListAdminBookings({
    query: { enabled: !!me?.isAdmin, queryKey: getListAdminBookingsQueryKey() },
  });
  const updateStatus = useUpdateBookingStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  if (isMeLoading) return null;
  if (!me?.isAdmin) return <Redirect to="/not-authorized" />;

  const handleStatusUpdate = async (id: number, status: "confirmed" | "cancelled" | "completed") => {
    try {
      await updateStatus.mutateAsync({ id, data: { status } });
      queryClient.invalidateQueries({ queryKey: getListAdminBookingsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      toast({ title: "Status updated" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <LayoutDashboard className="w-8 h-8 text-primary" />
          <h1 className="font-serif text-4xl">Admin Dashboard</h1>
        </div>

        {/* Stats Grid */}
        {isStatsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {Array.from({length: 4}).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <IndianRupee className="w-4 h-4" /> Revenue
              </div>
              <div className="text-3xl font-bold">₹{stats.totalRevenue.toLocaleString()}</div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <CalendarCheck className="w-4 h-4" /> Active Bookings
              </div>
              <div className="text-3xl font-bold">{stats.activeBookings}</div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <HomeIcon className="w-4 h-4" /> Properties
              </div>
              <div className="text-3xl font-bold">{stats.totalProperties}</div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <MessageSquare className="w-4 h-4" /> Unread Msgs
              </div>
              <div className="text-3xl font-bold">{stats.unreadMessages}</div>
            </div>
          </div>
        ) : null}

        {/* Recent Bookings */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border bg-muted/10">
            <h2 className="font-serif text-2xl">Recent Bookings</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-medium">Guest</th>
                  <th className="px-6 py-4 font-medium">Property</th>
                  <th className="px-6 py-4 font-medium">Dates</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isBookingsLoading ? (
                  <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">Loading...</td></tr>
                ) : bookings && bookings.length > 0 ? (
                  bookings.slice(0, 10).map(booking => (
                    <tr key={booking.id} className="hover:bg-muted/10">
                      <td className="px-6 py-4">
                        <div className="font-medium">{booking.guestName}</div>
                        <div className="text-xs text-muted-foreground">{booking.guestEmail}</div>
                      </td>
                      <td className="px-6 py-4 font-medium">{booking.property.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d")}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          booking.status === "confirmed" ? "bg-green-100 text-green-800" : 
                          booking.status === "cancelled" ? "bg-red-100 text-red-800" : 
                          "bg-gray-100 text-gray-800"
                        }`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {booking.status === "confirmed" && (
                          <button 
                            onClick={() => handleStatusUpdate(booking.id, "cancelled")}
                            className="text-xs text-red-600 hover:underline"
                          >
                            Cancel
                          </button>
                        )}
                        {booking.status === "cancelled" && (
                          <button 
                            onClick={() => handleStatusUpdate(booking.id, "confirmed")}
                            className="text-xs text-green-600 hover:underline"
                          >
                            Confirm
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No bookings found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
