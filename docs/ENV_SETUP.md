# Environment Variables Configuration

Copy this content to `.env.local` in the project root:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# VAPID Keys for Push Notifications
# Generate with: npx web-push generate-vapid-keys
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_SUBJECT=mailto:your-email@example.com
```

## Setup Instructions

1. Create a Supabase project at https://supabase.com
2. Copy your project URL and anon key from Project Settings > API
3. Run `schema.sql` in the Supabase SQL Editor
4. Generate VAPID keys: `npx web-push generate-vapid-keys`
5. Create `.env.local` with the values above
