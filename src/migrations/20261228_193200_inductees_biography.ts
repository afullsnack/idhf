import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "inductees" ADD COLUMN IF NOT EXISTS "biography" jsonb;
    ALTER TABLE "_inductees_v" ADD COLUMN IF NOT EXISTS "version_biography" jsonb;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "inductees" DROP COLUMN IF EXISTS "biography";
    ALTER TABLE "_inductees_v" DROP COLUMN IF EXISTS "version_biography";`)
}
