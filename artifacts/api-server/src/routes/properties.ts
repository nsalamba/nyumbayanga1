import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  propertiesTable,
  housingPlansTable,
} from "@workspace/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { type, location, minPrice, maxPrice, bedrooms } = req.query;
    let conditions: any[] = [];

    if (type) conditions.push(eq(propertiesTable.type, type as string));
    if (minPrice) conditions.push(gte(propertiesTable.price, minPrice as string));
    if (maxPrice) conditions.push(lte(propertiesTable.price, maxPrice as string));
    if (bedrooms) conditions.push(eq(propertiesTable.bedrooms, Number(bedrooms)));

    let rows;
    if (conditions.length > 0) {
      rows = await db.select().from(propertiesTable).where(and(...conditions));
    } else {
      rows = await db.select().from(propertiesTable);
    }

    if (location) {
      const loc = (location as string).toLowerCase();
      rows = rows.filter(
        (p) =>
          p.location.toLowerCase().includes(loc) ||
          p.city.toLowerCase().includes(loc) ||
          p.area.toLowerCase().includes(loc)
      );
    }

    res.json(
      rows.map((p) => ({
        ...p,
        price: Number(p.price),
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to fetch properties" });
  }
});

router.get("/featured", async (_req, res) => {
  try {
    const rows = await db.select().from(propertiesTable).where(eq(propertiesTable.isFeatured, true));
    res.json(rows.map((p) => ({ ...p, price: Number(p.price) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to fetch featured properties" });
  }
});

router.get("/housing-plans", async (req, res) => {
  try {
    const { bedrooms, style } = req.query;
    let rows = await db.select().from(housingPlansTable);

    if (bedrooms) rows = rows.filter((p) => p.bedrooms === Number(bedrooms));
    if (style) rows = rows.filter((p) => p.style.toLowerCase().includes((style as string).toLowerCase()));

    res.json(rows.map((p) => ({ ...p, price: Number(p.price), floorArea: Number(p.floorArea) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to fetch housing plans" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
    if (!row) {
      return res.status(404).json({ error: "not_found", message: "Property not found" });
    }
    res.json({ ...row, price: Number(row.price) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to fetch property" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [created] = await db.insert(propertiesTable).values({
      title: body.title,
      description: body.description,
      type: body.type,
      price: body.price.toString(),
      bedrooms: body.bedrooms,
      bathrooms: body.bathrooms,
      location: body.location,
      area: body.area,
      city: body.city,
      imageUrl: body.imageUrl,
      isStudentFriendly: body.isStudentFriendly ?? false,
      landlordName: body.landlordName ?? "Landlord",
      landlordVerified: false,
      isFeatured: false,
      amenities: body.amenities ?? [],
    }).returning();
    res.status(201).json({ ...created, price: Number(created.price) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to create property" });
  }
});

export default router;
