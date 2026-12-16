-- ============================================================
--  Données du SITE gérées depuis le dashboard (conversation site + bot)
--  Déjà appliqué sur Supabase (migration « site_codes »).
--  On peut le relancer sans risque : rien n'est effacé.
-- ============================================================

-- Codes du jeu affichés sur l'accueil. Lecture publique (clé publique du site),
-- modification réservée aux admins du bot (dashboard).
create table if not exists site_codes (
  code           text primary key,
  recompenses    text not null default '',
  recompenses_en text not null default '',
  club           boolean not null default false,   -- demande d'être membre du Bee Swarm Simulator Club
  origine        text,
  ajoute         date,
  actif          boolean not null default true,    -- false = affiché dans « Codes expirés »
  maj            timestamptz not null default now()
);
alter table site_codes enable row level security;
drop policy if exists "codes visibles" on site_codes;
create policy "codes visibles" on site_codes for select to anon, authenticated using (true);
drop policy if exists "admins du bot" on site_codes;
create policy "admins du bot" on site_codes for all to authenticated using (est_admin_bot()) with check (est_admin_bot());
