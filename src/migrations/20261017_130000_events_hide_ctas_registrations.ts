import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events" ADD COLUMN "generate_slug" boolean DEFAULT true;
   ALTER TABLE "events" ADD COLUMN "slug" varchar;
   ALTER TABLE "events" ADD COLUMN "hide_ctas" boolean;
   ALTER TABLE "_events_v" ADD COLUMN "version_generate_slug" boolean DEFAULT true;
   ALTER TABLE "_events_v" ADD COLUMN "version_slug" varchar;
   ALTER TABLE "_events_v" ADD COLUMN "version_hide_ctas" boolean;
   CREATE UNIQUE INDEX "events_slug_idx" ON "events" USING btree ("slug");
   CREATE INDEX "_events_v_version_version_slug_idx" ON "_events_v" USING btree ("version_slug");
   CREATE TABLE "event_registrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"event_id" integer NOT NULL,
  	"attendee_name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"quantity" numeric DEFAULT 1 NOT NULL,
  	"notes" varchar,
  	"ticket_code" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "event_registrations_id" integer;
   ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_registrations_fk" FOREIGN KEY ("event_registrations_id") REFERENCES "public"."event_registrations"("id") ON DELETE cascade ON UPDATE no action;
   CREATE INDEX "event_registrations_event_idx" ON "event_registrations" USING btree ("event_id");
   CREATE UNIQUE INDEX "event_registrations_ticket_code_idx" ON "event_registrations" USING btree ("ticket_code");
   CREATE INDEX "event_registrations_updated_at_idx" ON "event_registrations" USING btree ("updated_at");
   CREATE INDEX "event_registrations_created_at_idx" ON "event_registrations" USING btree ("created_at");
   CREATE INDEX "payload_locked_documents_rels_event_registrations_id_idx" ON "payload_locked_documents_rels" USING btree ("event_registrations_id");
   UPDATE "events" SET "slug" = btrim(regexp_replace(lower("title"), '[^a-z0-9]+', '-', 'g'), '-') WHERE "slug" IS NULL AND "title" IS NOT NULL;
   UPDATE "_events_v" SET "version_slug" = btrim(regexp_replace(lower("version_title"), '[^a-z0-9]+', '-', 'g'), '-') WHERE "version_slug" IS NULL AND "version_title" IS NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "payload_locked_documents_rels_event_registrations_id_idx";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_event_registrations_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "event_registrations_id";
   DROP TABLE "event_registrations";
   DROP INDEX "events_slug_idx";
   DROP INDEX "_events_v_version_version_slug_idx";
   ALTER TABLE "events" DROP COLUMN "generate_slug";
   ALTER TABLE "events" DROP COLUMN "slug";
   ALTER TABLE "events" DROP COLUMN "hide_ctas";
   ALTER TABLE "_events_v" DROP COLUMN "version_generate_slug";
   ALTER TABLE "_events_v" DROP COLUMN "version_slug";
   ALTER TABLE "_events_v" DROP COLUMN "version_hide_ctas";`)
}
