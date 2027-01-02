-- Publish founder-approved monthly UnionLinkWare packages.
-- Prices are USD; annual billing is eligible for two months free (10x monthly).
insert into public.subscription_plans
  (code, name, description, billing_interval, price, included_seats, features, active, tagline, display_order, is_public)
values
  ('startup', 'Startup', 'A focused starting package for small organizations.', 'monthly', 99, 10,
   '{"annual_discount_months":2,"additional_seat_monthly_rate":null,"currency":"USD"}'::jsonb,
   true, 'For teams getting started', 1, true),
  ('team', 'Team', 'Connected workflows and organization tools for growing teams.', 'monthly', 199, 20,
   '{"annual_discount_months":2,"additional_seat_monthly_rate":12,"currency":"USD"}'::jsonb,
   true, 'For growing teams', 2, true),
  ('business', 'Business', 'Expanded employee capacity and platform workflows for established organizations.', 'monthly', 499, 50,
   '{"annual_discount_months":2,"additional_seat_monthly_rate":10,"currency":"USD"}'::jsonb,
   true, 'For established organizations', 3, true),
  ('company', 'Company', 'Broader organization-wide capacity for larger operations.', 'monthly', 899, 100,
   '{"annual_discount_months":2,"additional_seat_monthly_rate":9,"currency":"USD"}'::jsonb,
   true, 'For larger organizations', 4, true),
  ('enterprise', 'Enterprise', 'High-capacity package for enterprise-scale organizations.', 'monthly', 1599, 200,
   '{"annual_discount_months":2,"additional_seat_monthly_rate":8,"currency":"USD"}'::jsonb,
   true, 'For enterprise organizations', 5, true)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  billing_interval = excluded.billing_interval,
  price = excluded.price,
  included_seats = excluded.included_seats,
  features = excluded.features,
  active = excluded.active,
  tagline = excluded.tagline,
  display_order = excluded.display_order,
  is_public = excluded.is_public,
  updated_at = now();
