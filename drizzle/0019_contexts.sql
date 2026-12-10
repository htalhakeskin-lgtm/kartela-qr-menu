CREATE TABLE "contexts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"venue_id" uuid NOT NULL,
	"code" text NOT NULL,
	"kind" text DEFAULT 'table' NOT NULL,
	"name" text NOT NULL,
	"zone" text,
	"sort" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ux_contexts_venue_id_id" UNIQUE("venue_id","id"),
	CONSTRAINT "ck_contexts_kind" CHECK ("contexts"."kind" in ('table', 'room', 'sunbed', 'zone')),
	CONSTRAINT "ck_contexts_code" CHECK ("contexts"."code" ~ '^[A-Za-z0-9-]{1,16}$'),
	CONSTRAINT "ck_contexts_name" CHECK (length(trim("contexts"."name")) between 1 and 40)
);
--> statement-breakpoint
ALTER TABLE "contexts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "contexts" ADD CONSTRAINT "contexts_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ux_contexts_venue_code" ON "contexts" USING btree ("venue_id","code");--> statement-breakpoint
CREATE INDEX "ix_contexts_venue_sort" ON "contexts" USING btree ("venue_id","sort");--> statement-breakpoint
CREATE POLICY "contexts_tenant_isolation" ON "contexts" AS PERMISSIVE FOR ALL TO public USING ("contexts"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on') WITH CHECK ("contexts"."venue_id" = nullif(current_setting('app.venue_id', true), '')::uuid or current_setting('app.platform', true) = 'on');