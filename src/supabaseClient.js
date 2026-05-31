import { createClient } from "@supabase/supabase-js"

export const supabase = createClient(
  "https://bhnkxyrstuzntgpweqlz.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJobmt4eXJzdHV6bnRncHdlcWx6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMzkzNTAsImV4cCI6MjA5NTgxNTM1MH0.WhN1pfFYmeNU6mw3k2M6gQOFMPU6vGGbwoIuT2REIL0"
)