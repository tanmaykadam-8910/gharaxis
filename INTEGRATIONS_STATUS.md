# School Axis — Integration Setup Matrix

| Integration | Code / endpoint | Required setup | Live verification |
|---|---|---|---|
| Firebase Phone OTP | `portal-auth.js`, Cloud Functions | Enable Phone provider, SMS region, authorized domains, quotas and custom claims | Not performed in this build |
| Razorpay | `functions/index.js`, `functions/extended.js`, public admission checkout | Key ID in Super Admin config; `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` in Functions secrets; deploy webhook | Test-mode test required |
| Admission CRM follow-up | `runAdmissionFollowups` (daily 09:00 IST) | Set follow-up date in enquiry/application; recipient must explicitly opt in to SMS or WhatsApp; provider credentials required | Not performed |
| MSG91 SMS | `sendMsg91`, scheduled reminders and dispatch callables | `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, `MSG91_SENDER_ID`; DLT approved template and vars | Not performed |
| WhatsApp Business | `sendWhatsAppTemplate` | `META_WA_ACCESS_TOKEN` secret; Super Admin sets Phone Number ID, approved template name, language and Graph API version | Not performed |
| FCM Web Push | `firebase-messaging-sw.js`, `advanced-services.js` | Firebase Cloud Messaging enabled; generate Web Push VAPID key; save public key in Integrations; user grants browser notification permission | Not performed |
| RFID attendance | `rfidAttendanceWebhook` | Register device, one-time device key; reader bridge sends HTTPS POST with timestamp + unique nonce; map `rfidUid` on student/staff record | Sample sender included; no reader hardware supplied |
| Live bus tracking | `driverUpdateLiveLocation`, `getLiveBusLocation` | Route with driver UID, stopsJson coordinates, assign `routeId` to student profiles; driver grants GPS permission | Browser foreground flow only; no background guarantee |
| Scheduled fee | `runDailyFeeMaintenance` | Deploy Cloud Scheduler functions; set SMS/WA secrets; enter fee due date/late fee settings; ensure notice consent | Not performed |
| Daily backup | `dailyCloudBackup` | Storage bucket, Storage rules, Cloud Scheduler; use supported Firebase billing plan; check status and perform restore drill | Not performed |
| Tally | CSV + draft XML export | Confirm chart of accounts, ledger names, GST/tax treatment; test-import in non-production company | No direct Tally API sync |
| Android / iOS | `mobile/` Capacitor project starter | Node 22+, npm install, Android Studio; iOS requires macOS/Xcode; create native projects, configure plugins, signing and stores | No APK/IPA generated |

## Firebase Functions secrets and SDK versions

This package targets Node.js 22 with `firebase-admin` 14.7.0 and `firebase-functions` 7.4.1. Install dependencies from the `functions` directory before deployment. The Admin SDK package currently lists Node.js 22+ support and Firebase recommends regularly updating the Functions/Admin SDKs.

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```


From the project root (Firebase CLI login and project selection required):

```bash
firebase functions:secrets:set RAZORPAY_KEY_SECRET
firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
firebase functions:secrets:set MSG91_AUTH_KEY
firebase functions:secrets:set MSG91_TEMPLATE_ID
firebase functions:secrets:set MSG91_SENDER_ID
firebase functions:secrets:set META_WA_ACCESS_TOKEN
```

Never put these secret values in browser JavaScript, a public HTML file, a shared ZIP or Firebase Realtime Database. `firebase functions:secrets:set` prompts for each value securely.

## Super Admin Integrations screen

Sign in with the Super Admin custom claim, then open `integrations-admin.html`. It saves only public/config identifiers and a VAPID public key. It does not store Razorpay, MSG91 or Meta access secrets.

- VAPID public key: Firebase Console → Project Settings → Cloud Messaging → Web Push certificates.
- WhatsApp: Phone Number ID, approved template name, message language and Graph version. The default is `v27.0`, configurable before deploy/use; the value is format-validated server-side. Meta currently documents Graph API `v27.0` as the latest version.
- RFID: one-time device key returned when registering a new device. Store it only on the trusted bridge. Every event must have a fresh nonce and timestamp no older than 5 minutes.
- Backup status: shows each school's most recent backup run and error state.

## Important operational notes

- MSG91 message variables must match the DLT template's approved variable order.
- WhatsApp template body needs two text parameters (title and body); update code/template together if the approved template differs.
- Notifications are sent only to SMS/WhatsApp recipients who opted in. Users can change their own consent in the portal.
- Admission follow-ups run at 09:00, fee reminders at 07:00, and Cloud backups at 02:00 India time. Backups retain up to 30 days; follow-up messages are only sent when explicit channel consent is stored.
- Bus 5-minute alert is an approximate straight-line distance/speed calculation; it is not turn-by-turn road ETA.
- RFID bridge sample is an HTTP protocol example, not a hardware SDK driver.
