import { Router, type IRouter } from "express";
import { db, menuItemsTable } from "@workspace/db";
import { GetMenuResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/menu", async (req, res): Promise<void> => {
  const items = await db.select().from(menuItemsTable);
  res.json(GetMenuResponse.parse(items.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    price: item.price,
    category: item.category,
    imageUrl: item.imageUrl ?? null,
    available: item.available,
  }))));
});

export default router;
