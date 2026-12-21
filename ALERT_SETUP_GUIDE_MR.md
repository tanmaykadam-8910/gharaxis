# GharAxis v18 — 3-Level Alerts Setup Guide (Marathi / Hinglish)

## Level 1: Zero-Cost Instant Alerts (Aata Lagech Chalu!)
- `index.html`, `super-admin.html`, `service-worker.js`, `firebase-messaging-sw.js` GitHub var upload kara aani `firestore.rules` Firebase Console madhe Publish kara.
- Visitors, Parcels (4-digit OTP), Shop Orders, aani Guard Status updates sathi **open-tab ringtone + vibration** lagech chalu hoil (member, rented, guard, shop saglyansathi).
- Gate Entry var pratyek visitor/parcel samor **📲 WA Alert / WA OTP**, **📞 Call**, aani Shop orders samor **📲 WA Customer / WhatsApp Shop** button aale aahe.
- Var header madhe **🔔** button dablyavar konihi (Shopkeeper pan!) notifications & ringtone test karu shakto.

## Level 2: Background Web Push (FCM — Phone Lock Aslyavar Banner + Chime)
1. **Firebase Console → Project Settings → Cloud Messaging → Web Push certificates → Generate key pair** var click karun **VAPID Public Key** copy kara.
2. **Super Admin → Society Settings → 🔔 Level 2 & 3 Alerts** madhe (kinva Secretary → More → Push & WhatsApp API) to **VAPID Key** paste karun Save kara.
3. Users ne header madhil **🔔 → Enable Background Push Alerts** dablyavar tyancha token `fcmTokens` madhe save hoil.
4. Backend trigger chalu karnyasathi Firebase **Blaze (pay-as-you-go)** plan var:
   ```bash
   cd firebase-functions && npm install
   cd .. && firebase deploy --only functions
   ```
   (Chhotya/medium societies cha FCM kharcha usually free tier madhech rahu shakto; billing alert aadhiच set theva.)
5. **iPhone (iOS 16.4+) Note:** Safari → Share → **Add to Home Screen** kelyavarach web push alerts yetat.

## Level 3: Android APK (Custom Loud Doorbell Ringtone) & Auto-IVR Call
- **Android APK:** `capacitor-android-app/README_APK.md` madhle steps follow kara — tyane tumchach live Vercel app Play Store / APK madhe custom `doorbell_ring.wav` sobat chalel.
- **Auto-IVR Call Fallback (30 sec timeout):**
  - Exotel / Knowlarity / Twilio madhe webhook banvun tyachi URL **Super Admin → Society Settings → Auto-IVR Call Webhook URL** madhe paste kara, `Timeout (sec)` = `30` theva aani **Enable Auto-IVR** checkbox ON kara.
  - Visitor `Pending` rahun 30 second jhale ki automatic voice call alert trigger hote (ani Watchman samor **☎️ IVR Call** manual button pan aahe).

## Worker-Only ID KYC Update (v15)
- Aadhaar / ID proof fakt Workers & Staff (Watchman, Maid, Driver, Cook, Cleaner, Gardener, Maintenance, Contractor) sathi thevle aahe — Visitors / Guests sathi nahi.
- Super Admin madhye **Watchmen** (full profile + login + safe masked ID) aani **Workers KYC** vegle tabs dile aahet.

## Feature Toggle Strict Enforcement (v16)
- Super Admin kadun kontahi feature OFF kartaach Live mode (`onSnapshot`) aani Demo mode (`storage` sync) donhi madhye bottom navigation, More menu, cards, background monthly bills, ringtones/alerts aani submit/click handlers lagech band hotat.
- Sarv 19 `renderServicesTab()` sections swatachya feature key var independently lock kele aahet (Services OFF asle tarihi Tenants/Parking/Assets/Documents/Shops vegle control hotat).

## PhonePe-Style Big Branded QR Standee (v17)
- `patrol-qr-modal` (index.html) aani `sa-qr-modal` (super-admin.html) donhi **1200×1920 px HD PNG** PhonePe-style standee design madhye upgrade kele aahet (App Name `GharAxis`, Logo, Society Name, Society ID, Address, Secretary/Helpline, Flats, Wings, Gates, Shops, Checkpoint Code/GPS).
- `@media print` CSS (`body.print-qr` / `body.sa-print-qr`) fix kele aahe — Print Standee button dabtaach exact rangin poster print/PDF hoto.
- Society QR scan kartaach `?soc=<ID>` param mule login screen var Society ID aapoap bharla jato.

## Universal Camera + File & Patrol QR/Code Choice (v18)
- **Expenses, Earnings & All Forms:** Society Ledger (Income/Expense), Festival Income/Expense, Water Tanker/Diesel/AMC, EV Sub-Meters, Payment Proof, Complaints, Gallery, Notices, Docs, Marketplace, Gate Visitor/Parcel (no visitor ID proof), Worker/Watchman KYC & Profiles, Vehicles, Parking, Tenant/NOC, Permits, Vendors, Smart Infra, Gov Compliance, Safety, Community Extras, Events, Shop Products, and Super Admin Ad Banner — sarv thikani **📷 Camera** (live + flip + native fallback) + **📁 File** + auto-compression + preview + zoom lightbox add kele aahet.
- **Super Admin Finance Tab:** Bills, Ledger aani Festival transactions var zoomable bill/receipt thumbnails distat.
- **Watchman Patrol Choice:** Pratyek pending checkpoint var **`📷 Scan QR`** aani **`⌨️ Code Taka`** ase donhi clear buttons dile aahet (aani modal chya aat instant tab switcher + GPS status + `verifyMethod` log). Admin checkpoint add kartana `Both / QR Only / Code Only` nivdu shaktat (default: Both).
