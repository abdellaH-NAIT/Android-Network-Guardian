import { Router, type IRouter } from "express";
import { db, alertsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { insertAlertSchema } from "@workspace/db";

const router: IRouter = Router();

router.get("/alerts", async (req, res) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 100;
    const severity = req.query.severity as string | undefined;

    let query = db
      .select()
      .from(alertsTable)
      .orderBy(desc(alertsTable.timestamp))
      .limit(limit);

    const alerts = await query;
    const filtered = severity
      ? alerts.filter((a) => a.severity === severity)
      : alerts;

    res.json(filtered.map((a) => ({
      ...a,
      timestamp: a.timestamp.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get alerts");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/alerts", async (req, res) => {
  try {
    const parsed = insertAlertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const [alert] = await db
      .insert(alertsTable)
      .values(parsed.data)
      .returning();

    res.status(201).json({
      ...alert,
      timestamp: alert.timestamp.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create alert");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/alerts/clear", async (_req, res) => {
  try {
    await db.delete(alertsTable);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/alerts/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(alertsTable).where(eq(alertsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete alert");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
