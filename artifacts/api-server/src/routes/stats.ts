import { Router, type IRouter } from "express";
import { db, statsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(statsTable)
      .orderBy(desc(statsTable.updatedAt))
      .limit(1);

    if (rows.length === 0) {
      const [newStats] = await db
        .insert(statsTable)
        .values({
          packetsProcessed: 0,
          alertsGenerated: 0,
          packetsPerSecond: 0,
          alertsPerSecond: 0,
          isRunning: false,
          uptime: 0,
          lastPacketTime: new Date(),
        })
        .returning();

      res.json({
        ...newStats,
        lastPacketTime: newStats.lastPacketTime.toISOString(),
      });
      return;
    }

    const stats = rows[0];
    res.json({
      ...stats,
      lastPacketTime: stats.lastPacketTime.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/stats", async (req, res) => {
  try {
    const { packetsProcessed, alertsGenerated, isRunning } = req.body;

    const existing = await db
      .select()
      .from(statsTable)
      .orderBy(desc(statsTable.updatedAt))
      .limit(1);

    const now = new Date();
    let packetsPerSecond = 0;
    let alertsPerSecond = 0;

    if (existing.length > 0) {
      const prev = existing[0];
      const elapsed =
        (now.getTime() - prev.updatedAt.getTime()) / 1000;
      if (elapsed > 0) {
        packetsPerSecond =
          Math.max(0, packetsProcessed - prev.packetsProcessed) / elapsed;
        alertsPerSecond =
          Math.max(0, alertsGenerated - prev.alertsGenerated) / elapsed;
      }

      await db.delete(statsTable);
    }

    const [updated] = await db
      .insert(statsTable)
      .values({
        packetsProcessed,
        alertsGenerated,
        packetsPerSecond,
        alertsPerSecond,
        isRunning,
        uptime: existing.length > 0 ? existing[0].uptime + 1 : 0,
        lastPacketTime: now,
      })
      .returning();

    res.json({
      ...updated,
      lastPacketTime: updated.lastPacketTime.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
