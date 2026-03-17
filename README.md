# HENNGE Password Validation Challenge

This repository contains the complete frontend implementation for the HENNGE Password Validation Challenge. The goal of this project was to architect and construct a highly precise, accessible, and production-ready user creation form.

## Project Overview

The project is structured around a central React component that collects a username and password, validates the password against strict client-side rules in real-time, and submits the data to a protected REST API endpoint.

### Core Features
- **Strict Client-Side Validation**: A pure function enforces 6 distinct password rules simultaneously, providing real-time feedback.
- **Robust API Integration**: Handles all possible HTTP response states (200, 401/403, 500 target errors, generic server errors, and network failures) with character-perfect user-facing messages.
- **Accessibility First**: Implements rigorous A11y standards including exact `htmlFor`/`id` pairings, semantic markup, and dynamic `aria-invalid` gating.
- **Zero Dependencies**: The core component relies entirely on React's built-in hooks, avoiding external form or validation libraries.

## System Architecture

### 1. The State Layer
The form acts as a controlled component utilizing fundamental React state:
- `username` / `password`: Controlled input values.
- `apiError`: Tracks API response messages.
- `isSubmitting`: Manages the loading state and prevents duplicate submissions.
- `wasSubmitAttempted`: Gates accessibility error states (`aria-invalid`) on the username field until the user actually attempts to submit.

*Derived State*: `passwordErrors` and the submission guard `isFormInvalid` are calculated on every render based on the current input values, ensuring the UI is always perfectly in sync with the data.

### 2. Password Validation Engine
The validation logic is isolated into a pure, side-effect-free function: `getPasswordErrors(password: string): string[]`. 
It instantly evaluates the input against six criteria:
1. Minimum length (10 characters)
2. Maximum length (24 characters)
3. No spaces permitted
4. Requires at least one number
5. Requires at least one uppercase letter
6. Requires at least one lowercase letter

### 3. API Integration
Submission securely POSTs the username and password to the HENNGE challenge endpoint, utilizing an extracted JWT `Bearer` token for authorization. The integrated `fetch` call gracefully downgrades from successful creations to specific backend validation rejections or general network faults.

## Files Structure

All code related to the challenge resides in `src/components/`:

- `create-user-form.tsx`: A complete, single-file React implementation containing the unified form component, pure password validation logic, and basic inline CSS styling.
- `create-user-form-app.jsx`: **The heavily-styled production file.** It integrates a "glassmorphism" React component, pure validation engine, and API integration into a beautiful advanced UI.
- `index.html`: A development harness using Babel Standalone to execute and test `create-user-form-app.jsx` directly in the browser without a Node/Webpack pipeline.
- `space-form.html`: A spectacular "Void Protocol" space-themed Vanilla HTML/CSS/Three.js form.
- `space-react.html`: **The React-powered version of the Space Form.** It uses the same Three.js engine but is refactored into a full React component architecture (`space-form-react.jsx`).

## How to Run

Because the core deliverable is a single portable React file (`create-user-form-app.jsx`), it is designed to be dropped into any standard modern React environment (Vite, Next.js).

**To test locally without an environment:**
Simply open `src/components/index.html` (for the React version via Babel) or `src/components/create-user-form.html` (for the stylized vanilla version) directly in any modern web browser.

*Note: You must ensure the `Authorization` header token in the code matches your current valid session token from the challenge details page.*
