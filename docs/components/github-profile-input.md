# GitHub Profile Input – Checklist

Code: `src/components/form/github-profile-input/`

## Features
- Only github.com, must be a profile (github.com/username)
- Adds https:// and removes the trailing slash on blur
- Valid / warning (http) / invalid icon in the field, message below
- Preview card with Open and Copy (nothing is fetched from the site)
- Clear (X), ref, React Hook Form `Controller`; same rules via `checkUrl()`
