CREATE TABLE "price_batches" (
	"id" uuid PRIMARY KEY NOT NULL,
	"venue_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"rule" jsonb,
	"actor_id" text,
	"reverts_id" uuid,
	"reverted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ux_price_batches_venue_id_id" UNIQUE("venue_id","id"),
	CONSTRAINT "ck_price_batches_kind" CHECK ("price_batches"."kind" in ('bulk', 'edit', 'revert')),
	CONSTRAINT "ck_price_batches_reverts" CHECK (("price_batches"."kind" = 'revert') = ("price_batches"."reverts_id" is not null))
);
--> statement-breakpoint
ALTER TABLE "price_batches" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "price_changes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"venue_id" uuid NOT NULL,
	"batch_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"item_price_id" uuid NOT NULL,
	"old_minor" bigint NOT NULL,
	"new_minor" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ck_price_changes_amounts" CHECK ("price_changes"."old_minor" >= 0 and "price_changes"."new_minor" >= 0)
);
--> statement-breakpoint
ALTER TABLE "price_changes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "price_batches" ADD CONSTRAINT "price_batches_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_batches" ADD CONSTRAINT "fk_price_batches_reverts" FOREIGN KEY ("venue_id","reverts_id") REFERENCES "public"."price_batches"("venue_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_changes" ADD CONSTRAINT "price_changes_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_changes" ADD CONSTRAINT "fk_price_changes_batch" FOREIGN KEY ("venue_id","batch_id") REFERENCES "public"."price_batches"("venue_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_changes" ADD CONSTRAINT "fk_price_changes_item" FOREIGN KEY ("venue_id","item_id") REFERENCES "public"."items"("venue_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ix_price_batches_venue_created_at" ON "price_batches" USING btree ("venue_id","created_at");--> statement-breakpoint
CREATE INDEX "ix_price_changes_batch" ON "price_changes" USING btree ("venue_id","batch_id");--> statement-breakpoint
CREATE INDEX "ix_price_changes_line" ON "price_changes" USING btree ("venue_id","item_price_id","created_at");--> statement-breakpoint
CREATE POLICY "price_batches_tenant_isolation" ON "price_batches" AS PERMISSIVE FOR ALL TO public USING ("price_batches"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on') WITH CHECK ("price_batches"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on');--> statement-breakpoint
CREATE POLICY "price_changes_tenant_isolation" ON "price_changes" AS PERMISSIVE FOR ALL TO public USING ("price_changes"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on') WITH CHECK ("price_changes"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on');