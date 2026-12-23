-- Winter KikicacArc : sommet à 48 et boîtes bonus façon Mario Kart.
--
-- Règle : 2 séances dans la semaine (sessions_per_week_per_member) = une boîte bonus,
-- une seule par semaine et par personne, à ouvrir avant dimanche soir. Mêmes chances pour
-- tout le monde, premier compris :
--   téléphérique    3 %  +1 pt pour toi
--   avalanche       4 %  −1 pt au mieux classé des autres
--   boule de neige  6 %  −1 pt à la personne de ton choix
--   igloo          12 %  bloque le prochain coup reçu
--   chocolat chaud 75 %  rien
--
-- Le tirage se fait ici, pas dans l'app : la table n'a aucune policy d'écriture, on ne peut
-- donc ni relancer un tirage, ni s'inventer un bonus.
--
-- Rejouable sans effet de bord.

create table if not exists public.challenge_bonuses (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  -- Lundi de la semaine (Europe/Paris) qui a donné la boîte
  semaine date not null,
  objet text not null check (objet in ('telepherique', 'avalanche', 'boule', 'igloo', 'chocolat')),
  -- Qui voit ses points changer, et de combien (0 si l'igloo a tout pris)
  cible_id uuid references auth.users(id) on delete cascade,
  delta smallint not null default 0 check (delta between -1 and 1),
  bloque boolean not null default false,
  created_at timestamptz not null default now(),
  -- Quand l'effet a eu lieu. Vide : boule pas encore lancée, igloo encore debout.
  joue_at timestamptz,
  unique (challenge_id, user_id, semaine)
);
create index if not exists challenge_bonuses_cible_idx on public.challenge_bonuses (challenge_id, cible_id);

alter table public.challenge_bonuses enable row level security;
revoke all on public.challenge_bonuses from anon, authenticated;
grant select on public.challenge_bonuses to authenticated;

-- Tout le monde lit les coups joués (le classement en dépend). Un igloo debout ou une boule
-- en main restent secrets : seul leur propriétaire les voit.
drop policy if exists challenge_bonuses_select on public.challenge_bonuses;
create policy challenge_bonuses_select on public.challenge_bonuses
  for select to authenticated
  using (joue_at is not null or user_id = (select auth.uid()));

-- Points de chacun : séances (une par jour, Europe/Paris, depuis max(départ, inscription))
-- + bonus. Même calcul que src/lib/course.ts.
create or replace function public.challenge_points(p_challenge uuid)
returns table (user_id uuid, pts integer, dernier timestamptz, joined_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select p.user_id,
         greatest(0, coalesce(s.n, 0) + coalesce(b.n, 0))::integer,
         s.dernier,
         p.joined_at
  from public.challenge_participants p
  join public.challenges c on c.id = p.challenge_id
  left join lateral (
    select count(distinct (w.completed_at at time zone 'Europe/Paris')::date) as n, max(w.completed_at) as dernier
    from public.completed_workouts w
    where w.user_id = p.user_id
      and w.completed_at >= greatest(c.starts_at, p.joined_at)
      and w.completed_at <= least(c.ends_at, now())
  ) s on true
  left join lateral (
    select sum(x.delta) as n
    from public.challenge_bonuses x
    where x.challenge_id = p.challenge_id and x.cible_id = p.user_id and x.joue_at >= p.joined_at
  ) b on true
  where p.challenge_id = p_challenge;
$$;

-- La cible a un igloo : il fond et prend le coup. Renvoie vrai si le coup est bloqué.
create or replace function public.challenge_igloo_prend(p_challenge uuid, p_cible uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  update public.challenge_bonuses
     set joue_at = now()
   where id = (
     select id from public.challenge_bonuses
      where challenge_id = p_challenge and user_id = p_cible and objet = 'igloo' and joue_at is null
      order by created_at limit 1
   );
  return found;
end;
$$;

-- Ouvre la boîte de la semaine. Déjà ouverte : renvoie le même objet.
create or replace function public.ouvrir_boite_bonus(p_challenge uuid)
returns public.challenge_bonuses
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := auth.uid();
  c public.challenges;
  inscrit timestamptz;
  lundi date := date_trunc('week', now() at time zone 'Europe/Paris')::date;
  faites integer;
  tirage double precision;
  b public.challenge_bonuses;
begin
  if moi is null then raise exception 'non connecté'; end if;
  select * into c from public.challenges where id = p_challenge;
  if c.id is null or c.summit_points is null or not c.is_active or now() < c.starts_at or now() > c.ends_at then
    raise exception 'défi fermé';
  end if;
  select p.joined_at into inscrit from public.challenge_participants p
   where p.challenge_id = p_challenge and p.user_id = moi;
  if inscrit is null then raise exception 'pas inscrit'; end if;

  -- Un tirage ou un lancer à la fois par défi (igloo, double toucher)
  perform pg_advisory_xact_lock(hashtextextended(p_challenge::text, 0));

  select * into b from public.challenge_bonuses x
   where x.challenge_id = p_challenge and x.user_id = moi and x.semaine = lundi;
  if b.id is not null then return b; end if;

  select count(distinct (w.completed_at at time zone 'Europe/Paris')::date) into faites
    from public.completed_workouts w
   where w.user_id = moi
     and w.completed_at >= greatest(c.starts_at, inscrit, lundi::timestamp at time zone 'Europe/Paris')
     and w.completed_at <= now();
  if faites < c.sessions_per_week_per_member then raise exception 'boîte fermée'; end if;

  b.id := gen_random_uuid();
  b.challenge_id := p_challenge;
  b.user_id := moi;
  b.semaine := lundi;
  b.delta := 0;
  b.bloque := false;
  b.created_at := now();

  tirage := random();
  b.objet := case
    when tirage < 0.03 then 'telepherique'
    when tirage < 0.07 then 'avalanche'
    when tirage < 0.13 then 'boule'
    when tirage < 0.25 then 'igloo'
    else 'chocolat'
  end;

  if b.objet = 'telepherique' then
    b.cible_id := moi;
    b.delta := 1;
    b.joue_at := now();
  elsif b.objet = 'avalanche' then
    -- Le mieux classé des autres (même ordre que la course : points, puis qui y était avant)
    select t.user_id into b.cible_id from public.challenge_points(p_challenge) t
     where t.user_id <> moi and t.pts > 0
     order by t.pts desc, t.dernier asc nulls last, t.joined_at asc limit 1;
    if b.cible_id is null then
      b.objet := 'chocolat';
    else
      b.bloque := public.challenge_igloo_prend(p_challenge, b.cible_id);
      b.delta := case when b.bloque then 0 else -1 end;
      b.joue_at := now();
    end if;
  end if;

  insert into public.challenge_bonuses values (b.*);
  return b;
end;
$$;

-- Lance ta boule de neige sur quelqu'un (jusqu'à la fin du défi).
create or replace function public.lancer_boule(p_bonus uuid, p_cible uuid)
returns public.challenge_bonuses
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := auth.uid();
  b public.challenge_bonuses;
begin
  select * into b from public.challenge_bonuses x
   where x.id = p_bonus and x.user_id = moi and x.objet = 'boule';
  if b.id is null then raise exception 'pas ta boule'; end if;

  perform pg_advisory_xact_lock(hashtextextended(b.challenge_id::text, 0));
  select * into b from public.challenge_bonuses x where x.id = p_bonus;
  if b.joue_at is not null then return b; end if;

  if not exists (
    select 1 from public.challenges c
     where c.id = b.challenge_id and c.is_active and now() between c.starts_at and c.ends_at
  ) then raise exception 'défi fermé'; end if;
  if p_cible = moi or not exists (
    select 1 from public.challenge_points(b.challenge_id) t where t.user_id = p_cible and t.pts > 0
  ) then raise exception 'cible impossible'; end if;

  b.bloque := public.challenge_igloo_prend(b.challenge_id, p_cible);
  update public.challenge_bonuses x
     set cible_id = p_cible, bloque = b.bloque, delta = case when b.bloque then 0 else -1 end, joue_at = now()
   where x.id = p_bonus
   returning * into b;
  return b;
end;
$$;

revoke all on function public.challenge_points(uuid) from public, anon, authenticated;
revoke all on function public.challenge_igloo_prend(uuid, uuid) from public, anon, authenticated;
revoke all on function public.ouvrir_boite_bonus(uuid) from public, anon;
revoke all on function public.lancer_boule(uuid, uuid) from public, anon;
grant execute on function public.ouvrir_boite_bonus(uuid) to authenticated;
grant execute on function public.lancer_boule(uuid, uuid) to authenticated;

-- Le sommet passe de 24 à 48, un jalon tous les 8 points sur la montagne.
update public.challenges
   set summit_points = 48,
       milestones = '{8,16,24,32,40}',
       description = '1 séance = 1 pt du 16 novembre au 8 février. Sommet à 48 pts. Et 2 séances par semaine ouvrent une boîte bonus.'
 where name = 'Winter KikicacArc';

notify pgrst, 'reload schema';
