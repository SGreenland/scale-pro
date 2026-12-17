# Scale of the Day

The Scale of the Day feature uses a `ScaleOfTheDay` table with one row per calendar date. Each row contains:

- `date`
- `notePatternId`
- `rootNote`

The schedule is stored in the UTC timezone. Root notes use names such as `C3` or `F#4`.

## Requirements

The backend database must be accessible through `DATABASE_URL` in `backend/.env`.

Apply migrations from the backend directory:

```powershell
cd backend
npx prisma migrate deploy
```

Alternatively, apply migrations from the repository root:

```powershell
npm run migrate:deploy --prefix backend
```

Check migration status with:

```powershell
cd backend
npx prisma migrate status
```

## Seed a year's schedule

The existing pattern table must contain patterns before running the Scale of the Day seeder. If it has not already been seeded:

```powershell
cd backend
npm run db:seed
```

Seed the schedule for the current UTC year:

```powershell
npm run db:seed-sotd
```

Or seed a specific year from the repository root:

```powershell
cd backend
$env:SOTD_YEAR="2027"
npm run db:seed-sotd
```

Running the command in another PowerShell session does not require permanently changing the environment variable.

## How ordering works

The seeder uses the year as a deterministic random seed:

- The pattern list is shuffled.
- The available root-note list is shuffled.
- Each date receives one pattern and one root from the shuffled lists.

Because there are more calendar days than patterns or roots, entries repeat cyclically. However, changing `SOTD_YEAR` normally produces a different pattern and root sequence for that year.

The seeder creates 365 entries for common years and 366 for leap years.

## Rerunning or updating the schedule

The seeder uses Prisma `upsert`, so rerunning it for the same year updates the existing dates rather than creating duplicates.

```powershell
cd backend
$env:SOTD_YEAR="2027"
npm run db:seed-sotd
```

Truncating the table is not required. To replace the entire table manually:

```sql
TRUNCATE TABLE "ScaleOfTheDay";
```

Then rerun the seeder for each year that should be present.
