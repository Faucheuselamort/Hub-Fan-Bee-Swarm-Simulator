-- ============================================================
--  Accès au logiciel « Hive & Tools RDP »
--  À coller UNE fois dans Supabase : SQL Editor ▸ New query ▸ Run.
--  On peut le relancer sans risque : rien n'est effacé.
--  Nécessite d'avoir exécuté bot-discord/supabase-bot.sql avant
--  (il crée bot_admins et est_admin_bot()).
--
--  Qui a accès ?
--    • le propriétaire (comptes de bot_admins) : toujours ;
--    • les amis inscrits dans acces_rdp : ajoutés depuis le dashboard.
--  L'onglet du compte, la liste des versions et le téléchargement sont
--  tous protégés par la base : cacher le bouton ne suffirait pas.
-- ============================================================

-- Amis autorisés (un compte du site par ligne)
create table if not exists acces_rdp (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nom     text,
  ajoute  timestamptz not null default now()
);
alter table acces_rdp enable row level security;

drop policy if exists "voir son propre acces" on acces_rdp;
create policy "voir son propre acces" on acces_rdp
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "le proprietaire gere les acces" on acces_rdp;
create policy "le proprietaire gere les acces" on acces_rdp
  for all to authenticated using (est_admin_bot()) with check (est_admin_bot());

-- « Ai-je le droit au logiciel ? »
create or replace function a_acces_rdp() returns boolean
language sql stable security definer set search_path = public as $$
  select est_admin_bot()
      or exists (select 1 from acces_rdp where user_id = auth.uid())
$$;
revoke execute on function a_acces_rdp() from public, anon;
grant execute on function a_acces_rdp() to authenticated;

-- Liste des comptes du site, pour choisir un ami dans le dashboard.
-- Réservée au propriétaire ; ne renvoie ni e-mail ni mot de passe.
create or replace function comptes_du_site()
returns table (id uuid, pseudo text, fournisseur text, cree timestamptz)
language sql stable security definer set search_path = public as $$
  select u.id,
         coalesce(u.raw_user_meta_data->>'pseudo', u.raw_user_meta_data->>'full_name',
                  u.raw_user_meta_data->>'name', split_part(u.email, '@', 1), 'Membre'),
         coalesce(u.raw_app_meta_data->>'provider', 'email'),
         u.created_at
  from auth.users u
  where est_admin_bot()
  order by u.created_at desc
$$;
revoke execute on function comptes_du_site() from public, anon;
grant execute on function comptes_du_site() to authenticated;

-- Espace de stockage PRIVÉ (50 Mo max par fichier).
-- PLUS UTILISÉ depuis le 16/12/2026 : les fichiers sont dans des dépôts GitHub
-- privés, servis par la fonction supabase/functions/telecharger-logiciel.
-- Gardé vide pour l'instant ; on peut le supprimer.
insert into storage.buckets (id, name, public, file_size_limit)
values ('logiciel-rdp', 'logiciel-rdp', false, 52428800)
on conflict (id) do update set public = false;

drop policy if exists "rdp : lire si autorise" on storage.objects;
create policy "rdp : lire si autorise" on storage.objects
  for select to authenticated
  using (bucket_id = 'logiciel-rdp' and a_acces_rdp());

drop policy if exists "rdp : le proprietaire publie" on storage.objects;
create policy "rdp : le proprietaire publie" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'logiciel-rdp' and est_admin_bot());

drop policy if exists "rdp : le proprietaire remplace" on storage.objects;
create policy "rdp : le proprietaire remplace" on storage.objects
  for update to authenticated
  using (bucket_id = 'logiciel-rdp' and est_admin_bot())
  with check (bucket_id = 'logiciel-rdp' and est_admin_bot());

drop policy if exists "rdp : le proprietaire supprime" on storage.objects;
create policy "rdp : le proprietaire supprime" on storage.objects
  for delete to authenticated
  using (bucket_id = 'logiciel-rdp' and est_admin_bot());
