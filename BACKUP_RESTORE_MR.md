# School Axis — Backup / Restore Runbook (मराठी)

## Backup काय करतो?

`dailyCloudBackup` Cloud Function दररोज 02:00 (Asia/Kolkata) वाजता प्रत्येक शाळेचा Realtime Database subtree JSON gzip करून private Cloud Storage path `schoolaxis-backups/{schoolId}/{YYYY-MM-DD}.json.gz` येथे साठवतो. 30 दिवसांपेक्षा जुने backup files cleanup केले जातात. Super Admin → Integrations मधील Backup Status मध्ये शेवटची यशस्वी/अयशस्वी वेळ पाहता येते.

## आवश्यक सेटअप

- Firebase Storage bucket तयार आणि enabled असावा.
- Cloud Functions / Cloud Scheduler साठी प्रकल्पात आवश्यक billing plan enabled असावा.
- `firebase deploy --only functions,storage,database` नंतर Scheduler trigger तयार झाल्याची खात्री करा.
- `integrations-admin.html` मध्ये backup status तपासा.

## Restore करण्याची सुरक्षित प्रक्रिया

या ZIP मध्ये automatic one-click restore दिलेला नाही. Production database overwrite टाळण्यासाठी पुढील प्रक्रिया प्रशासकाने नियंत्रित पद्धतीने करावी:

1. Google Cloud / Firebase Console मधून आवश्यक शाळेचा योग्य backup object डाउनलोड करा. फाइलमध्ये शाळेची वैयक्तिक माहिती असू शकते; फक्त अधिकृत प्रशासकाने access करावा.
2. Backup gzip decompress करून JSON valid आहे आणि `schoolId` अपेक्षित शाळेशी जुळतो याची खात्री करा.
3. आधी वेगळ्या Firebase test project / test database मध्ये restore rehearsal करा.
4. Restoreपूर्वी सध्याच्या production डेटाचाही स्वतंत्र backup घ्या.
5. कोणता subtree आणि कोणत्या तारखेचा snapshot restore करायचा हे शाळा व्यवस्थापनाकडून लेखी मान्य करून घ्या.
6. Firebase Admin SDK वापरून फक्त मंजूर target path restore करा; संपूर्ण `/` root overwrite करू नका.
7. Login, student roster, fees, attendance, reports, payments, audit logs आणि Super Admin access तपासा.
8. Restore वेळ, operator, source filename, affected school आणि result यांची incident/audit नोंद ठेवा.

## महत्त्वाचे

- Backup schedule code असणे म्हणजे backup प्रत्यक्ष चालला याची हमी नाही. पहिला backup status `success` पाहेपर्यंत त्यावर अवलंबून राहू नका.
- Restore drill न करता backup ला tested disaster recovery समजू नका.
- Payment transaction records आणि audit logs restore दरम्यान विशेष काळजीने reconcile करावेत; जुने captured Razorpay payment पुन्हा process करू नयेत.
