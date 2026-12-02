-- Full FF schema as live on 3 Dec 2026 (rebuilt from the hosted project; the base ff_events migration was never in the repo).
-- Applied to the NUC database (~/projects/ff-supabase). Use this, not the migrations, to build a fresh FF database.
BEGIN;
CREATE TABLE ff_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL, slug text NOT NULL UNIQUE, event_date date NOT NULL,
  time_start text, time_end text, venue text NOT NULL, description text, image_url text,
  chips text[] DEFAULT '{}'::text[],
  status text NOT NULL DEFAULT 'draft' CHECK (status = ANY (ARRAY['draft','published','past'])),
  detail_url text, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now(),
  is_ticketed boolean NOT NULL DEFAULT false, capacity integer, price_cents integer,
  tickets_sold integer NOT NULL DEFAULT 0, ticket_sale_opens timestamptz,
  stripe_product_id text, stripe_price_id text,
  sponsor_logos text[] NOT NULL DEFAULT '{}'::text[]
);
CREATE TABLE ff_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES ff_events(id),
  external_payment_id text UNIQUE, payment_reference text NOT NULL UNIQUE,
  payment_method text NOT NULL DEFAULT 'bank_transfer' CHECK (payment_method = ANY (ARRAY['bank_transfer','stripe'])),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status = ANY (ARRAY['pending','paid','cancelled','refunded'])),
  buyer_name text NOT NULL, buyer_email text NOT NULL, quantity integer NOT NULL DEFAULT 1,
  ticket_type text NOT NULL DEFAULT 'general', amount_paid_cents integer NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE ff_admins (email text PRIMARY KEY, created_at timestamptz DEFAULT now());
ALTER TABLE ff_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ff_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ff_admins ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.is_ff_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $function$
  SELECT EXISTS (SELECT 1 FROM ff_admins WHERE email = lower(coalesce(auth.jwt() ->> 'email', '')));
$function$;
REVOKE EXECUTE ON FUNCTION is_ff_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION is_ff_admin() TO authenticated, anon, service_role;
CREATE POLICY admin_full_access ON ff_events FOR ALL USING (is_ff_admin()) WITH CHECK (is_ff_admin());
CREATE POLICY public_read_events ON ff_events FOR SELECT USING (status = ANY (ARRAY['published','past']));
CREATE POLICY admin_read_tickets ON ff_tickets FOR SELECT USING (is_ff_admin());
CREATE OR REPLACE FUNCTION record_ticket(
  p_event_id          uuid,
  p_session_id        text,
  p_buyer_name        text,
  p_buyer_email       text,
  p_quantity          integer,
  p_amount_paid_cents integer
) RETURNS void AS $$
DECLARE
  v_capacity integer;
  v_sold     integer;
  v_inserted integer;
BEGIN
  IF auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'insufficient_privilege';
  END IF;

  IF p_quantity IS NULL OR p_quantity < 1 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

  SELECT capacity INTO v_capacity FROM ff_events WHERE id = p_event_id FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  IF EXISTS (SELECT 1 FROM ff_tickets WHERE external_payment_id = p_session_id) THEN
    RETURN;
  END IF;

  SELECT COALESCE(SUM(quantity), 0) INTO v_sold FROM ff_tickets WHERE event_id = p_event_id;

  IF v_capacity IS NOT NULL AND (v_sold + p_quantity) > v_capacity THEN
    RAISE EXCEPTION 'sold_out';
  END IF;

  INSERT INTO ff_tickets (
    event_id, external_payment_id, payment_reference, payment_method, payment_status,
    buyer_name, buyer_email, quantity, amount_paid_cents
  ) VALUES (
    p_event_id, p_session_id, p_session_id, 'stripe', 'paid',
    p_buyer_name, p_buyer_email, p_quantity, p_amount_paid_cents
  ) ON CONFLICT (external_payment_id) DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  IF v_inserted > 0 THEN
    UPDATE ff_events
      SET tickets_sold = tickets_sold + p_quantity,
          updated_at   = now()
      WHERE id = p_event_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
