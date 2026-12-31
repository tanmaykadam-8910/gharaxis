SCHOOL AXIS ERP — GO DIGITAL
============================
Default language: English. The selector includes 22 Scheduled languages of India; translation coverage is partial. School Axis branding is applied throughout.

WHAT THIS ZIP CONTAINS
----------------------
- Responsive PWA school portal: index.html
- Super Admin portal: super-admin.html
- Public school website: website.html?school=SCHOOL_ID
- Online admission application: admission.html?school=SCHOOL_ID
- Super Admin service setup: integrations-admin.html
- 32 server-side ERP collections and Firebase Cloud Functions.
- Parent Family Email Login: one verified email can open multiple linked children/classes across schools; includes Switch Child and Remember Me.
- Razorpay subscription, fee-invoice and admission-application payment flows with server verification.
- Fee installment invoice generation, concession calculations, daily late-fee maintenance and reminders.
- Class roster attendance, absence alerts, FCM, MSG91 SMS and WhatsApp template dispatch source; consent-based admission CRM follow-up at 09:00 IST.
- Timed quiz session, server-side auto-grading, report-card generation, payroll calculation.
- Driver GPS live updates (foreground browser), parent location lookup and approximate 5-minute stop alerts.
- RFID attendance webhook with device-specific key, timestamp and per-event nonce.
- Daily scheduled compressed Cloud Storage backups (30-day retention) and Super Admin backup status.
- Library/barcode fields and browser BarcodeDetector support where the device supports it; CSV and draft Tally XML exports.
- Capacitor Android/iOS wrapper source starter in mobile/ (not a built APK/IPA).
- Marathi integration, deployment, payroll, RFID, backup/restore and feature status guides.

PORTALS
-------
- index.html: Principal, Teacher, Student, Parent, Accountant, Clerk, Librarian and Driver portal.
- super-admin.html: separate Super Admin portal; requires Firebase custom claim role=super_admin.
- integrations-admin.html: Super Admin-only integration configuration, RFID device registration and backup status.
- website.html?school=SCHOOL_ID: dynamic school website.
- admission.html?school=SCHOOL_ID: public admission form with optional private document upload and optional application fee checkout.

DEPLOY FIREBASE BACKEND
-----------------------
1. Extract ZIP and open terminal in the project folder.
2. Install Firebase CLI, sign in and select the project:
   firebase login
   firebase use schoolaxis8910
3. Enable Firebase Authentication -> Phone and Email/Password; add your Hosting domain under Authorized domains; enable Realtime Database and Cloud Storage.
4. Install Functions dependencies and run syntax checks:
   cd functions
   npm install
   npm run check
   cd ..
5. Add all required secrets using the Firebase CLI (it prompts for each value):
   firebase functions:secrets:set RAZORPAY_KEY_SECRET
   firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
   firebase functions:secrets:set MSG91_AUTH_KEY
   firebase functions:secrets:set MSG91_TEMPLATE_ID
   firebase functions:secrets:set MSG91_SENDER_ID
   firebase functions:secrets:set META_WA_ACCESS_TOKEN
6. To connect family accounts, see `FAMILY_ACCOUNT_SETUP_MR.md`. Enter the same verified Parent Email in every sibling's Student Profile. For existing records, run `migrate-parent-email-links.cmd` once from a trusted owner PC.
7. On a trusted owner PC, run `connect-super-admin.cmd`; it assigns the Super Admin custom claim and creates the first username `tanmay` with temporary password `8910`. Change this temporary password immediately after first login. This requires the local service-account JSON path; never upload that file.
8. Deploy all Firebase resources:
   firebase deploy --only functions,hosting,database,storage
9. Open:
   School portal: https://YOUR_HOSTING_DOMAIN/index.html
   Super Admin: https://YOUR_HOSTING_DOMAIN/super-admin.html
   Integrations: https://YOUR_HOSTING_DOMAIN/integrations-admin.html
   Website: https://YOUR_HOSTING_DOMAIN/website.html?school=SCHOOL_ID
   Online admission: https://YOUR_HOSTING_DOMAIN/admission.html?school=SCHOOL_ID

