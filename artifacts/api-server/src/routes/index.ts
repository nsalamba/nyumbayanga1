import { Router, type IRouter } from "express";
import healthRouter from "./health";
import propertiesRouter from "./properties";
import servicesRouter from "./services";
import reelsRouter from "./reels";
import statsRouter from "./stats";
import openaiRouter from "./openai/index";
import chatRouter from "./chat";
import paymentsRouter from "./payments";
import { db } from "@workspace/db";
import { housingPlansTable } from "@workspace/db/schema";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/properties", propertiesRouter);
router.use("/services", servicesRouter);
router.use("/reels", reelsRouter);
router.use("/stats", statsRouter);
router.use("/openai", openaiRouter);
router.use("/chat", chatRouter);
router.use("/payments", paymentsRouter);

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

router.get("/users/profile", (_req, res) => {
  res.json({
    id: 1,
    name: "Nsalamba Chikumbi",
    email: "nsalamba@nyumbayanga.zm",
    role: "landlord",
    phone: "+260 977 123 456",
    location: "Lusaka, Zambia",
    isVerified: true,
    memberSince: "2025-07-01",
  });
});

export default router;
