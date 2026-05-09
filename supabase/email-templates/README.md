# Supabase Auth Email Templates

The HTML files in this directory are starter templates for the four
auth-flow emails Supabase sends on your behalf. **They aren't loaded by
code** — Supabase's auth service renders them. To use them:

1. Open your Supabase project → **Authentication** → **Email Templates**.
2. For each tab below, paste the matching file's contents into the **HTML**
   field (the Subject lines are below — Supabase wants those plain text).
3. Save. Supabase will use your version on the next email it sends.

| Tab in Supabase      | File                  | Suggested Subject      |
| -------------------- | --------------------- | ---------------------- |
| Confirm signup       | `confirm-signup.html` | Confirm your email     |
| Magic Link           | `magic-link.html`     | Your sign-in link      |
| Reset Password       | `password-reset.html` | Reset your password    |
| Change Email Address | `email-change.html`   | Confirm your new email |

## Template variables

Supabase exposes these inside the templates (Go template syntax):

- `{{ .ConfirmationURL }}` — the click target for the user
- `{{ .Token }}` — the OTP if you prefer code-based auth
- `{{ .TokenHash }}` — used in some flows
- `{{ .SiteURL }}` — the site URL configured under Authentication → URL
  Configuration
- `{{ .Email }}` — the recipient
- `{{ .Data.* }}` — anything passed in `signUp({ options: { data } })`. We
  use `pending_org_name` here.

## Branding

The templates inline the same shell `wrapEmailHtml()` produces for outbound
campaigns: a purple accent bar, card body, soft footer. Drop in your own
hex code on the accent — search-and-replace `#7c3aed` per file. If you have
a logo URL, swap the workspace name in the header for an `<img>`.

## Why these aren't read from code

Supabase's auth service runs outside your application; it can't reach into
this repo to load templates. The dashboard is the source of truth. If you
update these files, you must re-paste them.
