import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "inductees_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );

  CREATE TABLE "_inductees_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );

  ALTER TABLE "inductees_rels" ADD CONSTRAINT "inductees_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."inductees"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inductees_rels" ADD CONSTRAINT "inductees_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inductees_v_rels" ADD CONSTRAINT "_inductees_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_inductees_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inductees_v_rels" ADD CONSTRAINT "_inductees_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "inductees_rels_order_idx" ON "inductees_rels" USING btree ("order");
  CREATE INDEX "inductees_rels_parent_idx" ON "inductees_rels" USING btree ("parent_id");
  CREATE INDEX "inductees_rels_path_idx" ON "inductees_rels" USING btree ("path");
  CREATE INDEX "inductees_rels_media_id_idx" ON "inductees_rels" USING btree ("media_id");
  CREATE INDEX "_inductees_v_rels_order_idx" ON "_inductees_v_rels" USING btree ("order");
  CREATE INDEX "_inductees_v_rels_parent_idx" ON "_inductees_v_rels" USING btree ("parent_id");
  CREATE INDEX "_inductees_v_rels_path_idx" ON "_inductees_v_rels" USING btree ("path");
  CREATE INDEX "_inductees_v_rels_media_id_idx" ON "_inductees_v_rels" USING btree ("media_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "inductees_rels" CASCADE;
  DROP TABLE "_inductees_v_rels" CASCADE;`)
}
