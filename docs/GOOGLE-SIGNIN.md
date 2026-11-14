# Turning on "Continue with Google" (about 10 minutes, free)

Skala's save card already has the button; it appears by itself for everyone the moment Google sign-in is switched on
at the server (the game asks the server's sign-in settings). Nothing to deploy after these steps.

## 1. Google Cloud (your Google account)
1. Open https://console.cloud.google.com/ and make a project named **Skala** (top bar, project picker, New project).
2. **APIs & Services > OAuth consent screen** (Google Auth Platform > Branding):
   - App name **Skala**; user support email: yours; developer contact: yours.
   - Audience: **External**. Add the authorised domain **supabase.co** and **vercel.app** if asked.
   - Data access (scopes): only `openid`, `email`, `profile` (these need no verification).
   - Publish the app (**In production**), so anyone can sign in, not only test users.
3. **APIs & Services > Credentials > Create credentials > OAuth client ID**:
   - Application type **Web application**, name **Skala**.
   - Authorised JavaScript origins: `https://playskala.vercel.app`
   - Authorised redirect URIs: `https://gxrjiiuytmzkxijynrsi.supabase.co/auth/v1/callback`
   - Create, then copy the **Client ID** and the **Client secret**.

## 2. Supabase (the game's server)
1. Open https://supabase.com/dashboard/project/gxrjiiuytmzkxijynrsi/auth/providers
2. **Google**: switch it on, paste the Client ID and the Client secret, Save.
3. Authentication > URL Configuration: Site URL `https://playskala.vercel.app` and Redirect URLs including
   `https://playskala.vercel.app` (both are there already).

## 3. Check
Open https://playskala.vercel.app, tap **You**: a "Save your progress" card with "Continue with Google". Tap it,
choose your account, and You says "Signed in as ...".

Why it showed an error on 11 Nov 2026: Google was switched on in the game but never set up at Google and Supabase,
so Google had no app to sign you in to. These steps are that missing set-up.

In the iPhone and Android apps the button stays hidden (an app needs its own Google set-up and, on iPhone, Sign in with
Apple beside it), so there the card stays hidden until that is set up too.
