-- Per-workspace send window — when the sequencer is allowed to fire.
--
-- Stored as plain integers + an IANA timezone string. Days are a CSV of
-- lowercase three-letter codes (mon,tue,wed,thu,fri,sat,sun) so the cron
-- can do cheap string membership without a custom enum array.
--
-- All four columns nullable: a workspace with all four left null means
-- "no restrictions, fire any time" (the existing default).

alter table public.organizations
  add column if not exists send_window_start_hour smallint
    check (send_window_start_hour is null or (send_window_start_hour between 0 and 23)),
  add column if not exists send_window_end_hour smallint
    check (send_window_end_hour is null or (send_window_end_hour between 0 and 23)),
  add column if not exists send_window_timezone text,
  add column if not exists send_window_days text;
