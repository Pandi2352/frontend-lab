# Verification Badge – Checklist

Code: `src/components/ui/verification-badge/`

## 1. Statuses
- Verified (green), Not verified (grey), Verifying… (amber, spinner), Verification failed (red)
- Own text – `label`
- Sizes sm, md
- Icon only (text kept for screen readers) – `iconOnly`

## 2. Verify action
- "Verify" button when not verified – `onVerify`
- Return a Promise: shows "Sending…" with a spinner until it ends
- "Try again" after a failure – `verifyLabel`

## 3. Accessibility
- Badge is a `status`, so changes are announced

## 4. In the form
- Email and phone get "Verify" once they look valid (simulated check)
- Changing the email or phone resets it to Not verified
- Review card shows the tick next to verified email / phone
