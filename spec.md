# Specification

## Summary
**Goal:** Fix the logged-in user's profile not appearing in the app header and ensure profile data is reliably stored and retrieved.

**Planned changes:**
- Display the logged-in user's name/profile visibly in the Header component after login and profile setup
- Update profile state so it reflects immediately in the UI after the ProfileSetupModal is submitted, without requiring a page reload
- Fix the backend profile query so that after a profile is created, subsequent get-profile calls reliably return the stored user data

**User-visible outcome:** After logging in and completing profile setup, the user's name appears in the header right away and persists across page refreshes for the duration of the session.
