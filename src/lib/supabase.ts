import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://zrupkpptvbkqtdnjclzd.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpydXBrcHB0dmJrcXRkbmpjbHpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY5ODU3MDgsImV4cCI6MjEwMjU2MTcwOH0.ktdN2a8whc2F9DCbk7tuXXi-9oi24BxLqzDms56OeKY'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
