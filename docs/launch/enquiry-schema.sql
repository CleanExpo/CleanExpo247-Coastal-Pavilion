-- LOCAL TEST FIXTURE ONLY, not a migration or a new Hall production database.
-- Minimal NRPG ContactEnquiry/BackgroundJob column contracts from authoritative Prisma schema.
-- Production integration reuses those existing NRPG tables and requires its actual policy review.
CREATE TABLE contact_enquiries (
 id text PRIMARY KEY, "firstName" text NOT NULL, "lastName" text NOT NULL,
 email text NOT NULL, subject text NOT NULL, message text NOT NULL,
 source text, "consentGivenAt" timestamptz, "consentVersion" text,
 "submittedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE background_jobs (
 id text PRIMARY KEY, "jobType" text NOT NULL, status text NOT NULL DEFAULT 'PENDING',
 input jsonb NOT NULL, "tenantId" text, "initiatedBy" text, "createdAt" timestamptz NOT NULL DEFAULT now(),"updatedAt" timestamptz NOT NULL
);
-- Scoped test role and RLS are proof fixtures, never an override of estate's actual policies.
ALTER TABLE background_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE background_jobs FORCE ROW LEVEL SECURITY;
GRANT SELECT,INSERT ON background_jobs TO coastal_runtime;
GRANT SELECT,INSERT ON contact_enquiries TO coastal_runtime;
CREATE POLICY event_owner ON background_jobs TO coastal_runtime
 USING ("tenantId" = current_setting('app.current_tenant_id',true) AND "initiatedBy" = current_setting('app.current_user_id',true))
 WITH CHECK ("tenantId" = current_setting('app.current_tenant_id',true) AND "initiatedBy" = current_setting('app.current_user_id',true));
ALTER TABLE contact_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_enquiries FORCE ROW LEVEL SECURITY;
CREATE POLICY contact_owner ON contact_enquiries TO coastal_runtime
 USING (EXISTS (SELECT 1 FROM background_jobs j WHERE j.input->>'reference'=contact_enquiries.id AND j."tenantId"=current_setting('app.current_tenant_id',true) AND j."initiatedBy"=current_setting('app.current_user_id',true)))
 WITH CHECK (EXISTS (SELECT 1 FROM background_jobs j WHERE j.input->>'reference'=contact_enquiries.id AND j."tenantId"=current_setting('app.current_tenant_id',true) AND j."initiatedBy"=current_setting('app.current_user_id',true)));
-- Actual NRPG contact ownership/operator policies must be inspected in its selected database.