INTEGRATION CONFIGURATION
-------------------------
- Razorpay: use Test Mode first; Super Admin sets public Key ID and rates; secrets are Functions secrets; register the deployed payment webhook and verify signature events.
- Push: Firebase Console -> Project Settings -> Cloud Messaging -> Web Push certificates; create VAPID key and save its public part in integrations-admin.html. Users must permit notifications per device.
- SMS: set the MSG91 secret values above; use the school's DLT-registered template, Sender ID and variable order. Admission enquiries/applications must have a follow-up date and explicit SMS/WhatsApp opt-in.
- WhatsApp: set Meta Cloud API access token secret; in integrations-admin.html set Phone Number ID, approved two-variable body template, language and Graph API version.
- Admission fee: configure `applicationFeeAmount` in the school profile. Public form uploads go to a private Storage location; staff receive short-lived signed document links.
- RFID: register each device in integrations-admin.html, copy the one-time device key into the trusted vendor bridge, and use RFID_BRIDGE_PROTOCOL_MR.md.
- Transport: create a busRoutes record with the assigned driver UID and valid stopsJson coordinates; set routeId in linked student profiles. Driver must keep the portal in foreground for browser GPS updates.
- Backup: dailyCloudBackup requires Functions Scheduler and private Storage access; check status in integrations-admin.html and follow BACKUP_RESTORE_MR.md for a controlled restore drill.

ANDROID / IOS WRAPPER SOURCE
----------------------------
Open the `mobile` folder in a terminal, run `npm install`, then `npm run android:add` or `npm run ios:add`. Android requires Android Studio. iOS requires macOS and Xcode. See README_MOBILE_APPS_MR.md. This ZIP does not contain native project folders or a signed APK/IPA.

SECURITY / HONEST LIMITATIONS
-----------------------------
- Passwords are never stored in plaintext or shown to Super Admin. Parent Family accounts use Firebase Email/Password with verified email; each parent sees only Student Profiles explicitly linked by the school using Parent Email. Username/password logins use server-side salted scrypt hashes; forgotten passwords are reset only after registered-phone OTP verification. Users can also sign in directly with mobile OTP.
- External providers and hardware are not connected by merely extracting this ZIP. Set credentials, get provider approval/consent and perform end-to-end tests.
- Browser GPS only runs while the page is active; background tracking requires native plugin wiring and OS permissions. Stop ETA is a straight-line approximation, not road navigation.
- RFID webhook protocol and sample sender are included; no specific reader SDK/hardware is bundled.
- Tally export is CSV/draft XML; there is no direct Tally API sync.
- Payroll draft uses attendance + approved LWP unique weekdays, but CL/SL policy, overtime, PF, ESI, professional tax and statutory deductions require accountant-approved rules.
- Report-card default grades must be configured/verified for the specific board and school.
- Native app source starter is included; signed APK/IPA, store setup, native push/background GPS bridging and store approvals are not included.
- Backups are scheduled source code; production schedule/bucket billing and restore tests must be completed before relying on them.
- Functions syntax/static checks are not a substitute for Firebase Emulator, provider sandbox, hardware or production security tests.

Do not use real student records until Firebase Phone Auth, custom claims, Functions, Database/Storage rules, payment test flow and role permissions have been deployed and validated. Store only necessary personal data and apply the school's privacy, retention and access policies.


SDK versions in this package
----------------------------
Cloud Functions runtime: Node.js 22
firebase-admin: ^14.7.0
firebase-functions: ^7.4.1
Capacitor wrapper source: 8.7.x (Android/iOS starter only; no signed APK/IPA included)

Before live use, install Functions dependencies in the functions folder, deploy Firestore/Realtime Database and Storage rules, configure Functions secrets, enable OTP/FCM providers, connect the required WhatsApp/SMS/Razorpay accounts and run sandbox/emulator tests. Hardware integrations require a compatible RFID reader and vendor bridge.


SUPER ADMIN PHONE OTP SETUP
---------------------------
1. See OTP_SETUP_GUIDE_MR.md for Firebase Phone provider, India (+91) SMS region policy, authorized domains and billing checks.
2. On a trusted Windows owner computer, run connect-super-admin.cmd once. It asks for the owner phone and local service-account JSON path. Never upload that JSON.
3. Deploy Hosting and Functions, then open /super-admin.html on HTTPS and use the same phone for OTP.
4. If OTP delivery fails, follow the exact Firebase error guidance in the portal and OTP_SETUP_GUIDE_MR.md.
5. The first Super Admin credentials created by the setup script are Login ID `tanmay` and temporary Password `8910`. A new password (minimum 8 characters with letters and numbers) is mandatory on first username/password login.
6. For existing school users, run `node migrate-login-ids.js` from the `functions` folder with the trusted service-account credential. They can then sign in by mobile OTP and set their own password.
