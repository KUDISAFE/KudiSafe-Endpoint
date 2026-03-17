import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import walletRouter from "./wallet";
import vaultsRouter from "./vaults";
import filesRouter from "./files";
import kycRouter from "./kyc";
import ajoRouter from "./ajo";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(walletRouter);
router.use(vaultsRouter);
router.use(filesRouter);
router.use(kycRouter);
router.use(ajoRouter);
router.use(adminRouter);

export default router;
