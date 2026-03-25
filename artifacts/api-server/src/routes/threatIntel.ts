import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { threatIntelTable } from "@workspace/db";
import { eq, desc, like, or, sql } from "drizzle-orm";
import { THREAT_INTEL_DB } from "../data/threatIntelDB";

const router: IRouter = Router();

router.get("/threat-intel", async (req, res) => {
  try {
    const { category, search } = req.query;
    let results = await db
      .select()
      .from(threatIntelTable)
      .orderBy(desc(threatIntelTable.riskScore));

    if (category) {
      results = results.filter((e) =>
        e.category.toLowerCase() === String(category).toLowerCase()
      );
    }
    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter(
        (e) =>
          e.ip.includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.country.toLowerCase().includes(q) ||
          e.tags.toLowerCase().includes(q)
      );
    }

    res.json(
      results.map((e) => ({
        ...e,
        tags: JSON.parse(e.tags),
        lastSeen: e.lastSeen.toISOString(),
        addedAt: e.addedAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to get threat intel");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/threat-intel/check", async (req, res) => {
  try {
    const { ip } = req.body;
    if (!ip) {
      res.status(400).json({ error: "ip is required" });
      return;
    }

    const [entry] = await db
      .select()
      .from(threatIntelTable)
      .where(eq(threatIntelTable.ip, ip))
      .limit(1);

    if (!entry) {
      res.json({ matched: false });
      return;
    }

    await db
      .update(threatIntelTable)
      .set({
        hitCount: entry.hitCount + 1,
        lastSeen: new Date(),
      })
      .where(eq(threatIntelTable.id, entry.id));

    res.json({
      matched: true,
      entry: {
        ...entry,
        hitCount: entry.hitCount + 1,
        tags: JSON.parse(entry.tags),
        lastSeen: new Date().toISOString(),
        addedAt: entry.addedAt.toISOString(),
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to check IP");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/threat-intel/stats", async (_req, res) => {
  try {
    const entries = await db.select().from(threatIntelTable);

    const totalHits = entries.reduce((sum, e) => sum + e.hitCount, 0);
    const categoryCounts: Record<string, number> = {};
    for (const e of entries) {
      categoryCounts[e.category] = (categoryCounts[e.category] ?? 0) + 1;
    }
    const topHit = entries.sort((a, b) => b.hitCount - a.hitCount)[0];

    res.json({
      totalEntries: entries.length,
      totalHits,
      categoryCounts,
      topHitIp: topHit?.ip ?? null,
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export async function seedThreatIntel() {
  try {
    const existing = await db.select().from(threatIntelTable).limit(1);
    if (existing.length > 0) return;

    await db.insert(threatIntelTable).values(
      THREAT_INTEL_DB.map((e) => ({
        ip: e.ip,
        category: e.category,
        description: e.description,
        riskScore: e.riskScore,
        country: e.country,
        isp: e.isp,
        tags: JSON.stringify(e.tags),
        hitCount: 0,
        lastSeen: new Date(),
        addedAt: new Date(),
      }))
    );
    console.log(`[threat-intel] Seeded ${THREAT_INTEL_DB.length} entries`);
  } catch (err) {
    console.error("[threat-intel] Seed failed:", err);
  }
}

export default router;
