import { createClient } from '@supabase/supabase-js';

// These are your local Supabase keys. 
// Do not use these in production without environment variables.
const supabaseUrl = 'http://127.0.0.1:54321';
const supabaseKey = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH';

export const supabase = createClient(supabaseUrl, supabaseKey);
