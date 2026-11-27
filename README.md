# Arise

An installable, build-free fitness demo in HTML, CSS and JavaScript. Choose **Explore demo** for a populated profile, or **Create a profile** to try the six-step assessment. For demo email login use a fictional email and the password shown on screen. For phone verification the simulated code is 246810. The selected method and identifier open the same local profile on later visits.

## Run and deploy

Extract the ZIP. To run locally, start `python3 -m http.server 8000` inside the extracted directory and visit http://localhost:8000. For GitHub Pages, upload the extracted contents (including .nojekyll) to the repository root. In Settings → Pages select Deploy from a branch, main, / (root), and save. All runtime paths are relative. Installation and service workers require HTTPS or localhost. Open the hosted site online once before trying offline mode. Use your browser’s Install app or Add to Home Screen option.

## Try a full challenge

1. Create a profile, enter available days, review the optional photos and confirm the starting profile.
2. Choose a plan, confirm your baseline and target, review the refund conditions and simulate payment.
3. Start a workout, log sets, confirm a machine and record progress.
4. Open Refund status and select Simulate challenge end to test the final assessment immediately. Submit the final value and dated evidence.
5. Open Demo admin from the sidebar or Profile on mobile. Inspect the submitted comparison and evidence. Approve or reject with a reason. Return to Refund status to view the outcome, certificate or dispute option.
6. Edit pricing and criteria in Demo admin. Previously enrolled challenges retain their agreed terms.

## Architecture and data

core.js contains browser-local accounts, plan configuration, state persistence and calendar helpers. exercises.js contains the editable starter exercise catalog and references. app.js contains accessible hash-based navigation, views and demo interactions. sw.js caches the app and its guides. Bump the service-worker cache version when releasing a new build.

Authentication, coaching, scanning, payment and refund are local simulations. Google and OTP flows do not contact providers. Uploaded equipment images require manual identification. No funds move. Medical capability or body composition is never inferred from photos. The optional photo gallery stores compressed images locally in the browser profile. Delete individual photos in Progress tracker. Clearing browser site data removes all accounts and records. Demo admin is intentionally available to every demo participant on the device.

For production, replace browser persistence and demo authentication with server-enforced identity and per-user access controls. Move administration, enrollment terms, payments, review evidence, ledger and refunds to a trusted backend; integrate verified payment webhooks and explicit consent for cloud uploads. Private credentials belong only on the server.


## Personalized plans

Use **Profile → Update fitness profile** to add a goal, success measure, training history, activity level, food preferences and schedule to an existing account. Use the same GitHub Pages URL and browser profile when deploying this update to keep existing local data. Saved challenge terms remain attached to each enrollment.

Optional blood reports are stored on the device in IndexedDB. The file viewer does not analyze medical results. Sample watch sync is a local simulation with per-metric permission. Active calories do not change energy estimates. Timed reminders appear while Arise is running. Add to calendar downloads the next four weeks as a snapshot for an external calendar. Replace previously imported events after changing the schedule.

planning.js contains recommendation filters, energy estimates, time-zone calculations and watch reconciliation. personal.js provides profile, meal and schedule views. device.js handles optional reports, activity input, reminders and calendar export.
