-- CreateTable
CREATE TABLE "public"."ScaleOfTheDay" (
    "date" DATE NOT NULL,
    "notePatternId" INTEGER NOT NULL,
    "rootNote" TEXT NOT NULL,

    CONSTRAINT "ScaleOfTheDay_pkey" PRIMARY KEY ("date")
);

-- AddForeignKey
ALTER TABLE "public"."ScaleOfTheDay"
ADD CONSTRAINT "ScaleOfTheDay_notePatternId_fkey"
FOREIGN KEY ("notePatternId") REFERENCES "public"."NotePattern"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
