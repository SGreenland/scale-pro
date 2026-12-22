import { prisma } from "../prisma";

const noteNames = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];
const octaves = [1, 2, 3, 4, 5];
const rootNotes = octaves.flatMap((octave) =>
  noteNames.map((noteName) => `${noteName}${octave}`)
);

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;

  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }

  return shuffled;
}

async function main() {
  const year = Number(process.env.SOTD_YEAR || new Date().getUTCFullYear());

  if (!Number.isInteger(year) || year < 1970 || year > 9999) {
    throw new Error("SOTD_YEAR must be a valid year");
  }

  //exclude intervals
  const patterns = await prisma.notePattern.findMany({
    orderBy: { id: "asc" },
    where: {
      type: { not: "interval" },
    },
  });

  if (!patterns.length) {
    throw new Error("No note patterns found. Run db:seed first.");
  }

  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year + 1, 0, 1));
  const dayCount = Math.round((end.getTime() - start.getTime()) / 86400000);
  const random = seededRandom(year);

  const shuffledPatterns = shuffle(patterns, random);
  const shuffledRoots = shuffle(rootNotes, random);

  for (let day = 0; day < dayCount; day++) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + day);

    await prisma.scaleOfTheDay.upsert({
      where: { date },
      create: {
        date,
        notePatternId: shuffledPatterns[day % shuffledPatterns.length].id,
        rootNote: shuffledRoots[day % shuffledRoots.length],
      },
      update: {
        notePatternId: shuffledPatterns[day % shuffledPatterns.length].id,
        rootNote: shuffledRoots[day % shuffledRoots.length],
      },
    });
  }

  console.log(`Seeded ${dayCount} Scale of the Day entries for ${year}.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
