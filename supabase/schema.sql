create table if not exists runners (
  id integer primary key,
  invoice text,
  uuid text,
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz,
  registered_by text,
  "user" text,
  category text,
  price_applied text,
  addon_quantity text,
  first_name text,
  last_name text,
  gender text,
  email text,
  dob timestamptz,
  address text,
  zip_code text,
  city text,
  country text,
  phone_number text,
  organization text,
  blood_group text,
  emergency_name text,
  emergency_contact text,
  relation text,
  user_indexes text,
  user_note text,
  size_preference text,
  bib text,
  base_ticket_amount numeric,
  total_addons_amount numeric,
  bill_amount numeric,
  is_cancelled boolean,
  cancel_remarks text,
  is_refunded boolean,
  addons text,
  addon_hostel text,
  addon_tshirt text
);

create extension if not exists pg_trgm;

create index if not exists runners_first_name_idx on runners using gin (first_name gin_trgm_ops);
create index if not exists runners_last_name_idx on runners using gin (last_name gin_trgm_ops);
create index if not exists runners_bib_idx on runners using gin (bib gin_trgm_ops);
