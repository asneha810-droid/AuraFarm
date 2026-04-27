import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { ShieldAlert } from "lucide-react";

export default function NotAuthorized() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        <ShieldAlert className="w-16 h-16 text-destructive mb-6" />
        <h1 className="font-serif text-4xl mb-4">Access Denied</h1>
        <p className="text-muted-foreground text-lg mb-8 max-w-md">
          You don't have permission to view this page. This area is restricted to AuraFarm administrators.
        </p>
        <Link href="/">
          <span className="bg-primary text-primary-foreground px-8 py-3 rounded-full font-medium hover:bg-primary/90 transition-colors cursor-pointer">
            Return Home
          </span>
        </Link>
      </main>
      <Footer />
    </div>
  );
}
