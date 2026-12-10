-- Cookieless statistics join the tenant isolation (ADR-0004, plan K-41).
GRANT SELECT, INSERT, UPDATE, DELETE ON "stat_scans_hourly" TO app_rw;--> statement-breakpoint
ALTER TABLE "stat_scans_hourly" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON "stat_item_views_daily" TO app_rw;--> statement-breakpoint
ALTER TABLE "stat_item_views_daily" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON "stat_locales_daily" TO app_rw;--> statement-breakpoint
ALTER TABLE "stat_locales_daily" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON "stat_search_misses_daily" TO app_rw;--> statement-breakpoint
ALTER TABLE "stat_search_misses_daily" FORCE ROW LEVEL SECURITY;
