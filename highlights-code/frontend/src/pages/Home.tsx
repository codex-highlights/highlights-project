import React from "react";
import { Link } from "wouter";
import { useGetMenu } from "@workspace/api-client-react";
import { MenuItemCategory } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { useCart } from "@/components/cart/CartContext";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Phone, Mail, Instagram, Facebook, ArrowRight, Plus } from "lucide-react";

export default function Home() {
  const { data: menuItems = [], isLoading } = useGetMenu();
  const { addItem, items: cartItems, updateQuantity, setDrawerOpen } = useCart();

  const categories = Object.values(MenuItemCategory);

  const getCategoryItems = (cat: MenuItemCategory) => {
    return menuItems.filter(item => item.category === cat && item.available);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <CartDrawer />

      {/* HERO SECTION */}
      <section id="home" className="relative min-h-[90vh] flex items-center justify-center pt-20 overflow-hidden">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/hero.png" 
            alt="Highlights Party Coffee Lounge" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/60 to-background z-10" />
        </div>
        
        <div className="container relative z-20 mx-auto px-4 text-center mt-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <Badge className="mb-6 bg-primary/20 text-primary border-primary/30 hover:bg-primary/30 px-4 py-1.5 text-sm uppercase tracking-widest backdrop-blur-sm">
            Karimnagar's Finest
          </Badge>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold text-foreground tracking-tight mb-6 drop-shadow-lg">
            Every Visit Is <br/><span className="text-primary italic font-light">A Celebration</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            Welcome to HIGHLIGHTS — The Party Coffee Lounge. Where warm golden vibes, exceptional coffee, and vibrant energy meet.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              size="lg" 
              className="rounded-full px-8 text-base font-semibold h-14 w-full sm:w-auto shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all"
              onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
            >
              Order Now <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="rounded-full px-8 text-base font-semibold h-14 w-full sm:w-auto border-border/50 bg-background/20 backdrop-blur-md hover:bg-background/40"
              onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
            >
              Book a Table
            </Button>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-24 bg-card relative overflow-hidden">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="space-y-6 relative z-10">
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground">
                More Than Just <br/><span className="text-primary">A Coffee Shop</span>
              </h2>
              <div className="w-20 h-1 bg-primary rounded-full"></div>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Located in the heart of Karimnagar, HIGHLIGHTS was born from a simple idea: that great food and great coffee should be enjoyed in an atmosphere that feels alive. 
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Whether you're stopping by for a quick espresso, gathering with friends for a hearty meal, or throwing a full-blown party, our amber-lit lounge provides the perfect backdrop for unforgettable moments.
              </p>
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border/50">
                <div>
                  <div className="text-3xl font-serif text-primary font-bold mb-1">50+</div>
                  <div className="text-sm text-muted-foreground uppercase tracking-wider">Menu Items</div>
                </div>
                <div>
                  <div className="text-3xl font-serif text-primary font-bold mb-1">100%</div>
                  <div className="text-sm text-muted-foreground uppercase tracking-wider">Fresh Vibe</div>
                </div>
                <div>
                  <div className="text-3xl font-serif text-primary font-bold mb-1">Daily</div>
                  <div className="text-sm text-muted-foreground uppercase tracking-wider">Celebrations</div>
                </div>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute -inset-4 bg-primary/20 rounded-2xl blur-2xl group-hover:bg-primary/30 transition-all duration-700"></div>
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-border/50">
                <img 
                  src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1000&auto=format&fit=crop" 
                  alt="Cafe Interior" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MENU SECTION */}
      <section id="menu" className="py-24 bg-background relative">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
        <div className={`container mx-auto px-4 md:px-6 ${cartItems.length > 0 ? "pb-28" : ""}`}>
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Our Menu</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Discover our handcrafted selection of appetizers, mains, desserts, and drinks.</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-card rounded-xl p-4 border border-border/50 flex gap-4">
                  <Skeleton className="w-24 h-24 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-2 py-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex justify-between pt-2">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-8 w-8 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Tabs defaultValue="mains" className="w-full">
              <div className="flex justify-center mb-10 overflow-x-auto pb-4 hide-scrollbar">
                <TabsList className="bg-card/50 border border-border/50 h-14 px-2 rounded-full">
                  {categories.map((cat) => (
                    <TabsTrigger 
                      key={cat} 
                      value={cat}
                      className="rounded-full px-6 capitalize text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                    >
                      {cat}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              {categories.map((cat) => (
                <TabsContent key={cat} value={cat} className="animate-in fade-in zoom-in-95 duration-500 mt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {getCategoryItems(cat).map((item) => {
                      const cartItem = cartItems.find((i) => i.id === item.id);
                      
                      return (
                        <div key={item.id} className="group bg-card rounded-xl overflow-hidden border border-border/40 hover:border-primary/40 transition-colors flex hover:shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
                          {item.imageUrl && (
                            <div className="w-[120px] shrink-0 bg-muted overflow-hidden relative">
                              <img 
                                src={item.imageUrl} 
                                alt={item.name} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            </div>
                          )}
                          <div className="p-5 flex flex-col flex-1 min-w-0">
                            <div className="flex justify-between items-start gap-2 mb-1">
                              <h3 className="font-serif font-bold text-lg text-foreground leading-tight">{item.name}</h3>
                              <span className="font-bold text-primary shrink-0">₹{item.price}</span>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{item.description}</p>
                            
                            <div className="mt-auto flex justify-end">
                              {cartItem ? (
                                <div className="flex items-center gap-3 bg-background border border-border rounded-full px-3 py-1">
                                  <button
                                    className="text-muted-foreground hover:text-primary p-1"
                                    onClick={() => updateQuantity(item.id, cartItem.quantity - 1)}
                                  >
                                    -
                                  </button>
                                  <span className="text-sm font-bold w-4 text-center">{cartItem.quantity}</span>
                                  <button
                                    className="text-muted-foreground hover:text-primary p-1"
                                    onClick={() => updateQuantity(item.id, cartItem.quantity + 1)}
                                  >
                                    +
                                  </button>
                                </div>
                              ) : (
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="rounded-full border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground group-hover:border-primary"
                                  onClick={() => addItem(item)}
                                >
                                  <Plus className="w-4 h-4 mr-1" /> Add
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {getCategoryItems(cat).length === 0 && (
                    <div className="text-center py-20 text-muted-foreground border border-dashed border-border rounded-xl">
                      <p>No items currently available in this category.</p>
                    </div>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </div>
      </section>

      {/* CONTACT / FOOTER SECTION */}
      <section id="contact" className="py-24 bg-card relative">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto bg-background rounded-3xl border border-border/50 p-8 md:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="grid md:grid-cols-2 gap-12 relative z-10">
              <div>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6">Visit Us</h2>
                <p className="text-muted-foreground mb-8">Ready for a party? Come hang out, grab a coffee, or book a table for your next celebration.</p>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-full text-primary shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground">Location</h4>
                      <p className="text-muted-foreground">123 Food Street, Karimnagar<br/>Telangana, India</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-full text-primary shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground">Phone</h4>
                      <a href="tel:9550582792" className="text-muted-foreground hover:text-primary transition-colors">9550582792</a>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-full text-primary shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground">Email</h4>
                      <a href="mailto:highlights013@gmail.com" className="text-muted-foreground hover:text-primary transition-colors">highlights013@gmail.com</a>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col justify-center bg-card rounded-2xl p-8 border border-border/50">
                <h3 className="font-serif text-2xl font-bold mb-4 text-center">Opening Hours</h3>
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-muted-foreground">Monday - Friday</span>
                    <span className="font-medium text-foreground">10:00 AM - 11:00 PM</span>
                  </div>
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-muted-foreground">Saturday - Sunday</span>
                    <span className="font-medium text-foreground">9:00 AM - 12:00 AM</span>
                  </div>
                </div>
                <div className="flex justify-center gap-4">
                  <a href="#" className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors border border-border">
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors border border-border">
                    <Facebook className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer minimal */}
      <footer className="bg-background py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground text-sm">© {new Date().getFullYear()} HIGHLIGHTS - The Party Coffee Lounge. All rights reserved.</p>
          <div className="mt-2 text-xs text-muted-foreground/50">
            <Link href="/admin/login" className="hover:text-primary transition-colors">Admin Login</Link>
          </div>
        </div>
      </footer>

      {/* Floating View Cart button — appears when cart has items */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-300">
          <Button
            size="lg"
            className="rounded-full px-8 h-14 text-base font-bold shadow-[0_8px_30px_rgba(0,0,0,0.5)] flex items-center gap-3"
            onClick={() => setDrawerOpen(true)}
          >
            <span className="bg-primary-foreground/20 text-primary-foreground rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold">
              {cartItems.reduce((s, i) => s + i.quantity, 0)}
            </span>
            View Cart — ₹{cartItems.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(0)}
          </Button>
        </div>
      )}
    </div>
  );
}

// A quick missing import
function Badge({ className, children }: { className?: string, children: React.ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>{children}</span>;
}
