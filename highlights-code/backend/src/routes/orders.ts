import { Router, type IRouter } from "express";
import { eq, desc, gte, sql, count } from "drizzle-orm";
import { db, ordersTable, menuItemsTable } from "@workspace/db";
import {
  CreateOrderBody,
  ListOrdersResponse,
  GetOrderResponse,
  GetOrderParams,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
  UpdateOrderStatusResponse,
  GetOrdersSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /orders
router.get("/orders", async (req, res): Promise<void> => {
  const orders = await db
    .select()
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt));

  res.json(ListOrdersResponse.parse(orders.map((o) => ({
    ...o,
    tableNumber: o.tableNumber ?? null,
    notes: o.notes ?? null,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  }))));
});

// GET /orders/summary — must come before /orders/:id
router.get("/orders/summary", async (req, res): Promise<void> => {
  const allOrders = await db.select().from(ordersTable);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayOrders = allOrders.filter((o) => o.createdAt >= today);
  const pendingOrders = allOrders.filter((o) => o.status === "pending").length;
  const totalRevenue = allOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  // Count popular items
  const itemCounts: Record<string, number> = {};
  for (const order of allOrders) {
    for (const item of order.items as Array<{ name: string; quantity: number }>) {
      itemCounts[item.name] = (itemCounts[item.name] ?? 0) + item.quantity;
    }
  }

  const popularItems = Object.entries(itemCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  res.json(GetOrdersSummaryResponse.parse({
    totalOrders: allOrders.length,
    pendingOrders,
    todayRevenue,
    totalRevenue,
    popularItems,
  }));
});

// POST /orders
router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid order request");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { customerName, customerPhone, tableNumber, items: orderItems, notes } = parsed.data;

  // Fetch menu items to get prices and names
  const menuItems = await db.select().from(menuItemsTable);
  const menuMap = new Map(menuItems.map((m) => [m.id, m]));

  let totalAmount = 0;
  const resolvedItems = [];

  for (const item of orderItems) {
    const menuItem = menuMap.get(item.menuItemId);
    if (!menuItem) {
      res.status(400).json({ error: `Menu item ${item.menuItemId} not found` });
      return;
    }
    const subtotal = menuItem.price * item.quantity;
    totalAmount += subtotal;
    resolvedItems.push({
      menuItemId: item.menuItemId,
      name: menuItem.name,
      price: menuItem.price,
      quantity: item.quantity,
      subtotal,
    });
  }

  const [order] = await db
    .insert(ordersTable)
    .values({
      customerName,
      customerPhone,
      tableNumber: tableNumber ?? null,
      items: resolvedItems,
      totalAmount,
      status: "pending",
      notes: notes ?? null,
    })
    .returning();

  req.log.info({ orderId: order.id }, "Order placed");

  res.status(201).json(GetOrderResponse.parse({
    ...order,
    tableNumber: order.tableNumber ?? null,
    notes: order.notes ?? null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  }));
});

// GET /orders/:id
router.get("/orders/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetOrderParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid order ID" });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(GetOrderResponse.parse({
    ...order,
    tableNumber: order.tableNumber ?? null,
    notes: order.notes ?? null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  }));
});

// PATCH /orders/:id
router.patch("/orders/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateOrderStatusParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid order ID" });
    return;
  }

  const body = UpdateOrderStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [order] = await db
    .update(ordersTable)
    .set({ status: body.data.status, updatedAt: new Date() })
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(UpdateOrderStatusResponse.parse({
    ...order,
    tableNumber: order.tableNumber ?? null,
    notes: order.notes ?? null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  }));
});

export default router;
