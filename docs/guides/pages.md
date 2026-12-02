# Pages

Every page a production app usually needs, grouped by area. Pick what your product needs; the auth, error and account pages are needed by almost every app.

> Every page needs: a document title, one `<h1>`, loading / empty / error states, a mobile layout, keyboard access, and a route guard when it is private.

## Summary

| Area | Pages | Needed in |
| --- | --- | --- |
| Auth | Login, register, verify email, forgot / reset password, 2FA, invite, lockout, sign out | Every app with accounts |
| Errors & status | 404, 403, 401 / session expired, 500, route error, offline, maintenance, rate limited, chunk / update | Every app |
| App shell | Dashboard / home, search results, notifications, help | Every logged-in app |
| Account | Profile, security, sessions & devices, notifications, preferences, data export, delete account | Every app with accounts |
| Settings & admin | General, appearance, users, roles & permissions, audit log, billing, integrations | Admin / SaaS apps |
| Module pages | List, detail, create, edit, import, export, trash / archive | Every business module (ERP, CRM, HRMS) |
| Public | Landing, pricing, about, contact, blog / docs, changelog | Public products |
| Legal | Terms, privacy, cookies, accessibility statement, licenses | Public products, apps with personal data |
| Utility | Onboarding, empty first-run, coming soon / planned, print view, kitchen sink (dev) | As needed |

## Auth pages

- Login
  - Email / username + password, show / hide password, "Remember me"
  - Errors: wrong credentials (never say which one), locked, not verified, rate limited
  - Social login / SSO buttons, passkey sign-in (if supported)
  - Redirect back to `returnTo` after sign-in (validated same-origin path)
- Register / sign up
  - Name, email, password with strength meter and rules, confirm password
  - Terms and privacy consent checkbox (links open in a new tab)
  - "Check your email" step after submit
- Verify email
  - "We sent a link to …", resend with countdown, change email
  - Link landing page: success, expired, already verified, invalid
- Forgot password
  - Email field; always the same success message (don't reveal if the account exists)
- Reset password
  - New password + confirm, rules; token expired / invalid state; sign in after success
- Two-factor authentication
  - OTP code input (6 boxes, paste, auto-submit), "Use a recovery code", resend / timer
  - Setup page: QR code, manual key, verify code, show recovery codes once (download / copy)
- Magic link / passwordless (optional)
  - "Check your email", link landing page, expired link
- Accept invite
  - Shows who invited you and to what; set name + password; expired / used invite
- Account locked / suspended
  - Why, when it unlocks, how to contact support
- Account recovery
  - Lost 2FA device: recovery code or support flow
- Sign out
  - Signs out and lands on login with "You have been signed out"; "Sign out of all devices" in security settings
- Session expired
  - Shown when the refresh fails: sign in again and come back to the same page

## Error & status pages

| Page | When | Must have |
| --- | --- | --- |
| 404 Not found | Unknown URL, deleted record | Clear message, link home, search, report broken link |
| 403 Forbidden | Signed in but no permission | Who to ask for access, link back; no data from the page leaks |
| 401 / Session expired | Not signed in or refresh failed | Sign in again, return to the same page after |
| 500 Something went wrong | Server error on a page load | Retry, go home, request id / reference for support |
| Route error | Render / loader error in a route | "Try again" (re-render), "Go home", error reported |
| Offline | No connection | Banner or page, retry when back online, unsaved work kept |
| Maintenance | Planned downtime (503) | Expected end time, status page link |
| Rate limited (429) | Too many requests | "Try again in N seconds" from `Retry-After` |
| New version / chunk error | Deploy while the app is open | Reload once automatically, or "A new version is available – Reload" |
| Unsupported browser | Very old browser | Which browsers work, link to update |
| Feature disabled / planned | Flag off or not built yet | "Coming soon" with what it will do; 404 if it should not be visible |

- Error pages live outside the normal layout when the layout itself may be broken (root error), inside it otherwise (404 / 403 inside a module)
- Same visual style for all: icon / illustration, code, title, explanation, actions
- Correct HTTP status for server-rendered / hosted pages (real 404 status, not 200)
- Never show stack traces or raw server messages to users

## App shell pages

- Dashboard / home
  - Summary cards, recent activity, quick actions, first-run empty state
- Global search results
  - Grouped by type, keyboard navigation, "no results" with suggestions
- Notifications
  - All / unread, mark as read, mark all, filters, links to the item
- Help / support
  - FAQ, contact form, keyboard shortcuts list, app version

## Account pages

- Profile
  - Avatar upload / crop, name, contact details, bio
- Security
  - Change password, 2FA setup / disable, recovery codes, passkeys
- Sessions & devices
  - Active sessions with device, location, last active; sign out one / all others
- Login activity
  - Recent sign-ins, failed attempts, unusual activity
- Notification preferences
  - Email / push / in-app per event type
- Preferences
  - Language, time zone, date format, theme (light / dark / system), density
- Connected accounts
  - Google / Microsoft / GitHub link and unlink
- Data & privacy
  - Download my data, delete / close account (with confirmation and grace period)

## Settings & admin pages

- General settings
  - Organization name, logo, address, defaults (currency, time zone, fiscal year)
- Appearance
  - Theme preset, mode, radius, density, sidebar style
- Users
  - List with search / filters, invite, detail, edit, deactivate, resend invite
- Roles & permissions
  - Role list, permission matrix, assign roles, groups
- Audit log
  - Who did what and when, filters, export
- Security policies
  - Password policy, session timeout, 2FA requirement, IP allow-list
- Billing (SaaS)
  - Plan, usage, invoices, payment method, upgrade / downgrade, cancel
- Integrations / API
  - API keys (create, show once, revoke), webhooks, connected apps
- System
  - Feature flags, email templates, import / export, backups

## Module page set (per business module)

- List page
  - Data table: search, filters in the URL, sort, pagination, column options, bulk actions, export
  - Empty state (first run) vs no results (filters) vs error
- Detail page
  - Header with status and actions, tabs (overview, activity, files, notes), breadcrumbs
- Create / edit page (or drawer / modal for small forms)
  - Validation, server errors on fields, unsaved-changes warning, autosave drafts for long forms
- Import
  - Upload CSV / Excel, map columns, preview with errors per row, confirm, result summary
- Trash / archive
  - Restore, delete forever, auto-delete notice
- Print / PDF view
  - Clean print styles, page breaks

## Public pages

- Landing / home, features, pricing (plans, FAQ, comparison)
- About, contact (form with spam protection), careers
- Blog / docs / help center, changelog / release notes
- Status page link

## Legal pages

- Terms of service, privacy policy, cookie policy (+ cookie consent banner)
- Accessibility statement
- Open-source licenses / third-party notices
- Data processing / security page (B2B)

## Utility pages

- Onboarding
  - Welcome steps, checklist, skip, progress saved
- First-run empty states
  - Explain the module and the first action ("Create your first invoice")
- Coming soon / planned
  - Generated from the navigation config for modules not built yet
- Kitchen sink (development only)
  - Every UI component in every state, theme, and size

## Related

- [Auth flows](/roadmap/auth-flows) – how the auth pages connect
- [Error handling](/roadmap/error-handling) – what each error page does
- [Responsive design](/roadmap/responsive-design) – phone layouts for every page
