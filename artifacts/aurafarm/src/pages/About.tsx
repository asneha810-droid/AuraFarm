import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero */}
        <section className="relative h-[60vh] min-h-[400px] flex items-center justify-center text-center">
          <div className="absolute inset-0">
            <img 
              src="/images/about-1.jpg" 
              alt="Misty mountains" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-[#1E3A26]/50" />
          </div>
          <div className="relative z-10 px-4 max-w-3xl mx-auto text-white">
            <h1 className="font-serif text-5xl md:text-6xl font-bold mb-6">Our Story</h1>
            <p className="text-xl text-[#FAF9F6]/90">
              Born from a desire to escape the noise and reconnect with what matters.
            </p>
          </div>
        </section>

        {/* Content */}
        <section className="py-24 container mx-auto px-4 max-w-4xl">
          <div className="prose prose-stone lg:prose-xl mx-auto text-foreground/80 font-serif">
            <p className="lead text-2xl text-foreground font-medium mb-12 text-center">
              AuraFarm isn't just a booking platform. It's an invitation to slow down.
            </p>
            
            <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <img 
                  src="/images/about-2.jpg" 
                  alt="Reading on porch" 
                  className="rounded-2xl shadow-lg w-full h-auto"
                />
              </div>
              <div>
                <h3 className="text-3xl text-foreground mb-4 mt-0">The Problem with Travel</h3>
                <p>
                  Modern travel has become a checklist. Rush from the airport, tick off the sights, take the photo, move on. We return home more exhausted than when we left.
                </p>
                <p>
                  We wanted to build something different. A collection of spaces where the destination is the state of mind, not just a pin on a map.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center mb-16 md:flex-row-reverse">
              <div className="md:order-2">
                <img 
                  src="/images/about-3.jpg" 
                  alt="Tea brewing" 
                  className="rounded-2xl shadow-lg w-full h-auto"
                />
              </div>
              <div className="md:order-1">
                <h3 className="text-3xl text-foreground mb-4 mt-0">Our Philosophy</h3>
                <p>
                  We believe in the power of a quiet morning. The luxury of reading a book without checking your phone. The joy of a meal prepared with ingredients grown just steps away.
                </p>
                <p>
                  Every property on AuraFarm has been personally vetted by our team. We look for character, connection to nature, and hosts who understand the art of hospitality.
                </p>
              </div>
            </div>
            
            <blockquote className="border-l-4 border-primary pl-6 italic my-12 text-2xl text-foreground">
              "We travel not to escape life, but for life not to escape us."
            </blockquote>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
