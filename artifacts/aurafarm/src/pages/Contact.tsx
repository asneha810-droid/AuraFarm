import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSendContactMessage } from "@workspace/api-client-react";
import { useState } from "react";
import { Mail, MapPin, Phone, CheckCircle2 } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export default function Contact() {
  const [success, setSuccess] = useState(false);
  const sendContactMessage = useSendContactMessage();

  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    }
  });

  const onSubmit = async (data: z.infer<typeof contactSchema>) => {
    try {
      await sendContactMessage.mutateAsync({ data });
      setSuccess(true);
    } catch (e: any) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1">
        <div className="bg-[#1E3A26] text-white py-20 px-4 text-center">
          <h1 className="font-serif text-5xl mb-4">Get in Touch</h1>
          <p className="text-white/80 max-w-2xl mx-auto text-lg">
            Whether you have a question about a property, need help with a booking, or want to list your home, we're here to help.
          </p>
        </div>

        <div className="container max-w-5xl mx-auto px-4 py-16 -mt-10">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row border border-border">
            
            {/* Contact Info */}
            <div className="bg-muted/30 p-10 md:w-1/3 flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-2xl mb-8">Contact Information</h3>
                
                <div className="space-y-6">
                  <div className="flex gap-4 items-start">
                    <Mail className="w-6 h-6 text-primary shrink-0" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-muted-foreground text-sm">hello@aurafarm.com</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4 items-start">
                    <Phone className="w-6 h-6 text-primary shrink-0" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-muted-foreground text-sm">+91 98765 43210</p>
                      <p className="text-muted-foreground text-sm">Mon-Fri, 9am-6pm IST</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4 items-start">
                    <MapPin className="w-6 h-6 text-primary shrink-0" />
                    <div>
                      <p className="font-medium">Office</p>
                      <p className="text-muted-foreground text-sm">123 Tranquil Lane<br/>Indiranagar, Bangalore<br/>Karnataka 560038</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="p-10 md:w-2/3">
              {success ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-serif text-3xl mb-2">Message Sent</h3>
                  <p className="text-muted-foreground mb-8">
                    Thank you for reaching out. We'll get back to you as soon as possible.
                  </p>
                  <button 
                    onClick={() => {
                      setSuccess(false);
                      form.reset();
                    }}
                    className="text-primary font-medium hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="font-serif text-2xl mb-8">Send us a message</h3>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid sm:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Your Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Jane Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Your Email</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="jane@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="subject"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Subject</FormLabel>
                            <FormControl>
                              <Input placeholder="How can we help?" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Message</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Tell us more..." className="min-h-[150px]" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <button 
                        type="submit" 
                        disabled={sendContactMessage.isPending}
                        className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                      >
                        {sendContactMessage.isPending ? "Sending..." : "Send Message"}
                      </button>
                    </form>
                  </Form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
