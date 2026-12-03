-- Mulo database schema (Supabase / Postgres)
-- Run once in the Supabase SQL Editor on a new project.

-- Profiles: one row per user, shown on Community posts
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now()
);

-- Playlists: each belongs to one user
create table public.playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  description text,
  visibility text not null default 'me' check (visibility in ('me', 'friends', 'everyone')),
  friends_can_add boolean not null default true,
  created_at timestamptz not null default now()
);

-- Songs in a playlist. The song details are copied in so we don't call YouTube again to show a playlist.
create table public.playlist_songs (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists (id) on delete cascade,
  video_id text not null,
  title text not null,
  channel text not null,
  thumbnail_url text not null,
  position integer not null default 0,
  added_at timestamptz not null default now(),
  unique (playlist_id, video_id)
);

-- Community: songs users share with a short message
create table public.shared_songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  video_id text not null,
  title text not null,
  channel text not null,
  thumbnail_url text not null,
  message text,
  created_at timestamptz not null default now()
);

-- Likes on shared songs: one row per user per post
create table public.shared_song_likes (
  shared_song_id uuid not null references public.shared_songs (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (shared_song_id, user_id)
);

-- Liked songs: each user's own list of hearted songs
create table public.liked_songs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  video_id text not null,
  title text not null,
  channel text not null,
  thumbnail_url text not null,
  liked_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

-- Create a profile automatically when someone signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security: who can see and change what
alter table public.profiles enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_songs enable row level security;
alter table public.shared_songs enable row level security;
alter table public.shared_song_likes enable row level security;
alter table public.liked_songs enable row level security;

-- Profiles: signed-in users can read all, edit only their own
create policy "Read profiles" on public.profiles
  for select to authenticated using (true);
create policy "Update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Playlists: users manage their own
create policy "Manage own playlists" on public.playlists
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Playlists set to "Everyone" can be read (not changed) by any signed-in user
create policy "Read everyone playlists" on public.playlists
  for select to authenticated
  using (visibility = 'everyone');

-- Playlist songs: allowed only if the playlist is yours
create policy "Manage songs in own playlists" on public.playlist_songs
  for all to authenticated
  using (exists (
    select 1 from public.playlists
    where playlists.id = playlist_songs.playlist_id
      and playlists.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.playlists
    where playlists.id = playlist_songs.playlist_id
      and playlists.user_id = (select auth.uid())
  ));

-- Songs in an "Everyone" playlist can be read by any signed-in user
create policy "Read songs in everyone playlists" on public.playlist_songs
  for select to authenticated
  using (exists (
    select 1 from public.playlists
    where playlists.id = playlist_songs.playlist_id
      and playlists.visibility = 'everyone'
  ));

-- Shared songs: everyone signed in can read, you can only post and delete your own
create policy "Read shared songs" on public.shared_songs
  for select to authenticated using (true);
create policy "Share as yourself" on public.shared_songs
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Delete own shared songs" on public.shared_songs
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Likes: everyone signed in can read, you can only like and unlike as yourself
create policy "Read likes" on public.shared_song_likes
  for select to authenticated using (true);
create policy "Like as yourself" on public.shared_song_likes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Remove own like" on public.shared_song_likes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Liked songs: each user only sees and manages their own
create policy "Manage own liked songs" on public.liked_songs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);