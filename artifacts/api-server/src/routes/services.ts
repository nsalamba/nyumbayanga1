import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { serviceProvidersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    let rows;

    if (category) {
      rows = await db.select().from(serviceProvidersTable).where(eq(serviceProvidersTable.category, category as string));
    } else {
      rows = await db.select().from(serviceProvidersTable);
    }

    res.json(
      rows.map((s) => ({
        ...s,
        rating: Number(s.rating),
        priceFrom: s.priceFrom ? Number(s.priceFrom) : undefined,
        priceTo: s.priceTo ? Number(s.priceTo) : undefined,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to fetch services" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(serviceProvidersTable).where(eq(serviceProvidersTable.id, id));
    if (!row) {
      return res.status(404).json({ error: "not_found", message: "Service provider not found" });
    }
    res.json({
      ...row,
      rating: Number(row.rating),
      priceFrom: row.priceFrom ? Number(row.priceFrom) : undefined,
      priceTo: row.priceTo ? Number(row.priceTo) : undefined,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to fetch service provider" });
  }
});

export default router;
