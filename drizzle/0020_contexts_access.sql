-- QR contexts join the tenant isolation (ADR-0004, plan K-41).
GRANT SELECT, INSERT, UPDATE, DELETE ON "contexts" TO app_rw;--> statement-breakpoint
ALTER TABLE "contexts" FORCE ROW LEVEL SECURITY;
