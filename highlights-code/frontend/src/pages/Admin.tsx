import React from "react";
import { Link, useLocation } from "wouter";
import { useListOrders, useGetOrdersSummary, useUpdateOrderStatus, getListOrdersQueryKey, getGetOrdersSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { OrderStatus } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Coffee, TrendingUp, Clock, CheckCircle2, RotateCcw, AlertCircle, LogOut } from "lucide-react";

export default function Admin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setLocation("/admin/login");
  };
  
  // Polling every 10 seconds
  const { data: orders = [], isLoading: isOrdersLoading, error: ordersError } = useListOrders({
    query: { refetchInterval: 10000 }
  });
  
  const { data: summary, isLoading: isSummaryLoading } = useGetOrdersSummary({
    query: { refetchInterval: 10000 }
  });

  const updateStatus = useUpdateOrderStatus();

  const handleStatusChange = async (id: number, status: OrderStatus) => {
    try {
      await updateStatus.mutateAsync({ id, data: { status } });
      queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetOrdersSummaryQueryKey() });
      toast({
        title: "Status Updated",
        description: `Order #${id} is now ${status}`,
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Failed to update status",
        description: "Please try again.",
      });
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return "bg-yellow-500/20 text-yellow-500 border-yellow-500/30";
      case 'confirmed': return "bg-blue-500/20 text-blue-500 border-blue-500/30";
      case 'preparing': return "bg-purple-500/20 text-purple-500 border-purple-500/30";
      case 'ready': return "bg-green-500/20 text-green-500 border-green-500/30";
      case 'completed': return "bg-slate-500/20 text-slate-400 border-slate-500/30";
      case 'cancelled': return "bg-destructive/20 text-destructive border-destructive/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="border-b border-border bg-card/50 sticky top-0 z-30 backdrop-blur-md">
        <div className="container mx-auto p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-lg text-primary-foreground">
              <Coffee className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-xl font-bold tracking-wider">HIGHLIGHTS <span className="text-muted-foreground text-sm font-sans font-normal ml-2">Admin Dashboard</span></h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild size="sm">
              <Link href="/">Back to Site</Link>
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-6 space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
              <TrendingUp className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-serif text-primary">
                ₹{isSummaryLoading ? "---" : (summary?.totalRevenue ?? 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isSummaryLoading ? "-" : summary?.totalOrders}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Orders</CardTitle>
              <Clock className="w-4 h-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isSummaryLoading ? "-" : summary?.pendingOrders}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Table */}
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Live Orders</CardTitle>
            <div className="flex items-center gap-3">
              <button
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                onClick={() => {
                  queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
                  queryClient.invalidateQueries({ queryKey: getGetOrdersSummaryQueryKey() });
                }}
              >
                <RotateCcw className="w-3 h-3" />
                Refresh
              </button>
              <span className="text-xs text-muted-foreground/50">· auto every 10s</span>
            </div>
          </CardHeader>
          <CardContent>
            {isOrdersLoading ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <RotateCcw className="w-6 h-6 animate-spin mr-2" /> Loading orders...
              </div>
            ) : ordersError ? (
              <div className="h-64 flex flex-col items-center justify-center text-destructive">
                <AlertCircle className="w-8 h-8 mb-2" />
                <p>Failed to load orders. Please refresh.</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-muted-foreground">
                <Coffee className="w-12 h-12 opacity-20 mb-4" />
                <p>No orders found for today.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50">
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Table</TableHead>
                      <TableHead className="min-w-[200px]">Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id} className="border-border/50">
                        <TableCell>
                          <div className="font-medium">#{order.id}</div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(order.createdAt), "h:mm a")}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{order.customerName}</div>
                          <div className="text-xs text-muted-foreground">{order.customerPhone}</div>
                        </TableCell>
                        <TableCell>
                          {order.tableNumber ? (
                            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                              T-{order.tableNumber}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="text-sm">
                                <span className="font-medium">{item.quantity}x</span> {item.name}
                              </div>
                            ))}
                            {order.notes && (
                              <div className="text-xs text-muted-foreground italic mt-1 bg-muted/50 p-1 rounded">
                                Note: {order.notes}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-primary">
                          ₹{order.totalAmount.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={order.status}
                            onValueChange={(val: OrderStatus) => handleStatusChange(order.id, val)}
                            disabled={updateStatus.isPending}
                          >
                            <SelectTrigger className={`w-[130px] h-8 ${getStatusColor(order.status)}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(OrderStatus).map((status) => (
                                <SelectItem key={status} value={status} className="capitalize">
                                  {status}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
