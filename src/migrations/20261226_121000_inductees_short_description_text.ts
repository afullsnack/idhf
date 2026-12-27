import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "inductees" ALTER COLUMN "short_description" TYPE text USING "short_description"::text;
    ALTER TABLE "_inductees_v" ALTER COLUMN "version_short_description" TYPE text USING "version_short_description"::text;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "inductees" ALTER COLUMN "short_description" TYPE jsonb USING "short_description"::jsonb;
    ALTER TABLE "_inductees_v" ALTER COLUMN "version_short_description" TYPE jsonb USING "version_short_description"::jsonb;`)
}
