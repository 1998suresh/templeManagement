CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE tenants (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name varchar(160) NOT NULL, slug varchar(100) UNIQUE NOT NULL, status varchar(20) NOT NULL DEFAULT 'ACTIVE', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), email varchar(320), mobile varchar(20), display_name varchar(120) NOT NULL, password_hash text, status varchar(20) NOT NULL DEFAULT 'PENDING', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,email), UNIQUE(tenant_id,mobile), CHECK(email IS NOT NULL OR mobile IS NOT NULL));
CREATE INDEX users_tenant_status_idx ON users(tenant_id,status);
CREATE TABLE families (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), name varchar(120) NOT NULL, status varchar(20) NOT NULL DEFAULT 'ACTIVE', version integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX families_tenant_status_idx ON families(tenant_id,status);
CREATE TABLE family_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), family_id uuid NOT NULL REFERENCES families(id), user_id uuid REFERENCES users(id), full_name varchar(120) NOT NULL, relationship varchar(40) NOT NULL, status varchar(20) NOT NULL DEFAULT 'ACTIVE');
CREATE INDEX family_members_tenant_family_idx ON family_members(tenant_id,family_id);
CREATE INDEX family_members_tenant_user_idx ON family_members(tenant_id,user_id);
CREATE TABLE family_heads (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), family_id uuid NOT NULL REFERENCES families(id), family_member_id uuid NOT NULL REFERENCES family_members(id), assigned_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz);
CREATE UNIQUE INDEX family_heads_active_member_uq ON family_heads(family_id,family_member_id) WHERE revoked_at IS NULL;
CREATE INDEX family_heads_active_family_idx ON family_heads(family_id) WHERE revoked_at IS NULL;
CREATE TABLE outbox_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), aggregate_type varchar(80) NOT NULL, aggregate_id uuid NOT NULL, aggregate_version integer NOT NULL, event_type varchar(160) NOT NULL, payload jsonb NOT NULL, correlation_id uuid NOT NULL, occurred_at timestamptz NOT NULL DEFAULT now(), published_at timestamptz, locked_until timestamptz, attempts integer NOT NULL DEFAULT 0, last_error text);
CREATE INDEX outbox_pending_idx ON outbox_events(occurred_at) WHERE published_at IS NULL;
CREATE TABLE inbox_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), consumer_id varchar(120) NOT NULL, event_id uuid NOT NULL, processed_at timestamptz NOT NULL DEFAULT now(), UNIQUE(consumer_id,event_id));
CREATE TABLE media_assets (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), owner_user_id uuid NOT NULL REFERENCES users(id), purpose varchar(40) NOT NULL, storage_server varchar(40) NOT NULL, bucket varchar(100) NOT NULL, object_key varchar(512) NOT NULL, content_type varchar(100) NOT NULL, size_bytes bigint NOT NULL CHECK(size_bytes > 0), sha256 char(64), status varchar(20) NOT NULL DEFAULT 'PENDING', created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(storage_server,bucket,object_key));
CREATE INDEX media_owner_idx ON media_assets(tenant_id,owner_user_id,status);

-- Tenant isolation. The runtime DB role must not own these tables and must not have BYPASSRLS.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;
CREATE POLICY users_tenant_policy ON users USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE families FORCE ROW LEVEL SECURITY;
CREATE POLICY families_tenant_policy ON families USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members FORCE ROW LEVEL SECURITY;
CREATE POLICY family_members_tenant_policy ON family_members USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
ALTER TABLE family_heads ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_heads FORCE ROW LEVEL SECURITY;
CREATE POLICY family_heads_tenant_policy ON family_heads USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets FORCE ROW LEVEL SECURITY;
CREATE POLICY media_assets_tenant_policy ON media_assets USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);


CREATE OR REPLACE FUNCTION enforce_family_head_rules() RETURNS trigger AS $$
DECLARE active_count integer;
DECLARE member_ok boolean;
BEGIN
  IF NEW.revoked_at IS NOT NULL THEN RETURN NEW; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.family_id::text, 0));
  SELECT EXISTS (
    SELECT 1 FROM family_members fm
    WHERE fm.id = NEW.family_member_id AND fm.family_id = NEW.family_id
      AND fm.tenant_id = NEW.tenant_id AND fm.status = 'ACTIVE'
  ) INTO member_ok;
  IF NOT member_ok THEN RAISE EXCEPTION 'Family head must be an active member of the same family and tenant'; END IF;
  SELECT count(*) INTO active_count FROM family_heads fh
    WHERE fh.family_id = NEW.family_id AND fh.revoked_at IS NULL AND fh.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);
  IF active_count >= 2 THEN RAISE EXCEPTION 'A family may have at most two active family heads'; END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER family_head_rules BEFORE INSERT OR UPDATE OF family_id, family_member_id, tenant_id, revoked_at
ON family_heads FOR EACH ROW EXECUTE FUNCTION enforce_family_head_rules();


