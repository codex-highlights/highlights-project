import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Minus, Plus, Trash2, ShoppingBag, CheckCircle2, Clock } from "lucide-react";
import { useCart } from "./CartContext";
import { useCreateOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerPhone: z.string().min(10, "Valid phone number required"),
  tableNumber: z.string().optional(),
  notes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface ConfirmedOrder {
  id: number;
  customerName: string;
  tableNumber?: string;
  orderedItems: Array<{ name: string; quantity: number; price: number }>;
  total: number;
}

export function CartDrawer() {
  const { items, updateQuantity, removeItem, totalAmount, clearCart, isDrawerOpen, setDrawerOpen } = useCart();
  const [isCheckingOut, setIsCheckingOut] = React.useState(false);
  const [confirmedOrder, setConfirmedOrder] = React.useState<ConfirmedOrder | null>(null);
  const { toast } = useToast();
  const createOrder = useCreateOrder();

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      tableNumber: "",
      notes: "",
    },
  });

  const handleClose = () => {
    setDrawerOpen(false);
    setConfirmedOrder(null);
    setIsCheckingOut(false);
  };

  const onSubmit = async (data: CheckoutFormValues) => {
    if (items.length === 0) return;

    try {
      const snapshot = items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price }));
      const total = totalAmount;

      const orderData = {
        ...data,
        items: items.map((i) => ({
          menuItemId: i.id,
          quantity: i.quantity,
        })),
      };

      const res = await createOrder.mutateAsync({ data: orderData });

      clearCart();
      setIsCheckingOut(false);
      form.reset();

      setConfirmedOrder({
        id: res.id,
        customerName: data.customerName,
        tableNumber: data.tableNumber || undefined,
        orderedItems: snapshot,
        total,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error placing order",
        description: "Please try again later.",
      });
    }
  };

  return (
    <Drawer open={isDrawerOpen} onOpenChange={handleClose} direction="right">
      <DrawerContent className="h-screen top-0 right-0 left-auto mt-0 w-full sm:w-[450px] rounded-none bg-background border-l border-border flex flex-col p-0">
        <DrawerHeader className="border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <DrawerTitle className="font-serif text-2xl flex items-center gap-2">
            {confirmedOrder ? (
              <><CheckCircle2 className="w-5 h-5 text-green-500" /> Order Confirmed!</>
            ) : (
              <><ShoppingBag className="w-5 h-5 text-primary" /> Your Cart</>
            )}
          </DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-hidden relative">
          {/* ORDER CONFIRMED SCREEN */}
          {confirmedOrder ? (
            <div className="h-full flex flex-col p-6 overflow-y-auto">
              <div className="text-center mb-8">
                <div className="w-20 h-20 rounded-full bg-green-500/10 border-2 border-green-500/30 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-foreground">Thank you, {confirmedOrder.customerName}!</h3>
                <p className="text-muted-foreground text-sm mt-1">Your order has been received</p>
                <div className="inline-flex items-center gap-2 mt-3 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-bold">
                  Order #{confirmedOrder.id}
                  {confirmedOrder.tableNumber && <span className="text-primary/70">· Table {confirmedOrder.tableNumber}</span>}
                </div>
              </div>

              <div className="bg-card border border-border/50 rounded-xl overflow-hidden mb-6">
                <div className="px-4 py-3 border-b border-border/50 text-sm font-medium text-muted-foreground">
                  What you ordered
                </div>
                <div className="divide-y divide-border/30">
                  {confirmedOrder.orderedItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{item.quantity}</span>
                        <span className="font-medium text-foreground">{item.name}</span>
                      </div>
                      <span className="text-primary font-bold text-sm">₹{(item.price * item.quantity).toFixed(0)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center px-4 py-3 bg-primary/5 border-t border-primary/20">
                  <span className="font-bold text-foreground">Total Paid</span>
                  <span className="font-bold text-primary text-lg">₹{confirmedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-6">
                <Clock className="w-5 h-5 text-amber-500 shrink-0" />
                <p className="text-sm text-amber-200">Your order is being prepared. We'll have it ready for you shortly!</p>
              </div>

              <Button className="w-full" onClick={handleClose}>
                Done — Back to Menu
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-6 text-center text-muted-foreground">
              <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 opacity-50" />
              </div>
              <p className="text-lg font-medium text-foreground mb-1">Your cart is empty</p>
              <p className="text-sm">Add some delicious items from our menu!</p>
              <Button variant="outline" className="mt-6" onClick={() => setDrawerOpen(false)}>
                Browse Menu
              </Button>
            </div>
          ) : (
            <ScrollArea className="h-full">
              {!isCheckingOut ? (
                <div className="p-6 flex flex-col gap-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4 items-center bg-card p-3 rounded-lg border border-border/50">
                      {item.imageUrl && (
                        <div className="w-16 h-16 rounded-md overflow-hidden bg-muted shrink-0">
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-foreground truncate">{item.name}</h4>
                        <p className="text-primary font-bold">₹{(item.price * item.quantity).toFixed(2)}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-2 bg-background border border-border rounded-md px-2 py-1 w-max">
                            <button
                              className="text-muted-foreground hover:text-foreground disabled:opacity-50"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                            <button
                              className="text-muted-foreground hover:text-foreground"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            className="text-destructive/80 hover:text-destructive text-xs flex items-center gap-1"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="w-3 h-3" /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <Separator className="my-4" />
                  
                  <div className="flex justify-between items-center text-lg font-bold font-serif px-2">
                    <span>Total Amount</span>
                    <span className="text-primary text-2xl">₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <div className="mb-6 bg-primary/10 border border-primary/20 p-4 rounded-lg">
                    <p className="text-sm text-primary font-medium flex justify-between">
                      <span>Order Total:</span>
                      <span className="font-bold text-lg">₹{totalAmount.toFixed(2)}</span>
                    </p>
                  </div>
                  
                  <Form {...form}>
                    <form id="checkout-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="customerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="John Doe" {...field} className="bg-card" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="customerPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number *</FormLabel>
                            <FormControl>
                              <Input placeholder="+91 9876543210" {...field} className="bg-card" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="tableNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Table Number (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. 12" {...field} className="bg-card" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Special Instructions (Optional)</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Any allergies or preferences?" {...field} className="bg-card resize-none" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </form>
                  </Form>
                </div>
              )}
            </ScrollArea>
          )}
        </div>

        {items.length > 0 && (
          <DrawerFooter className="border-t border-border p-6 bg-background shrink-0 gap-3">
            {!isCheckingOut ? (
              <Button size="lg" className="w-full text-base font-bold h-12" onClick={() => setIsCheckingOut(true)}>
                Proceed to Checkout
              </Button>
            ) : (
              <div className="flex flex-col gap-3 w-full">
                <Button 
                  size="lg" 
                  className="w-full text-base font-bold h-12" 
                  type="submit" 
                  form="checkout-form"
                  disabled={createOrder.isPending}
                >
                  {createOrder.isPending ? (
                    <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Placing Order...</>
                  ) : (
                    "Place Order"
                  )}
                </Button>
                <Button variant="ghost" onClick={() => setIsCheckingOut(false)}>
                  Back to Cart
                </Button>
              </div>
            )}
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}
