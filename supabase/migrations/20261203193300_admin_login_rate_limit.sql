create table if not exists public.admin_login_rate_limits (
  fingerprint text primary key
    check (fingerprint ~ '^[0-9a-f]{64}$'),
  attempts smallint not null default 0
    check (attempts between 0 and 4),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists admin_login_rate_limits_updated_at_idx
  on public.admin_login_rate_limits (updated_at);

alter table public.admin_login_rate_limits enable row level security;
revoke all on table public.admin_login_rate_limits from public, anon, authenticated;
grant all on table public.admin_login_rate_limits to service_role;

create or replace function public.claim_admin_login_attempt(p_fingerprint text)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_attempts smallint;
  v_locked_until timestamptz;
  v_now timestamptz := clock_timestamp();
begin
  if p_fingerprint is null or p_fingerprint !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid login rate-limit fingerprint';
  end if;

  delete from public.admin_login_rate_limits
  where updated_at < v_now - interval '24 hours';

  insert into public.admin_login_rate_limits (fingerprint)
  values (p_fingerprint)
  on conflict (fingerprint) do nothing;

  select limits.attempts, limits.locked_until
    into v_attempts, v_locked_until
    from public.admin_login_rate_limits as limits
    where limits.fingerprint = p_fingerprint
    for update;

  if v_locked_until is not null and v_locked_until > v_now then
    return query
      select
        false,
        greatest(
          1,
          ceil(extract(epoch from (v_locked_until - v_now)))::integer
        );
    return;
  end if;

  if v_locked_until is not null then
    v_attempts := 0;
  end if;

  if v_attempts >= 4 then
    v_locked_until := v_now + interval '5 minutes';
    update public.admin_login_rate_limits as limits
      set attempts = 4,
          locked_until = v_locked_until,
          updated_at = v_now
      where limits.fingerprint = p_fingerprint;
    return query select false, 300;
    return;
  end if;

  v_attempts := v_attempts + 1;
  update public.admin_login_rate_limits as limits
    set attempts = v_attempts,
        locked_until = null,
        updated_at = v_now
    where limits.fingerprint = p_fingerprint;

  return query select true, 0;
end;
$function$;

create or replace function public.record_admin_login_failure(p_fingerprint text)
returns table (locked boolean, retry_after_seconds integer)
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_attempts smallint;
  v_locked_until timestamptz;
  v_now timestamptz := clock_timestamp();
begin
  if p_fingerprint is null or p_fingerprint !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid login rate-limit fingerprint';
  end if;

  select limits.attempts, limits.locked_until
    into v_attempts, v_locked_until
    from public.admin_login_rate_limits as limits
    where limits.fingerprint = p_fingerprint
    for update;

  if not found then
    return query select false, 0;
    return;
  end if;

  if v_locked_until is not null and v_locked_until > v_now then
    return query
      select
        true,
        greatest(
          1,
          ceil(extract(epoch from (v_locked_until - v_now)))::integer
        );
    return;
  end if;

  if v_attempts >= 4 then
    v_locked_until := v_now + interval '5 minutes';
    update public.admin_login_rate_limits as limits
      set locked_until = v_locked_until,
          updated_at = v_now
      where limits.fingerprint = p_fingerprint;
    return query select true, 300;
    return;
  end if;

  return query select false, 0;
end;
$function$;

create or replace function public.clear_admin_login_attempt(p_fingerprint text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if p_fingerprint is null or p_fingerprint !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid login rate-limit fingerprint';
  end if;

  delete from public.admin_login_rate_limits
  where fingerprint = p_fingerprint;

  return true;
end;
$function$;

revoke all on function public.claim_admin_login_attempt(text)
  from public, anon, authenticated;
revoke all on function public.record_admin_login_failure(text)
  from public, anon, authenticated;
revoke all on function public.clear_admin_login_attempt(text)
  from public, anon, authenticated;
grant execute on function public.claim_admin_login_attempt(text) to service_role;
grant execute on function public.record_admin_login_failure(text) to service_role;
grant execute on function public.clear_admin_login_attempt(text) to service_role;
