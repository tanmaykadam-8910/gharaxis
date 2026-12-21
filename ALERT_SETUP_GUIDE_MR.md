# GharAxis v16 — 3-Level Alerts Setup Guide (Marathi / Hinglish)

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
