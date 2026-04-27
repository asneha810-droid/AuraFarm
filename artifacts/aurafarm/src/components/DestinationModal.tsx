import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useListFeaturedDestinations } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function DestinationModal({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const { data: destinations = [] } = useListFeaturedDestinations();
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");

  const filteredDestinations = destinations.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.region.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (slug: string) => {
    onOpenChange(false);
    setLocation(`/rooms?destination=${slug}`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden bg-[#FAF9F6] border-[#E6E2D6]">
        <div className="flex flex-col md:flex-row h-[500px]">
          {/* Left Panel: Search & List */}
          <div className="w-full md:w-[350px] p-6 flex flex-col border-r border-[#E6E2D6] bg-white">
            <DialogHeader className="mb-6">
              <DialogTitle className="font-serif text-2xl text-[#1E3A26]">Where to next?</DialogTitle>
              <DialogDescription className="text-[#1E3A26]/70">
                Discover our curated regions
              </DialogDescription>
            </DialogHeader>

            <div className="relative mb-6">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1E3A26]/50" />
              <input
                type="text"
                placeholder="Search destinations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#E6E2D6] rounded-xl focus:outline-none focus:border-[#1E3A26] focus:ring-1 focus:ring-[#1E3A26] transition-all"
              />
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              <AnimatePresence>
                {filteredDestinations.map((dest) => (
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={dest.slug}
                    onClick={() => handleSelect(dest.slug)}
                    className="w-full text-left p-4 rounded-xl border border-transparent hover:border-[#E6E2D6] hover:bg-[#FAF9F6] hover:shadow-sm transition-all group flex items-start gap-4"
                  >
                    <div className="h-12 w-12 rounded-lg overflow-hidden shrink-0">
                      <img src={dest.heroImage} alt={dest.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div>
                      <h4 className="font-medium text-[#1E3A26]">{dest.name}</h4>
                      <p className="text-xs text-[#1E3A26]/60">{dest.region} • {dest.propertyCount} properties</p>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
              {filteredDestinations.length === 0 && (
                <div className="text-center py-8 text-[#1E3A26]/50 text-sm">
                  No destinations found matching "{search}"
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Map or Image */}
          <div className="hidden md:block flex-1 bg-[#1E3A26] relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 bg-[url('/images/hero.jpg')] bg-cover bg-center mix-blend-overlay" />
            <div className="absolute inset-0 flex items-center justify-center p-8 text-center flex-col">
               <MapPin className="h-16 w-16 text-[#D4A373] mb-4 opacity-80" />
               <p className="text-[#FAF9F6] font-serif text-2xl max-w-[200px] leading-snug">
                 Find your sanctuary in nature
               </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
