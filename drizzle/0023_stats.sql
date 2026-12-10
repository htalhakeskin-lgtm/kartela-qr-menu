CREATE TABLE "stat_item_views_daily" (
	"id" uuid PRIMARY KEY NOT NULL,
	"venue_id" uuid NOT NULL,
	"day" date NOT NULL,
	"item_id" uuid NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ux_stat_item_views_daily_key" UNIQUE("venue_id","day","item_id")
);
--> statement-breakpoint
ALTER TABLE "stat_item_views_daily" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "stat_locales_daily" (
	"id" uuid PRIMARY KEY NOT NULL,
	"venue_id" uuid NOT NULL,
	"day" date NOT NULL,
	"locale" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ux_stat_locales_daily_key" UNIQUE("venue_id","day","locale"),
	CONSTRAINT "ck_stat_locales_daily_locale" CHECK ("stat_locales_daily"."locale" ~ '^[a-z]{2}$')
);
--> statement-breakpoint
ALTER TABLE "stat_locales_daily" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "stat_scans_hourly" (
	"id" uuid PRIMARY KEY NOT NULL,
	"venue_id" uuid NOT NULL,
	"day" date NOT NULL,
	"hour" smallint NOT NULL,
	"context_code" text DEFAULT '' NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ux_stat_scans_hourly_key" UNIQUE("venue_id","day","hour","context_code"),
	CONSTRAINT "ck_stat_scans_hourly_hour" CHECK ("stat_scans_hourly"."hour" between 0 and 23)
);
--> statement-breakpoint
ALTER TABLE "stat_scans_hourly" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "stat_search_misses_daily" (
	"id" uuid PRIMARY KEY NOT NULL,
	"venue_id" uuid NOT NULL,
	"day" date NOT NULL,
	"term" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ux_stat_search_misses_daily_key" UNIQUE("venue_id","day","term"),
	CONSTRAINT "ck_stat_search_misses_daily_term" CHECK (length("stat_search_misses_daily"."term") between 2 and 40)
);
--> statement-breakpoint
ALTER TABLE "stat_search_misses_daily" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "stat_item_views_daily" ADD CONSTRAINT "stat_item_views_daily_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stat_item_views_daily" ADD CONSTRAINT "fk_stat_item_views_daily_item" FOREIGN KEY ("venue_id","item_id") REFERENCES "public"."items"("venue_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stat_locales_daily" ADD CONSTRAINT "stat_locales_daily_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stat_scans_hourly" ADD CONSTRAINT "stat_scans_hourly_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stat_search_misses_daily" ADD CONSTRAINT "stat_search_misses_daily_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "stat_item_views_daily_tenant_isolation" ON "stat_item_views_daily" AS PERMISSIVE FOR ALL TO public USING ("stat_item_views_daily"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on') WITH CHECK ("stat_item_views_daily"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on');--> statement-breakpoint
CREATE POLICY "stat_locales_daily_tenant_isolation" ON "stat_locales_daily" AS PERMISSIVE FOR ALL TO public USING ("stat_locales_daily"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on') WITH CHECK ("stat_locales_daily"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on');--> statement-breakpoint
CREATE POLICY "stat_scans_hourly_tenant_isolation" ON "stat_scans_hourly" AS PERMISSIVE FOR ALL TO public USING ("stat_scans_hourly"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on') WITH CHECK ("stat_scans_hourly"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on');--> statement-breakpoint
CREATE POLICY "stat_search_misses_daily_tenant_isolation" ON "stat_search_misses_daily" AS PERMISSIVE FOR ALL TO public USING ("stat_search_misses_daily"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on') WITH CHECK ("stat_search_misses_daily"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on');