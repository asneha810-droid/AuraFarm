import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-[#1E3A26] text-[#FAF9F6] py-12 mt-auto">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-serif text-2xl font-bold mb-4">AuraFarm</h3>
          <p className="text-[#DCE0D9] text-sm leading-relaxed max-w-xs">
            Curated homestays across India's most soulful landscapes. Reconnect with nature and unhurried living.
          </p>
        </div>
        
        <div>
          <h4 className="font-medium text-lg mb-4 text-[#E6E2D6]">Explore</h4>
          <ul className="space-y-2 text-[#DCE0D9] text-sm">
            <li><Link href="/rooms" className="hover:text-white transition-colors">All Properties</Link></li>
            <li><Link href="/rooms?destination=himalayas" className="hover:text-white transition-colors">Himalayas</Link></li>
            <li><Link href="/rooms?destination=kerala" className="hover:text-white transition-colors">Kerala Backwaters</Link></li>
            <li><Link href="/rooms?destination=goa" className="hover:text-white transition-colors">Goan Coast</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-medium text-lg mb-4 text-[#E6E2D6]">Company</h4>
          <ul className="space-y-2 text-[#DCE0D9] text-sm">
            <li><Link href="/about" className="hover:text-white transition-colors">Our Story</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-medium text-lg mb-4 text-[#E6E2D6]">Newsletter</h4>
          <p className="text-[#DCE0D9] text-sm mb-4">Get curated travel stories and exclusive offers.</p>
          <div className="flex gap-2">
            <input 
              type="email" 
              placeholder="Your email" 
              className="bg-white/10 border border-white/20 rounded-md px-3 py-2 text-sm w-full focus:outline-none focus:border-white/40 text-white placeholder:text-white/50"
            />
            <button className="bg-[#D4A373] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#D4A373]/90 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 mt-12 pt-8 border-t border-white/10 text-center text-[#DCE0D9] text-sm">
        <p>&copy; {new Date().getFullYear()} AuraFarm. All rights reserved.</p>
      </div>
    </footer>
  );
}
