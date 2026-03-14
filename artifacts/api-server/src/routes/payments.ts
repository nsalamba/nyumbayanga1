import { Router } from "express";
import { db } from "@workspace/db";
import { payments } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const router = Router();

function generateRef(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `NY-${ts}-${rand}`;
}

router.get("/", async (_req, res) => {
  try {
    const all = await db.select().from(payments).orderBy(desc(payments.createdAt));
    res.json(all.map((p) => ({ ...p, amount: Number(p.amount) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { propertyId, serviceId, type, method, amount, recipientName, description, phoneOrAccount } = req.body;

    if (!type || !method || !amount || !recipientName) {
      return res.status(400).json({ error: "missing_fields" });
    }

    const reference = generateRef();

    const [payment] = await db
      .insert(payments)
      .values({
        propertyId: propertyId ? Number(propertyId) : null,
        serviceId: serviceId ? Number(serviceId) : null,
        type,
        method,
        amount: String(amount),
        currency: "ZMW",
        status: "processing",
        reference,
        recipientName,
        description: description || null,
        phoneOrAccount: phoneOrAccount || null,
      })
      .returning();

    setTimeout(async () => {
      try {
        await db
          .update(payments)
          .set({ status: "completed", updatedAt: new Date() })
          .where(eq(payments.id, payment.id));
      } catch (e) {
        console.error("Payment completion error:", e);
      }
    }, 3000);

    res.status(201).json({ ...payment, amount: Number(payment.amount) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [p] = await db.select().from(payments).where(eq(payments.id, Number(req.params.id)));
    if (!p) return res.status(404).json({ error: "not_found" });
    res.json({ ...p, amount: Number(p.amount) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

export default router;
