# Auth Flows

How the auth screens connect, step by step: sign in, staying signed in, sign out, sign up, password reset, two-factor, invites and route guards.

> The frontend never decides access on its own. It hides what the user can't use and handles 401 / 403, but the server checks every request.

## Session model

| Item | Where | Why |
| --- | --- | --- |
| Access token (short, ~15 min) | Memory only (JS variable) | XSS can't read it from storage; lost on reload, then refreshed |
| Refresh token (long, rotating) | HttpOnly, Secure, SameSite cookie | JavaScript can't read it at all |
| User + permissions | Auth context / query cache | Drive UI (menus, buttons, guards) |
| `returnTo` | URL query param | Come back to the same page after sign-in |

## App start

```text
App loads
├── POST /auth/refresh (cookie sent automatically)
│   ├── 200 → access token in memory → GET /me → user + permissions → render app
│   └── 401 → no session → public / login pages
└── Full-page loader until this finishes (no flash of the login page)
```

## Sign in

```text
Login page
├── Submit email + password
│   ├── 200 → token in memory, user loaded → redirect to returnTo (validated) or home
│   ├── 200 + "2FA required" → Two-factor page (temporary token)
│   ├── 401 → "Email or password is incorrect" (never say which)
│   ├── 403 not verified → "Verify your email" + resend link
│   ├── 423 locked → Account locked page (when it unlocks)
│   └── 429 → "Too many attempts, try again in N seconds"
└── Social / SSO → provider → callback page → same as 200
```

## Staying signed in

- Every API request sends the access token
- 401 on a request
  - One refresh call shared by all failing requests
  - Success: retry each request once
  - Failure: clear session + query cache, one "Session expired" message, go to login with `returnTo`
- Refresh token rotation: each refresh returns a new cookie; a reused old token signs out everywhere
- Multiple tabs: sign-out in one tab signs out the others (BroadcastChannel / storage event)
- Optional: refresh shortly before expiry; idle timeout warning, then sign out

## Sign out

- Call `POST /auth/logout` (server revokes the refresh token, clears the cookie)
- Clear memory token, user, query cache, sensitive local data
- Go to login with "You have been signed out"
- "Sign out of all devices" in the security settings revokes every session

## Sign up & verify email

```text
Register → POST /auth/register
├── 201 → "Check your email" page (resend with countdown, change email)
└── 409 email taken → field error (or generic message to avoid account discovery)

Email link → Verify page → POST /auth/verify
├── 200 → "Email verified" → sign in (or signed in automatically)
├── 410 expired → "Link expired" + resend
└── 400 invalid / used → explain + link to login
```

## Forgot & reset password

```text
Forgot password → POST /auth/forgot
└── Always: "If an account exists, we sent a link" (no account discovery)

Email link → Reset page (token in URL)
├── New password + confirm, rules shown live
├── 200 → "Password changed" → sign in (other sessions signed out)
└── 410 expired / 400 invalid → "Request a new link"
```

## Two-factor authentication

- Sign-in step
  - Code input (6 digits, paste, auto-submit), "Use a recovery code", trust this device (optional)
  - Wrong code: message + attempts left; too many: locked for a while
- Setup (security settings)
  - Show QR + manual key → verify a code → show recovery codes once (copy / download)
  - Disable requires the password or a code
- Passkeys (WebAuthn) as an alternative or second factor

## Invites

```text
Admin invites email → email with link
Accept invite page → GET /invites/:token
├── valid → shows organization + inviter → set name + password → signed in
├── expired → "Ask for a new invite"
└── already used → "Sign in instead"
```

## Route guards

| Guard | Rule | Otherwise |
| --- | --- | --- |
| `RequireAuth` | Signed in | Login with `returnTo` = current path |
| `RequireGuest` | Not signed in (login, register) | Home |
| `RequirePermission` | Has permission (`users.read`) | 403 page |
| Feature flag | Flag on | 404 (hidden) or "Coming soon" |

- Guards wait for the app-start session check (no flicker)
- `returnTo` must be a same-origin relative path (`/settings`), never a full URL

## Permissions in the UI

- `usePermissions()` / `can('users.update')`
- `<PermissionGate permission="…">` hides or disables
- Menus filtered by permission; direct URLs still hit the 403 guard
- Disabled buttons explain why (tooltip) when hiding would confuse

## Related

- [Pages](/roadmap/pages) – every auth screen and what it needs
- [API integration](/roadmap/api-integration) – the refresh logic in the API client
- [Security checklist](/roadmap/security-checklist) – token and cookie rules
- [Auth & security](/roadmap/auth-security) – phase 9
