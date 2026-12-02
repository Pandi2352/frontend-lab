# Social Profile Input – Checklist

Code: `src/components/form/social-profile-input/`

## Features
- Supported: X, Medium, dev.to, Stack Overflow, Kaggle, Behance, Dribbble, YouTube, GitLab, Hashnode, LeetCode
- Adds https:// and removes the trailing slash on blur
- Valid / warning (http) / invalid icon in the field, message below
- Preview card with Open and Copy (nothing is fetched from the site)
- Clear (X), ref, React Hook Form `Controller`; same rules via `checkUrl()`
