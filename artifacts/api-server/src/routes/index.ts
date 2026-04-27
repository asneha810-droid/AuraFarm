import { Router, type IRouter } from "express";
import healthRouter from "./health";
import destinationsRouter from "./destinations";
import propertiesRouter from "./properties";
import meRouter from "./me";
import bookingsRouter from "./bookings";
import contactRouter from "./contact";
import adminRouter from "./admin";
import { loadUser } from "../lib/auth";

const router: IRouter = Router();

router.use(loadUser);
router.use(healthRouter);
router.use(destinationsRouter);
router.use(propertiesRouter);
router.use(meRouter);
router.use(bookingsRouter);
router.use(contactRouter);
router.use(adminRouter);

export default router;
