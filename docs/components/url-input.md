# URL Input – Checklist

Code: `src/components/form/url-input/`

## Features
- Generic link field
- Rules: `allowedDomains`, `pathPattern`, `requireHttps`
- Adds https:// and removes the trailing slash on blur
- Valid / warning (http) / invalid icon in the field, message below
- Preview card with Open and Copy (nothing is fetched from the site)
- Clear (X), ref, React Hook Form `Controller`; same rules via `checkUrl()`