CREATE OR REPLACE FUNCTION reserve_bank_transfer_ticket(
  p_event_id          uuid,
  p_buyer_name        text,
  p_buyer_email       text,
  p_quantity          integer,
  p_amount_due_cents  integer,
  p_reference         text
) RETURNS uuid AS $$
DECLARE
  v_capacity integer;
  v_sold     integer;
  v_ticket_id uuid;
BEGIN
  IF auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'insufficient_privilege';
  END IF;

  IF p_quantity IS NULL OR p_quantity < 1 THEN
    RAISE EXCEPTION 'invalid_quantity';
  END IF;

  IF p_reference IS NULL OR length(trim(p_reference)) < 4 THEN
    RAISE EXCEPTION 'invalid_reference';
  END IF;

  SELECT capacity INTO v_capacity FROM ff_events WHERE id = p_event_id FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  SELECT COALESCE(SUM(quantity), 0) INTO v_sold
    FROM ff_tickets
    WHERE event_id = p_event_id
      AND payment_status <> 'cancelled';

  IF v_capacity IS NOT NULL AND (v_sold + p_quantity) > v_capacity THEN
    RAISE EXCEPTION 'sold_out';
  END IF;

  INSERT INTO ff_tickets (
    event_id, payment_reference, payment_method, payment_status,
    buyer_name, buyer_email, quantity, amount_paid_cents
  ) VALUES (
    p_event_id, p_reference, 'bank_transfer', 'pending',
    p_buyer_name, p_buyer_email, p_quantity, p_amount_due_cents
  )
  RETURNING id INTO v_ticket_id;

  UPDATE ff_events
    SET tickets_sold = tickets_sold + p_quantity,
        updated_at   = now()
    WHERE id = p_event_id;

  RETURN v_ticket_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
CREATE OR REPLACE FUNCTION set_ticket_payment_status(
  p_ticket_id uuid,
  p_status    text
) RETURNS void AS $$
DECLARE
  v_old_status text;
  v_event_id   uuid;
  v_quantity   integer;
BEGIN
  IF auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'insufficient_privilege';
  END IF;

  IF p_status NOT IN ('pending', 'paid', 'cancelled', 'refunded') THEN
    RAISE EXCEPTION 'invalid_status';
  END IF;

  SELECT payment_status, event_id, quantity
    INTO v_old_status, v_event_id, v_quantity
    FROM ff_tickets WHERE id = p_ticket_id
    FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ticket_not_found';
  END IF;

  IF v_old_status = p_status THEN
    RETURN;
  END IF;

  -- Lock the event row so counter math can't race with reservations.
  PERFORM 1 FROM ff_events WHERE id = v_event_id FOR UPDATE;

  UPDATE ff_tickets SET payment_status = p_status WHERE id = p_ticket_id;

  -- Only 'cancelled' releases capacity (matching reserve_bank_transfer_ticket's
  -- capacity check, which excludes cancelled tickets only).
  IF p_status = 'cancelled' AND v_old_status <> 'cancelled' THEN
    UPDATE ff_events
      SET tickets_sold = greatest(0, tickets_sold - v_quantity),
          updated_at   = now()
      WHERE id = v_event_id;
  ELSIF v_old_status = 'cancelled' AND p_status <> 'cancelled' THEN
    UPDATE ff_events
      SET tickets_sold = tickets_sold + v_quantity,
          updated_at   = now()
      WHERE id = v_event_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
REVOKE EXECUTE ON FUNCTION record_ticket(uuid, text, text, text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION record_ticket(uuid, text, text, text, integer, integer)
  TO service_role;

REVOKE EXECUTE ON FUNCTION reserve_bank_transfer_ticket(uuid, text, text, integer, integer, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION reserve_bank_transfer_ticket(uuid, text, text, integer, integer, text)
  TO service_role;
REVOKE EXECUTE ON FUNCTION set_ticket_payment_status(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION set_ticket_payment_status(uuid, text)
  TO service_role;
COMMIT;
