import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_prayer_requests_category" AS ENUM('Healing & Restoration', 'Financial Provision', 'Family & Marriage', 'Divine Guidance & Peace', 'Salvation of Loved Ones', 'Spiritual Breakthrough');
  CREATE TYPE "public"."enum_prayer_requests_status" AS ENUM('new', 'praying', 'answered', 'archived');
  CREATE TYPE "public"."enum_contact_inquiries_inquiry_type" AS ENUM('First-time visitor', 'Pastoral care', 'Membership', 'Baptism', 'Life group inquiry', 'Other');
  CREATE TYPE "public"."enum_contact_inquiries_status" AS ENUM('new', 'in-progress', 'resolved', 'archived');
  CREATE TYPE "public"."enum_pastoral_bookings_purpose" AS ENUM('Pastoral conversation', 'Counseling', 'Baptism guidance', 'Membership & belonging');
  CREATE TYPE "public"."enum_pastoral_bookings_status" AS ENUM('pending', 'confirmed', 'completed', 'cancelled');
  CREATE TABLE "speakers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"role" varchar,
  	"bio" varchar,
  	"photo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "series" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"cover_image_id" integer,
  	"start_date" timestamp(3) with time zone,
  	"study_guide_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "sermons_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tag" varchar
  );
  
  CREATE TABLE "_sermons_v_version_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"tag" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "prayer_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"contact" varchar NOT NULL,
  	"category" "enum_prayer_requests_category" DEFAULT 'Healing & Restoration' NOT NULL,
  	"message" varchar NOT NULL,
  	"status" "enum_prayer_requests_status" DEFAULT 'new' NOT NULL,
  	"pastoral_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "contact_inquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"inquiry_type" "enum_contact_inquiries_inquiry_type" DEFAULT 'First-time visitor' NOT NULL,
  	"message" varchar NOT NULL,
  	"status" "enum_contact_inquiries_status" DEFAULT 'new' NOT NULL,
  	"staff_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "pastoral_bookings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"purpose" "enum_pastoral_bookings_purpose" DEFAULT 'Pastoral conversation' NOT NULL,
  	"preferred_at" varchar,
  	"notes" varchar,
  	"status" "enum_pastoral_bookings_status" DEFAULT 'pending' NOT NULL,
  	"assigned_pastor" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'editor';
  ALTER TABLE "media" ALTER COLUMN "alt" DROP NOT NULL;
  ALTER TABLE "media" ADD COLUMN "credit" varchar;
  ALTER TABLE "sermons" ADD COLUMN "slug" varchar;
  ALTER TABLE "sermons" ADD COLUMN "speaker_id" integer;
  ALTER TABLE "sermons" ADD COLUMN "series_id" integer;
  ALTER TABLE "sermons" ADD COLUMN "audio_id" integer;
  ALTER TABLE "sermons" ADD COLUMN "study_guide_id" integer;
  ALTER TABLE "sermons" ADD COLUMN "study_notes" jsonb;
  ALTER TABLE "sermons" ADD COLUMN "status" "enum_sermons_status" DEFAULT 'published';
  ALTER TABLE "sermons" ADD COLUMN "featured" boolean DEFAULT false;
  ALTER TABLE "_sermons_v" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "_sermons_v" ADD COLUMN "version_speaker_id" integer;
  ALTER TABLE "_sermons_v" ADD COLUMN "version_series_id" integer;
  ALTER TABLE "_sermons_v" ADD COLUMN "version_audio_id" integer;
  ALTER TABLE "_sermons_v" ADD COLUMN "version_study_guide_id" integer;
  ALTER TABLE "_sermons_v" ADD COLUMN "version_study_notes" jsonb;
  ALTER TABLE "_sermons_v" ADD COLUMN "version_status" "enum__sermons_v_version_status" DEFAULT 'published';
  ALTER TABLE "_sermons_v" ADD COLUMN "version_featured" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "speakers_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "series_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "prayer_requests_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "contact_inquiries_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "pastoral_bookings_id" integer;
  ALTER TABLE "speakers" ADD CONSTRAINT "speakers_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "series" ADD CONSTRAINT "series_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "series" ADD CONSTRAINT "series_study_guide_id_media_id_fk" FOREIGN KEY ("study_guide_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sermons_tags" ADD CONSTRAINT "sermons_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sermons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_sermons_v_version_tags" ADD CONSTRAINT "_sermons_v_version_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_sermons_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "speakers_slug_idx" ON "speakers" USING btree ("slug");
  CREATE INDEX "speakers_photo_idx" ON "speakers" USING btree ("photo_id");
  CREATE INDEX "speakers_updated_at_idx" ON "speakers" USING btree ("updated_at");
  CREATE INDEX "speakers_created_at_idx" ON "speakers" USING btree ("created_at");
  CREATE UNIQUE INDEX "series_slug_idx" ON "series" USING btree ("slug");
  CREATE INDEX "series_cover_image_idx" ON "series" USING btree ("cover_image_id");
  CREATE INDEX "series_study_guide_idx" ON "series" USING btree ("study_guide_id");
  CREATE INDEX "series_updated_at_idx" ON "series" USING btree ("updated_at");
  CREATE INDEX "series_created_at_idx" ON "series" USING btree ("created_at");
  CREATE INDEX "sermons_tags_order_idx" ON "sermons_tags" USING btree ("_order");
  CREATE INDEX "sermons_tags_parent_id_idx" ON "sermons_tags" USING btree ("_parent_id");
  CREATE INDEX "_sermons_v_version_tags_order_idx" ON "_sermons_v_version_tags" USING btree ("_order");
  CREATE INDEX "_sermons_v_version_tags_parent_id_idx" ON "_sermons_v_version_tags" USING btree ("_parent_id");
  CREATE INDEX "prayer_requests_updated_at_idx" ON "prayer_requests" USING btree ("updated_at");
  CREATE INDEX "prayer_requests_created_at_idx" ON "prayer_requests" USING btree ("created_at");
  CREATE INDEX "contact_inquiries_updated_at_idx" ON "contact_inquiries" USING btree ("updated_at");
  CREATE INDEX "contact_inquiries_created_at_idx" ON "contact_inquiries" USING btree ("created_at");
  CREATE INDEX "pastoral_bookings_updated_at_idx" ON "pastoral_bookings" USING btree ("updated_at");
  CREATE INDEX "pastoral_bookings_created_at_idx" ON "pastoral_bookings" USING btree ("created_at");
  ALTER TABLE "sermons" ADD CONSTRAINT "sermons_speaker_id_speakers_id_fk" FOREIGN KEY ("speaker_id") REFERENCES "public"."speakers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sermons" ADD CONSTRAINT "sermons_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sermons" ADD CONSTRAINT "sermons_audio_id_media_id_fk" FOREIGN KEY ("audio_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sermons" ADD CONSTRAINT "sermons_study_guide_id_media_id_fk" FOREIGN KEY ("study_guide_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_sermons_v" ADD CONSTRAINT "_sermons_v_version_speaker_id_speakers_id_fk" FOREIGN KEY ("version_speaker_id") REFERENCES "public"."speakers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_sermons_v" ADD CONSTRAINT "_sermons_v_version_series_id_series_id_fk" FOREIGN KEY ("version_series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_sermons_v" ADD CONSTRAINT "_sermons_v_version_audio_id_media_id_fk" FOREIGN KEY ("version_audio_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_sermons_v" ADD CONSTRAINT "_sermons_v_version_study_guide_id_media_id_fk" FOREIGN KEY ("version_study_guide_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_speakers_fk" FOREIGN KEY ("speakers_id") REFERENCES "public"."speakers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_series_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_prayer_requests_fk" FOREIGN KEY ("prayer_requests_id") REFERENCES "public"."prayer_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_contact_inquiries_fk" FOREIGN KEY ("contact_inquiries_id") REFERENCES "public"."contact_inquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pastoral_bookings_fk" FOREIGN KEY ("pastoral_bookings_id") REFERENCES "public"."pastoral_bookings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "sermons_slug_idx" ON "sermons" USING btree ("slug");
  CREATE INDEX "sermons_speaker_idx" ON "sermons" USING btree ("speaker_id");
  CREATE INDEX "sermons_series_idx" ON "sermons" USING btree ("series_id");
  CREATE INDEX "sermons_audio_idx" ON "sermons" USING btree ("audio_id");
  CREATE INDEX "sermons_study_guide_idx" ON "sermons" USING btree ("study_guide_id");
  CREATE INDEX "_sermons_v_version_version_slug_idx" ON "_sermons_v" USING btree ("version_slug");
  CREATE INDEX "_sermons_v_version_version_speaker_idx" ON "_sermons_v" USING btree ("version_speaker_id");
  CREATE INDEX "_sermons_v_version_version_series_idx" ON "_sermons_v" USING btree ("version_series_id");
  CREATE INDEX "_sermons_v_version_version_audio_idx" ON "_sermons_v" USING btree ("version_audio_id");
  CREATE INDEX "_sermons_v_version_version_study_guide_idx" ON "_sermons_v" USING btree ("version_study_guide_id");
  CREATE INDEX "payload_locked_documents_rels_speakers_id_idx" ON "payload_locked_documents_rels" USING btree ("speakers_id");
  CREATE INDEX "payload_locked_documents_rels_series_id_idx" ON "payload_locked_documents_rels" USING btree ("series_id");
  CREATE INDEX "payload_locked_documents_rels_prayer_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("prayer_requests_id");
  CREATE INDEX "payload_locked_documents_rels_contact_inquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("contact_inquiries_id");
  CREATE INDEX "payload_locked_documents_rels_pastoral_bookings_id_idx" ON "payload_locked_documents_rels" USING btree ("pastoral_bookings_id");
  ALTER TABLE "sermons" DROP COLUMN "speaker";
  ALTER TABLE "sermons" DROP COLUMN "series";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_speaker";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_series";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "series" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sermons_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_sermons_v_version_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "prayer_requests" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "contact_inquiries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pastoral_bookings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "speakers" CASCADE;
  DROP TABLE "series" CASCADE;
  DROP TABLE "sermons_tags" CASCADE;
  DROP TABLE "_sermons_v_version_tags" CASCADE;
  DROP TABLE "prayer_requests" CASCADE;
  DROP TABLE "contact_inquiries" CASCADE;
  DROP TABLE "pastoral_bookings" CASCADE;
  ALTER TABLE "sermons" DROP CONSTRAINT "sermons_speaker_id_speakers_id_fk";
  
  ALTER TABLE "sermons" DROP CONSTRAINT "sermons_series_id_series_id_fk";
  
  ALTER TABLE "sermons" DROP CONSTRAINT "sermons_audio_id_media_id_fk";
  
  ALTER TABLE "sermons" DROP CONSTRAINT "sermons_study_guide_id_media_id_fk";
  
  ALTER TABLE "_sermons_v" DROP CONSTRAINT "_sermons_v_version_speaker_id_speakers_id_fk";
  
  ALTER TABLE "_sermons_v" DROP CONSTRAINT "_sermons_v_version_series_id_series_id_fk";
  
  ALTER TABLE "_sermons_v" DROP CONSTRAINT "_sermons_v_version_audio_id_media_id_fk";
  
  ALTER TABLE "_sermons_v" DROP CONSTRAINT "_sermons_v_version_study_guide_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_speakers_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_series_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_prayer_requests_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_contact_inquiries_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_pastoral_bookings_fk";
  
  DROP INDEX "sermons_slug_idx";
  DROP INDEX "sermons_speaker_idx";
  DROP INDEX "sermons_series_idx";
  DROP INDEX "sermons_audio_idx";
  DROP INDEX "sermons_study_guide_idx";
  DROP INDEX "_sermons_v_version_version_slug_idx";
  DROP INDEX "_sermons_v_version_version_speaker_idx";
  DROP INDEX "_sermons_v_version_version_series_idx";
  DROP INDEX "_sermons_v_version_version_audio_idx";
  DROP INDEX "_sermons_v_version_version_study_guide_idx";
  DROP INDEX "payload_locked_documents_rels_speakers_id_idx";
  DROP INDEX "payload_locked_documents_rels_series_id_idx";
  DROP INDEX "payload_locked_documents_rels_prayer_requests_id_idx";
  DROP INDEX "payload_locked_documents_rels_contact_inquiries_id_idx";
  DROP INDEX "payload_locked_documents_rels_pastoral_bookings_id_idx";
  ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'admin';
  ALTER TABLE "media" ALTER COLUMN "alt" SET NOT NULL;
  ALTER TABLE "sermons" ADD COLUMN "speaker" varchar DEFAULT 'Senior Pastor';
  ALTER TABLE "sermons" ADD COLUMN "series" varchar;
  ALTER TABLE "_sermons_v" ADD COLUMN "version_speaker" varchar DEFAULT 'Senior Pastor';
  ALTER TABLE "_sermons_v" ADD COLUMN "version_series" varchar;
  ALTER TABLE "media" DROP COLUMN "credit";
  ALTER TABLE "sermons" DROP COLUMN "slug";
  ALTER TABLE "sermons" DROP COLUMN "speaker_id";
  ALTER TABLE "sermons" DROP COLUMN "series_id";
  ALTER TABLE "sermons" DROP COLUMN "audio_id";
  ALTER TABLE "sermons" DROP COLUMN "study_guide_id";
  ALTER TABLE "sermons" DROP COLUMN "study_notes";
  ALTER TABLE "sermons" DROP COLUMN "status";
  ALTER TABLE "sermons" DROP COLUMN "featured";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_slug";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_speaker_id";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_series_id";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_audio_id";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_study_guide_id";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_study_notes";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_status";
  ALTER TABLE "_sermons_v" DROP COLUMN "version_featured";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "speakers_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "series_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "prayer_requests_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "contact_inquiries_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "pastoral_bookings_id";
  DROP TYPE "public"."enum_prayer_requests_category";
  DROP TYPE "public"."enum_prayer_requests_status";
  DROP TYPE "public"."enum_contact_inquiries_inquiry_type";
  DROP TYPE "public"."enum_contact_inquiries_status";
  DROP TYPE "public"."enum_pastoral_bookings_purpose";
  DROP TYPE "public"."enum_pastoral_bookings_status";`)
}
