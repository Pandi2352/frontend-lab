# Credential URL Input – Checklist

Code: `src/components/form/credential-url-input/`

## Features
- Verification link with a shield icon
- Adds https:// and removes the trailing slash on blur
- Valid / warning (http) / invalid icon in the field, message below
- Preview card with Open and Copy (nothing is fetched from the site)
- Clear (X), ref, React Hook Form `Controller`; same rules via `checkUrl()`
