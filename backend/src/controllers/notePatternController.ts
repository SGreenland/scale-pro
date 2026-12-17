import { Request, Response } from "express";
import { prisma } from "../prisma";
import { checkPremiumAccess } from "../validators/helpers/auth";
import jwt from "jsonwebtoken";

export async function get(req: Request, res: Response) {
  const notePatterns = await prisma.notePattern.findMany({
    orderBy: { id: "asc" },
  });

  const token = req.cookies?.token;

  // not logged in
  if (!token) {
    return res
      .status(200)
      .json({ notePatterns: notePatterns.filter((np) => !np.isPremium) });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET as string, {
      ignoreExpiration: true,
    }) as {
      userId: string;
      userName: string;
      exp: number;
    };
  } catch (err) {
    // token is invalid, signature bad, etc → treat like logged out
    return res
      .status(200)
      .json({ notePatterns: notePatterns.filter((np) => !np.isPremium) });
  }

  // token expired → treat like logged out
  if (decoded.exp * 1000 < Date.now()) {
    return res
      .status(200)
      .json({ notePatterns: notePatterns.filter((np) => !np.isPremium) });
  }

  req.user = {
    id: decoded.userId,
    userName: decoded.userName,
  };

  const user = await prisma.user.findUnique({
    where: { id: req.user?.id },
    include: { subscription: true, unlockedPatterns: true },
  });

  // invalid user or no premium access
  if (!user || !checkPremiumAccess(user)) {
    return res
      .status(200)
      .json({ notePatterns: notePatterns.filter((np) => !np.isPremium) });
  }

  // return all patterns and unlocked pattern ids
  return res.status(200).json({
    notePatterns: notePatterns,
    unlockedPatterns: user.unlockedPatterns.map((p) => p.notePatternId),
  });
}


export async function unlock(req: Request, res: Response) {

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { subscription: true, unlockedPatterns: true },
  });
  if (!user || !checkPremiumAccess(user)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  const { patternId } = req.body;
  const pattern = await prisma.notePattern.findUnique({
    where: { id: patternId },
  });
  if (!pattern) {
    return res.status(400).json({ message: "Invalid pattern" });
  }
  // insert into unlockedPatterns if not already unlocked
  const alreadyUnlocked = user.unlockedPatterns.find(
    (p) => p.notePatternId === patternId
  );
  if (!alreadyUnlocked) {
    await prisma.userUnlockedPattern.create({
      data: {
        userId: user.id,
        notePatternId: patternId,
      },
    });
  }
  return res.status(200).json({ unlockedPatterns: [...user.unlockedPatterns.map((p) => p.notePatternId), patternId] });
}

export async function getScaleOfTheDay(req: Request, res: Response) {
  const dateParam = typeof req.query.date === "string" ? req.query.date : null;
  const date = dateParam ? parseDateOnly(dateParam) : getUtcToday();

  if (!date) {
    return res.status(400).json({ error: "Invalid date; use YYYY-MM-DD" });
  }

  const scaleOfTheDay = await prisma.scaleOfTheDay.findUnique({
    where: { date },
    include: { notePattern: true },
  });

  const allAvailablePatterns = await prisma.notePattern.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true },
  });

  if (!scaleOfTheDay) {
    return res.status(404).json({
      error: "No scale of the day scheduled for this date",
      allAvailablePatterns,
    });
  }

  return res.status(200).json({
    allAvailablePatterns,
    scaleOfTheDay: {
      date: scaleOfTheDay.date.toISOString().slice(0, 10),
      rootNote: scaleOfTheDay.rootNote,
      notePattern: scaleOfTheDay.notePattern,
    },
  });
}

export async function setScaleOfTheDay(req: Request, res: Response) {
  const { date: dateParam, notePatternId, rootNote } = req.body as {
    date?: string;
    notePatternId?: number;
    rootNote?: string;
  };

  if (typeof dateParam !== "string") {
    return res.status(400).json({ error: "date is required (YYYY-MM-DD)" });
  }

  const date = parseDateOnly(dateParam);
  if (!date) {
    return res.status(400).json({ error: "Invalid date; use YYYY-MM-DD" });
  }

  if (!Number.isInteger(notePatternId) || typeof rootNote !== "string") {
    return res.status(400).json({ error: "notePatternId and rootNote are required" });
  }

  if (!/^[A-G](#)?[2-6]$/.test(rootNote)) {
    return res.status(400).json({ error: "Invalid rootNote" });
  }

  const notePattern = await prisma.notePattern.findUnique({
    where: { id: notePatternId },
  });

  if (!notePattern) {
    return res.status(400).json({ error: "Invalid notePatternId" });
  }

  const scaleOfTheDay = await prisma.scaleOfTheDay.upsert({
    where: { date },
    create: { date, notePatternId: notePattern.id, rootNote },
    update: { notePatternId: notePattern.id, rootNote },
    include: { notePattern: true },
  });

  return res.status(200).json({
    scaleOfTheDay: {
      date: scaleOfTheDay.date.toISOString().slice(0, 10),
      rootNote: scaleOfTheDay.rootNote,
      notePattern: scaleOfTheDay.notePattern,
    },
  });
}

function getUtcToday(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}
