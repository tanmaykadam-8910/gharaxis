# Firebase Security Rules — School Axis

या प्रकल्पात Firebase Authentication (Phone OTP), Realtime Database, Cloud Storage आणि Cloud Functions वापरले आहेत. सर्व sensitive module data browser मधून थेट वाचता/बदलता येत नाही; संबंधित callable Cloud Functions role व school ID तपासतात.

## Login आणि roles
- School roles: `principal`, `teacher`, `student`, `parent`, `accountant`, `clerk`, `librarian`, `driver`.
- Super Admin claim: `role=super_admin`.
- शाळेच्या users साठी claims मध्ये `role` आणि `schoolId` Cloud Functions / Admin SDK मधून दिले जातात. Browser मधून स्वतःची role बदलता येत नाही.
- सर्व login registered mobile OTP ने होतात. Password database मध्ये नसतो; त्यामुळे Super Admin सहित कोणालाही जुना password पाहता येत नाही.

## मुख्य Realtime Database paths
```text
schools/{schoolId}/
  profile/                         # school profile + subscription expiry
  users/{firebaseAuthUid}/         # role, name, loginId, active, linkedStudentUid
  students/{firebaseAuthUid}/      # student profile / individual subscription
  modules/{collection}/{recordId}/# ERP records; Cloud Functions only
  auditLog/{auditId}/             # audit events; Cloud Functions only
systemConfig/payment/             # Razorpay Key ID, plans, dealer contact; Functions only
paymentOrders/{razorpayOrderId}/  # payment order state; Functions only
publicRateLimits/{hash}/          # public enquiry rate limit; Functions only
```

`modules` मधील collection list: admissionInquiries, admissions, studentProfiles, certificates, feeStructures, feeInvoices, feePayments, expenses, attendance, examSchedules, hallTickets, examMarks, reportCards, timetables, homework, quizzes, notices, parentMessages, busRoutes, busLocations, staff, payroll, leaveRequests, libraryBooks, libraryLoans, inventoryItems, visitors, websitePages, galleryItems, jobOpenings आणि schoolRules.

## Storage paths
- `schools/{schoolId}/admissions/{uid}/...` — uploader, Principal किंवा Clerk यांना role नुसार access.
- `schools/{schoolId}/teaching/...` — school members read; Principal/Teacher write.
- `schools/{schoolId}/website/...` — public read; Principal/Teacher/Clerk write.
- `schools/{schoolId}/hr/...` — Principal/Accountant only.
- Image/PDF uploads 10 MB मर्यादेत. नियमाबाहेरील files reject होतील.

## Deploy आधी
1. Firebase Console → Authentication → Phone provider enable करा आणि authorized domains जोडा.
2. Realtime Database आणि Cloud Storage तयार असल्याची खात्री करा.
3. `functions/set-super-admin.js` वापरून Owner चा Super Admin claim सुरक्षितपणे provision करा.
4. Razorpay keys Firebase Functions secrets मध्ये ठेवा; guide `PAYMENTS_AND_SUPER_ADMIN_SETUP_MR.md` पहा.
5. Firebase Emulator / Rules Playground मध्ये प्रत्येक role साठी allow/deny tests करा.
6. Deploy:
```bash
firebase login
firebase use schoolaxis8910
firebase deploy --only functions,hosting,database,storage
```

**सूचना:** RTDB rules deploy केल्यानंतर browser ला `modules` path थेट read/write करता येणार नाही. Portal मधील ERP modules callable Functions वापरतात. जुने Attendance/MCQ/Notices/Chat demo tabs अजून स्थानिक browser storage वापरतात; ते server-side ERP modules चा पर्याय नाहीत. Live production data आधी सर्व role tests व backup/restore test करा.
