import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { reelsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    let rows;

    if (category) {
      rows = await db.select().from(reelsTable).where(eq(reelsTable.category, category as string));
    } else {
      rows = await db.select().from(reelsTable);
    }

    res.json(
      rows.map((r) => ({
        ...r,
        price: r.price ? Number(r.price) : undefined,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to fetch reels" });
  }
});

export default router;
