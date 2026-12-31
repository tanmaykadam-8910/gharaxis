# School Axis — Super Admin, Razorpay आणि OTP सेटअप

## Login / Password
- Principal, Teacher, Student, Parent, Accountant, Clerk, Librarian, Driver आणि Super Admin सर्वजण registered mobile number वर OTP घेऊन login करतात.
- या प्रणालीत password साठवला जात नाही. त्यामुळे जुना password कोणालाही, Super Admin लाही, पाहता येत नाही. Account recovery registered mobile OTP ने होते.
- Super Admin accounts enable/disable करू शकतो आणि active sessions revoke करू शकतो. OTP कोणालाही सांगू नका.

## Super Admin portal उघडणे
1. Deploy नंतर `https://YOUR-DOMAIN/super-admin.html` उघडा.
2. Owner mobile वर Super Admin claim एकदा provision केला पाहिजे.
3. Firebase Phone OTP ने login करा. Claim नसेल तर dashboard उघडणार नाही.
4. School portal: `https://YOUR-DOMAIN/index.html`.

### Owner Super Admin claim (एकदाच)
1. Firebase Console → Authentication → Sign-in method → Phone ON करा.
2. Owner mobile number Firebase Authentication मध्ये OTP द्वारे create/sign-in करा.
3. Project Settings मधून service-account JSON trusted administrator computer वर डाउनलोड करा. ZIP/site/Git मध्ये ठेवू नका.
4. Project folder मधून चालवा:
```bash
cd functions
npm install
GOOGLE_APPLICATION_CREDENTIALS="/ABSOLUTE/PATH/serviceAccount.json" node set-super-admin.js +91XXXXXXXXXX
```
5. Owner ने logout करून पुन्हा OTP login करावा.

### Super Admin मधून School management
- School form मधून School ID, School name, Principal name/mobile, contact details, website, address, divisions, expiry आणि status सेव्ह करा.
- `View School` क्लिक केल्यावर profile, users, module record counts आणि module data दिसेल.
- Profile JSON editor मधून school profile update करा.
- Module dropdown मधून कोणतीही collection निवडा; नवीन record तयार करा किंवा record Edit/Delete करा.
- User table मधून account Enable/Disable किंवा sessions revoke करता येतात.
- Recent Audit Log मध्ये Super Admin / user data-access events दिसतात.
- प्रत्येक collection मधील latest 100 records View School मध्ये load होतात.
- Principal/Teacher/Student/Parent इत्यादींचे passwords कधीही दिसत नाहीत, कारण passwords अस्तित्वातच नाहीत.

### Principal कडून Teacher accounts
School Portal मध्ये Principal OTP login → ERP Modules खाली `Manage Teacher Accounts` panel → नाव, Employee/Login ID आणि mobile number → Add Teacher. Teacher ला नंतर स्वतःच्या mobile वर OTP मिळेल. Principal account मधून Teacher Deactivate/Activate करता येतो; Deactivate केल्यावर त्याचा login बंद होतो.

## Razorpay सेटअप
1. Razorpay Dashboard मधून Key ID घ्या. सुरुवातीला Test Mode वापरा.
2. Cloud Functions secrets set करा:
```bash
firebase functions:secrets:set RAZORPAY_KEY_SECRET
firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
```
3. Deploy functions:
```bash
firebase deploy --only functions
```
4. Razorpay Dashboard → Webhooks मध्ये URL द्या:
`https://asia-south1-schoolaxis8910.cloudfunctions.net/razorpayWebhook`
5. Webhook secret तोच द्या जो `RAZORPAY_WEBHOOK_SECRET` मध्ये set केला. `payment.captured` event enable करा.
6. `super-admin.html` → OTP login → Razorpay & Dealer Settings मध्ये Key ID, Dealer contact, school/student monthly/yearly rates भरा.
7. Secret Key browser/HTML/ZIP मध्ये लिहू नका. Backend secret वापरतो.
8. Test payment करा; live mode सुरू करण्यापूर्वी amount, captured status, webhook retry आणि duplicate webhook test करा.

## Payment flows
- Principal → Fees → School Monthly/Yearly; verified captured payment नंतर school expiry वाढते.
- Student → Fees → Student Monthly/Yearly; verified captured payment नंतर त्या student ची expiry वाढते.
- Parent/Student → ERP Modules → Fee Invoices → Pay Now; successful server verification नंतर invoice paidAmount/dueAmount update व receipt row तयार होते.
- Client-side success message पुरेसा नाही. Backend HMAC signature आणि Razorpay captured status तपासतो. Webhook signature verify व order-id idempotency देखील आहे.

## Production लक्षात ठेवा
- Firebase Phone Auth साठी authorized domains, SMS quota, abuse protection आणि billing तपासा.
- Cloud Functions/Database/Storage rules Emulator मध्ये तपासा. Firebase Functions deployment साठी billing plan लागू शकतो; खर्च alerts सेट करा.
- WhatsApp/SMS/Push notifications, biometric/RFID, continuous live GPS, direct Tally sync आणि native mobile apps साठी वेगळे provider/hardware/build work बाकी आहे.
- ही ZIP starter build आहे. Live Firebase deploy, वास्तविक Razorpay transaction आणि device-level E2E tests या वातावरणात झालेले नाहीत. आधी test project आणि test accounts वापरा.

## Super Admin mobile जोडणी — जलद मार्ग
- Firebase Console मध्ये Phone provider Enable करा, SMS region policy मध्ये India (+91) allow करा आणि deployed HTTPS hostname Authorized domains मध्ये ठेवा.
- Windows वर `connect-super-admin.cmd` चालवा; owner phone `+91XXXXXXXXXX` आणि Firebase service-account JSON चा local path द्या. JSON ZIP/site मध्ये ठेवू नका.
- मग `https://YOUR-HOST/super-admin.html` वर त्याच नंबरने OTP login करा. पूर्ण कारणे व troubleshooting `OTP_SETUP_GUIDE_MR.md` मध्ये आहेत.
