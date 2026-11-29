import express from "express";
import { authorize } from "../middlewares/role.middleware.js";
import { getSettings, updateSettings } from "../controllers/settings.controller.js";

const router = express.Router();

router.get("/", getSettings);
router.put("/", authorize("hod", "admin"), updateSettings);

export default router;