CREATE TABLE temple_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), title varchar(180) NOT NULL, description text, starts_at timestamptz NOT NULL, ends_at timestamptz, status varchar(20) NOT NULL DEFAULT 'DRAFT', version integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,id), CHECK(ends_at IS NULL OR ends_at > starts_at));
CREATE INDEX temple_events_schedule_idx ON temple_events(tenant_id,starts_at,status);
CREATE TABLE event_registrations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), event_id uuid NOT NULL REFERENCES temple_events(id), user_id uuid NOT NULL REFERENCES users(id), status varchar(20) NOT NULL DEFAULT 'REGISTERED', registered_at timestamptz NOT NULL DEFAULT now(), UNIQUE(event_id,user_id));
CREATE INDEX event_registrations_idx ON event_registrations(tenant_id,event_id,status);
CREATE TABLE donation_campaigns (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), title varchar(180) NOT NULL, description text, target_amount numeric(14,2), currency char(3) NOT NULL DEFAULT 'INR', status varchar(20) NOT NULL DEFAULT 'DRAFT', starts_at timestamptz, ends_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,id), CHECK(target_amount IS NULL OR target_amount > 0), CHECK(ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at));
CREATE INDEX donation_campaigns_status_idx ON donation_campaigns(tenant_id,status,starts_at);
CREATE TABLE payment_transactions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), user_id uuid NOT NULL REFERENCES users(id), campaign_id uuid REFERENCES donation_campaigns(id), gateway varchar(40) NOT NULL, gateway_order_id varchar(160), gateway_payment_id varchar(160), idempotency_key varchar(120) NOT NULL, amount numeric(14,2) NOT NULL CHECK(amount > 0), currency char(3) NOT NULL DEFAULT 'INR', status varchar(20) NOT NULL DEFAULT 'PENDING', correlation_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,idempotency_key), UNIQUE(gateway,gateway_payment_id));
CREATE INDEX payment_transactions_status_idx ON payment_transactions(tenant_id,status,created_at);
CREATE TABLE audit_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id), actor_id uuid REFERENCES users(id), action varchar(120) NOT NULL, entity_type varchar(80) NOT NULL, entity_id uuid, metadata jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX audit_logs_tenant_time_idx ON audit_logs(tenant_id,created_at);
CREATE INDEX audit_logs_entity_idx ON audit_logs(tenant_id,entity_type,entity_id);

ALTER TABLE temple_events ENABLE ROW LEVEL SECURITY; ALTER TABLE temple_events FORCE ROW LEVEL SECURITY;
CREATE POLICY temple_events_tenant_policy ON temple_events USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY; ALTER TABLE event_registrations FORCE ROW LEVEL SECURITY;
CREATE POLICY event_registrations_tenant_policy ON event_registrations USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
ALTER TABLE donation_campaigns ENABLE ROW LEVEL SECURITY; ALTER TABLE donation_campaigns FORCE ROW LEVEL SECURITY;
CREATE POLICY donation_campaigns_tenant_policy ON donation_campaigns USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY; ALTER TABLE payment_transactions FORCE ROW LEVEL SECURITY;
CREATE POLICY payment_transactions_tenant_policy ON payment_transactions USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY; ALTER TABLE audit_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY audit_logs_tenant_policy ON audit_logs USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

-- Composite tenant-aware foreign keys prevent cross-tenant relationships even if application code regresses.
ALTER TABLE users ADD CONSTRAINT users_tenant_id_id_uq UNIQUE (tenant_id, id);
ALTER TABLE media_assets ADD CONSTRAINT media_assets_tenant_id_id_uq UNIQUE (tenant_id, id);
ALTER TABLE families ADD CONSTRAINT families_tenant_id_id_uq UNIQUE (tenant_id, id);
ALTER TABLE family_members ADD CONSTRAINT family_members_tenant_id_id_uq UNIQUE (tenant_id, id);
ALTER TABLE family_members ADD CONSTRAINT family_members_family_tenant_fk FOREIGN KEY (tenant_id, family_id) REFERENCES families(tenant_id, id);
ALTER TABLE family_members ADD CONSTRAINT family_members_user_tenant_fk FOREIGN KEY (tenant_id, user_id) REFERENCES users(tenant_id, id);
ALTER TABLE family_heads ADD CONSTRAINT family_heads_family_tenant_fk FOREIGN KEY (tenant_id, family_id) REFERENCES families(tenant_id, id);
ALTER TABLE family_heads ADD CONSTRAINT family_heads_member_tenant_fk FOREIGN KEY (tenant_id, family_member_id) REFERENCES family_members(tenant_id, id);
ALTER TABLE media_assets ADD CONSTRAINT media_assets_owner_tenant_fk FOREIGN KEY (tenant_id, owner_user_id) REFERENCES users(tenant_id, id);
ALTER TABLE temple_events ADD CONSTRAINT temple_events_tenant_id_id_uq UNIQUE (tenant_id, id);
ALTER TABLE event_registrations ADD CONSTRAINT event_reg_event_tenant_fk FOREIGN KEY (tenant_id, event_id) REFERENCES temple_events(tenant_id, id);
ALTER TABLE event_registrations ADD CONSTRAINT event_reg_user_tenant_fk FOREIGN KEY (tenant_id, user_id) REFERENCES users(tenant_id, id);
ALTER TABLE donation_campaigns ADD CONSTRAINT donation_campaigns_tenant_id_id_uq UNIQUE (tenant_id, id);
ALTER TABLE payment_transactions ADD CONSTRAINT payment_user_tenant_fk FOREIGN KEY (tenant_id, user_id) REFERENCES users(tenant_id, id);
ALTER TABLE payment_transactions ADD CONSTRAINT payment_campaign_tenant_fk FOREIGN KEY (tenant_id, campaign_id) REFERENCES donation_campaigns(tenant_id, id);
ALTER TABLE audit_logs ADD CONSTRAINT audit_actor_tenant_fk FOREIGN KEY (tenant_id, actor_id) REFERENCES users(tenant_id, id);
