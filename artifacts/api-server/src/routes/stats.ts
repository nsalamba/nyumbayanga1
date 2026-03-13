import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { propertiesTable, serviceProvidersTable } from "@workspace/db/schema";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  try {
    const [propCount] = await db.select({ count: sql<number>`count(*)::int` }).from(propertiesTable);
    const [svcCount] = await db.select({ count: sql<number>`count(*)::int` }).from(serviceProvidersTable);

    res.json({
      totalProperties: propCount?.count ?? 0,
      totalTenants: 847,
      totalLandlords: 312,
      totalServiceProviders: svcCount?.count ?? 0,
      citiesCovered: 8,
      monthlyRevenue: 145000,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: "Failed to fetch stats" });
  }
});

export default router;
