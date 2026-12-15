# Sign-in and sign-up

Files: `frontend/src/pages/LoginPage.tsx`, `SignupPage.tsx`, `frontend/src/components/auth/` (`AuthShell`, `AuthField`, `AuthVisualPanel`), strings in the `auth` namespace of `en.json` and `ar.json`. Both pages are `noindex`. Auth behaviour lives in `src/contexts/AuthContext.tsx` and was not changed.

## Flows

**Sign in** (`/login`): email + password, then `signInWithEmail` (POST `/auth/login/`). On success the button shows a check and the page goes to `/dashboard` after 800 ms. On failure the server message appears in a `role="alert"` box above the form.

**Sign up** (`/signup`): two steps. Step 1 collects full name, email, password and agreement to the terms. Step 2 (a role picker, optional) calls `signUpWithEmail` (POST `/auth/register/`), then `updateRole` if a role was picked, then goes to `/dashboard` after 1200 ms. Server errors (for example "An account with this email already exists.") show in a `role="alert"` box on step 2; "Back" returns to step 1.

**Forgot password**: there is no reset UI in the frontend and no route for it. The API helpers `authApi.resetPasswordRequest` and `resetPasswordConfirm` and the backend endpoints exist (`/auth/password/reset/`, `/auth/password/reset/confirm/`). The old "Forgot password?" link pointed to `#`, so it was removed instead of leaving a dead link. A reset page needs a route in `App.tsx`, which this work did not own.

**Google**: the button only renders when `flags.googleAuth` is true (`VITE_FEATURE_GOOGLE_AUTH=true`).

## Fields and validation

| Field | Page | Type, autocomplete | Client rule | Source |
| --- | --- | --- | --- | --- |
| Email | both | `email`, `email`, `dir=ltr` | required; sign-up also checks `x@y.z` shape | backend `EmailField` / `validate_email` (lowercase, unique) |
| Password | login | `password`, `current-password`, `dir=ltr` | required | `TokenObtainPairSerializer` |
| Password | sign-up | `password`, `new-password`, `dir=ltr` | required, at least 6 characters | `RegisterSerializer.password` `min_length=6` |
| Full name | sign-up | `text`, `name` | required in the UI | backend allows empty (`required=False`); kept required to match the previous behaviour |
| Terms | sign-up | checkbox | must be ticked | UI only |

The hint under the sign-up password says "Use at least 6 characters", because that is the only rule `RegisterSerializer` enforces. `AUTH_PASSWORD_VALIDATORS` (similarity, common, numeric, length 8 by default) are applied by `ChangePasswordSerializer` but not by registration, so they are not shown. The coloured strength bar is advisory only and never blocks submit.

Forms use `noValidate`, so our own messages show instead of browser bubbles.

## Accessibility

- Every input has a visible `<label htmlFor>`; no placeholder-only fields.
- Invalid fields get `aria-invalid="true"` and `aria-describedby` pointing at a `role="alert"` message (hint ids are included in `aria-describedby`).
- On a failed submit, focus moves to the first invalid field. On step 2 of sign-up, focus moves to the step heading.
- Server errors are in a `role="alert"` region, not a toast.
- Submit buttons are `disabled` and `aria-busy` while sending, and their text changes ("Signing in…", "Creating account…").
- The password toggle is a button with a changing accessible name (Show / Hide password), 36x36 px. The checkbox is 24x24 px. In-text links are underlined.
- One `h1` per page and per step. The role cards are `aria-pressed` buttons in a labelled group.
- The visual panel is decorative (`hero-aurora` glow, `ShvMark`, the site tagline). It has no figures, logos or testimonials. It is hidden below `lg`.
- Right-to-left: logical classes only; email and password stay left-to-right.

## Tests

`LoginPage.test.tsx`, `SignupPage.test.tsx` (labels, empty submit focus, server alert, busy state, toggle, Arabic) and the login/signup cases in `src/i18n/arabicCoverage.test.tsx`.
