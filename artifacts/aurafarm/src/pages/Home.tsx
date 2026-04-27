import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useListFeaturedDestinations } from "@workspace/api-client-react";
import { DestinationModal } from "@/components/DestinationModal";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, Coffee, Map } from "lucide-react";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: featuredDestinations = [] } = useListFeaturedDestinations();

  useEffect(() => {
    // Open destination picker on first load
    const hasVisited = sessionStorage.getItem("hasVisited");
    if (!hasVisited) {
      const timer = setTimeout(() => {
        setIsModalOpen(true);
        sessionStorage.setItem("hasVisited", "true");
      }, 1500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/hero.jpg" 
            alt="Tea plantation" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#1E3A26]/40" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 text-center text-white">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="font-serif text-5xl md:text-7xl font-bold mb-6 max-w-4xl mx-auto leading-tight"
          >
            Unhurried living in India's most soulful landscapes.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-[#FAF9F6]/90 mb-10 max-w-2xl mx-auto"
          >
            Curated homestays connecting you with nature, local culture, and a slower pace of life.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-[#D4A373] text-white px-8 py-4 rounded-full text-lg font-medium hover:bg-[#D4A373]/90 transition-all flex items-center justify-center gap-2"
            >
              Choose a Destination
              <Map className="w-5 h-5" />
            </button>
            <Link href="/rooms">
              <span className="bg-white/10 backdrop-blur-md text-white border border-white/30 px-8 py-4 rounded-full text-lg font-medium hover:bg-white/20 transition-all flex items-center justify-center cursor-pointer">
                View All Properties
              </span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Brand Promise */}
      <section className="py-24 bg-[#FAF9F6]">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="font-serif text-4xl text-[#1E3A26] mb-6">Not just a stay. A return to your senses.</h2>
            <p className="text-[#1E3A26]/70 text-lg">We handpick properties that offer more than just a bed. We look for character, connection to nature, and hosts with stories to tell.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#DCE0D9] rounded-full flex items-center justify-center mx-auto mb-6">
                <Leaf className="w-8 h-8 text-[#1E3A26]" />
              </div>
              <h3 className="font-serif text-2xl text-[#1E3A26] mb-3">Immersed in Nature</h3>
              <p className="text-[#1E3A26]/70">Wake up to bird calls instead of traffic. Our properties are nestled in forests, plantations, and coastal havens.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#DCE0D9] rounded-full flex items-center justify-center mx-auto mb-6">
                <Coffee className="w-8 h-8 text-[#1E3A26]" />
              </div>
              <h3 className="font-serif text-2xl text-[#1E3A26] mb-3">Slow Living</h3>
              <p className="text-[#1E3A26]/70">Spaces designed for lingering. Read a book on the verandah, sip slow-brewed tea, and watch the clouds move.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#DCE0D9] rounded-full flex items-center justify-center mx-auto mb-6">
                <Map className="w-8 h-8 text-[#1E3A26]" />
              </div>
              <h3 className="font-serif text-2xl text-[#1E3A26] mb-3">Local Roots</h3>
              <p className="text-[#1E3A26]/70">Hosted by locals who share their culture, cuisine, and secret spots you won't find in any guidebook.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-serif text-4xl text-[#1E3A26] mb-4">Curated Destinations</h2>
              <p className="text-[#1E3A26]/70">Explore regions selected for their natural beauty.</p>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="text-[#D4A373] font-medium hover:text-[#D4A373]/80 flex items-center gap-2 transition-colors hidden sm:flex"
            >
              See all map <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDestinations.map((dest, i) => (
              <Link key={dest.slug} href={`/rooms?destination=${dest.slug}`}>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group cursor-pointer relative h-[400px] rounded-2xl overflow-hidden"
                >
                  <img 
                    src={dest.heroImage} 
                    alt={dest.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-6 w-full">
                    <p className="text-white/80 text-sm mb-1 uppercase tracking-wider">{dest.region}</p>
                    <h3 className="font-serif text-2xl text-white mb-2">{dest.name}</h3>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-white/90">{dest.propertyCount} properties</span>
                      {dest.startingPrice && <span className="text-[#D4A373]">From ₹{dest.startingPrice}</span>}
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-[#1E3A26] text-[#FAF9F6]">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h2 className="font-serif text-4xl mb-6">Ready to unplug?</h2>
          <p className="text-[#DCE0D9] text-lg mb-10">Find your perfect hideaway and experience India the slow way.</p>
          <Link href="/rooms">
            <span className="inline-block bg-[#D4A373] text-white px-10 py-4 rounded-full text-lg font-medium hover:bg-[#D4A373]/90 transition-all cursor-pointer">
              Explore All Properties
            </span>
          </Link>
        </div>
      </section>

      <Footer />
      <DestinationModal isOpen={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  );
}
