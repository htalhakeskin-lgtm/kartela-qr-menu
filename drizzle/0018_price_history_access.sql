-- Price history joins the tenant isolation (ADR-0004, plan K-41).
GRANT SELECT, INSERT, UPDATE, DELETE ON "price_batches", "price_changes" TO app_rw;--> statement-breakpoint
ALTER TABLE "price_batches" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "price_changes" FORCE ROW LEVEL SECURITY;
