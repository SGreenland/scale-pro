import { Router } from "express";
import {
  get,
  getScaleOfTheDay,
  setScaleOfTheDay,
  unlock,
} from "../controllers/notePatternController";
import { checkToken } from "../middleware/checkToken";

const router = Router();

const path = "/note-patterns";
const unlockPath = "/note-patterns/unlock";

router.post(unlockPath, checkToken(true), unlock);

router.get(path, get);
router.get("/note-patterns/sotd", getScaleOfTheDay);
router.post("/note-patterns/sotd", checkToken(true), setScaleOfTheDay);

export default router;
