# School Axis — GO DIGITAL | फीचर स्थिती

या ZIP मध्ये ERP चा frontend, Firebase Cloud Functions backend आणि integration setup source आहे. **Source code समाविष्ट असणे म्हणजे provider/hardware जोडून live व production-tested असणे नव्हे.** प्रत्येक विभागाची अट खाली दिली आहे.

## भाषा, ब्रँडिंग आणि प्रवेश
- School Axis / GO DIGITAL branding; default language English; language selector मध्ये भारताच्या आठव्या अनुसूचीतील २२ भाषा. भाषांतर अंशतः आहे; न अनुवादित मजकूर English/source मध्ये दिसतो.
- Responsive PWA; Principal, Teacher, Student, Parent, Accountant, Clerk, Librarian आणि Driver roles.
- Username + Password login, registered mobile OTP login आणि Forgot Password OTP reset. Password फक्त salted scrypt hash स्वरूपात server-side साठवला जातो; Super Admin लासुद्धा दिसत नाही.
- Super Admin साठी स्वतंत्र `super-admin.html`; custom claim आवश्यक.
- Principal Teacher accounts add/deactivate/reactivate करू शकतो.
- Super Admin → View School मधून school profile, users, module counts व records पाहणे/बदलणे/काढणे; बदल audit log मध्ये.

## ३२ server-side ERP collections

| विभाग | Source मध्ये जोडलेले workflows | Live होण्यासाठी लागणारे / मर्यादा |
|---|---|---|
| Admission & CRM | Public `admission.html` form, enquiry CRM, application records, optional private document upload, optional Razorpay application fee, staff signed document URL, consent-based scheduled admission follow-up | Firebase deploy; school profile मध्ये application fee configure; parent follow-up SMS/WhatsApp साठी provider credentials व consent |
| Student Lifecycle | GR, APAAR, UDISE+, student profile, history fields, class promotion, certificate/LC/TC/bonafide/character/ID-card print records | शाळेने योग्य IDs/data भरावे; print-to-PDF हे digitally signed certificate नाही |
| Fee & Finance | Fee heads, installment field, class-wise invoice generation, sibling/RTE/scholarship concessions, daily late fee update, due reminders, Razorpay online fee checkout, receipts, expenses, CSV/Tally XML draft export | School fee policy आणि Tally ledger mapping तपासणे आवश्यक; थेट Tally live sync नाही |
| Payment & subscription | School/student monthly/yearly subscription; invoice आणि admission fee checkout; server-side Razorpay signature/capture verification; idempotent renewal | Razorpay account, Key ID/Secret, webhook secret, test/live mode आणि live webhook deployment |
| Attendance | One-screen class roster attendance; teacher's assigned class guard; absent parent push/SMS/WhatsApp notification | FCM VAPID, SMS DLT, WhatsApp template, consent; admission CRM follow-up daily 09:00; RFID साठी compatible device bridge |
| Exam & results | Timetable, hall tickets, marks, class report-card generation and print | Default grade scale sample आहे; शाळेचे/board चे अधिकृत grading rules configure व verify करणे आवश्यक |
| Academics & LMS | Homework, syllabus, PDF/image/YouTube links, MCQ question records; timed student quiz sessions and server-side auto-grading | Quiz group/time limit भरून Publish करावे; board-specific grading वेगळे configure करावे |
| Communication | FCM web push, school/class/role announcement, parent absence notices, notification consent, SMS/WhatsApp template sending | Firebase VAPID, MSG91 DLT credentials, Meta WhatsApp Business approved template व access token |
| Transport | Bus route/stops, driver assignment, driver web GPS while app/browser stays active, parent/principal location view, approximate 5-min stop alert | Browser background मध्ये बंद झाल्यावर GPS चालण्याची हमी नाही; straight-line ETA अंदाज; native background location व road-routing provider आवश्यक |
| HR & Payroll | Staff, leave records, month-wise payroll computation using absence + approved LWP unique dates, payslip/record printing | CL/SL paid-leave policy, overtime, PF/ESI/professional tax/statutory deductions आणि accountant validation आवश्यक |
| Library & Inventory | Book catalogue, barcode field/scan where browser BarcodeDetector exists, loans/returns/fines, inventory, visitor/gate-pass | Hardware scanner किंवा camera capability deviceनुसार बदलते; device test आवश्यक |
| Security & Audit | Role-based callable permissions, tenant boundaries, Firebase Database/Storage rules, audit logs, Super Admin school explorer, RFID device key + timestamp/nonce replay protection | Firebase Emulator/Rules Playground security tests, account provisioning आणि independent review आवश्यक |
| Backup | Daily scheduled gzip JSON backup to private Cloud Storage, 30-day retention, Super Admin status view | Firebase Storage, Cloud Scheduler/Functions billing plan आणि bucket permissions आवश्यक; restore drill manually test करणे आवश्यक |
| Public Website | School website, pages, rules, notices, gallery, careers, public enquiry आणि Online Admission link | Hosting deploy व प्रत्येक शाळेचा `school` query ID योग्य असावा |
| Mobile app | Capacitor Android/iOS wrapper source, native geolocation/push/camera dependencies, web asset sync script | हा APK/IPA नाही. Android Studio आवश्यक; iOS साठी macOS + Xcode. Native push, background GPS, signing/store release अजून करावे लागेल |

