import React from "react";
import { Link } from "wouter";
import { ShoppingCart, Menu, X, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/CartContext";

export function Navbar() {
  const { totalItems, setDrawerOpen } = useCart();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 border-b border-transparent ${
        isScrolled ? "bg-background/90 backdrop-blur-md border-border/50 shadow-sm py-3" : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary/20 p-2 rounded-full text-primary group-hover:scale-110 transition-transform">
              <Coffee size={24} />
            </div>
            <span className="font-serif text-xl font-bold tracking-wider text-primary">HIGHLIGHTS <span className="text-foreground/80 font-sans text-sm ml-1 hidden sm:inline">☕</span></span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollTo("home")} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">Home</button>
            <button onClick={() => scrollTo("about")} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">About</button>
            <button onClick={() => scrollTo("menu")} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">Menu</button>
            <button onClick={() => scrollTo("contact")} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">Contact</button>
            
            <Button
              variant="outline"
              className="relative border-primary/20 hover:bg-primary/10 hover:border-primary/50 text-primary"
              onClick={() => setDrawerOpen(true)}
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Cart
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center bg-primary text-primary-foreground text-xs font-bold rounded-full">
                  {totalItems}
                </span>
              )}
            </Button>
          </nav>

          <div className="flex md:hidden items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-primary hover:bg-primary/10"
              onClick={() => setDrawerOpen(true)}
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute 1 top-1 right-1 w-4 h-4 flex items-center justify-center bg-primary text-primary-foreground text-[10px] font-bold rounded-full">
                  {totalItems}
                </span>
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-foreground hover:text-primary hover:bg-primary/10"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background border-b border-border/50 shadow-lg p-4 flex flex-col gap-4 animate-in slide-in-from-top-2">
          <button onClick={() => scrollTo("home")} className="text-left py-2 px-4 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 rounded transition-colors uppercase tracking-widest">Home</button>
          <button onClick={() => scrollTo("about")} className="text-left py-2 px-4 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 rounded transition-colors uppercase tracking-widest">About</button>
          <button onClick={() => scrollTo("menu")} className="text-left py-2 px-4 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 rounded transition-colors uppercase tracking-widest">Menu</button>
          <button onClick={() => scrollTo("contact")} className="text-left py-2 px-4 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 rounded transition-colors uppercase tracking-widest">Contact</button>
        </div>
      )}
    </header>
  );
}
