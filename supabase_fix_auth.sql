-- Remove old trigger and function
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user cascade;

-- Create new safe function
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role, created_at)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'role',
    now()
  )
  on conflict (id) do update
  set 
    full_name = excluded.full_name,
    role = excluded.role;

  return new;
end;
$$ language plpgsql security definer;

-- Create trigger
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
