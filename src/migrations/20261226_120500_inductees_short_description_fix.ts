import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "inductees" DROP COLUMN IF EXISTS "shortdescription";
    ALTER TABLE "inductees" ADD COLUMN "short_description" jsonb;
    ALTER TABLE "_inductees_v" DROP COLUMN IF EXISTS "version_shortdescription";
    ALTER TABLE "_inductees_v" ADD COLUMN "version_short_description" jsonb;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_inductees_v" DROP COLUMN IF EXISTS "version_short_description";
    ALTER TABLE "inductees" DROP COLUMN IF EXISTS "short_description";`)
}
