import { Router, type IRouter } from "express";
import healthRouter from "./health";
import alertsRouter from "./alerts";
import statsRouter from "./stats";
import threatIntelRouter from "./threatIntel";

const router: IRouter = Router();

router.use(healthRouter);
router.use(alertsRouter);
router.use(statsRouter);
router.use(threatIntelRouter);

export default router;