## Super Admin / View School
1. Deploy नंतर `https://YOUR-DOMAIN/super-admin.html` उघडा.
2. Owner साठी `functions/set-super-admin.js` ने एकदाच `super_admin` custom claim द्या.
3. Registered mobile वर OTP वापरून प्रवेश करा.
4. School list मधील `View School` उघडा. त्यात profile, users, module count आणि अलीकडील 100 records per module दिसतात.
5. Records edit/delete व profile update audit logged आहेत. Password कधीही दिसत नाही—Super Admin लासुद्धा नाही.

## बाह्य सेवा/हाताळणीच्या मर्यादा
- MSG91 SMS: DLT-approved template, sender ID आणि consent लागते.
- WhatsApp Cloud API: Meta Business setup, approved two-parameter template, Phone Number ID, Graph version व secure access token लागतो. Default Graph version configurable आहे.
- FCM: Firebase Web Push VAPID key आवश्यक.
- Razorpay: स्वतःचे merchant account व verified webhook आवश्यक.
- RFID: reader/vendor bridge ने HTTPS webhook ला card UID + timestamp + प्रत्येक scan साठी वेगळा random nonce पाठवावा.
- GPS: सध्याचा browser driver flow foreground tracking आहे; app बंद असताना background tracking नाही.
- Payroll: हा attendance-driven बेसिक गणिती draft आहे; सरकारी/कायदेशीर payroll rules आपोआप गृहित धरलेले नाहीत.
- Backup: daily backup code समाविष्ट आहे; deploy आणि restore exercise न केल्यास backup उपलब्ध आहे असे मानू नये.

**Production वापरापूर्वी** Test school / fake records सह Firebase Emulator, rules, permissions, payment test mode, webhook retries, consent opt-out, backup restore आणि device failure scenarios तपासा. वास्तविक विद्यार्थ्यांचा डेटा वापरण्यापूर्वी school privacy/legal review करा व आवश्यक तेवढाच वैयक्तिक डेटा ठेवा.


## Family Email Login (नवीन)
- Parent email + password login आणि email verification.
- एका verified email ला अनेक विद्यार्थी profiles जोडता येतात; भावंडे वेगवेगळ्या class/school मध्ये असू शकतात.
- Parent profile निवडल्यावर scoped Parent session तयार होतो; Switch Child उपलब्ध.
- Keep me signed in साठी Firebase local/session persistence. Reinstall नंतर पुन्हा login करून links restore होतात.
- Parent Email index server-side SHA-256 email key ने तयार होतो; existing profiles साठी migration command दिली आहे.
- Live वापरासाठी Firebase Console मध्ये Email/Password provider Enable करणे आणि Functions deploy करणे आवश्यक.
