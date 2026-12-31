# School Axis — Super Admin Mobile OTP जोडणी (मराठी)

हा प्रोजेक्ट Firebase Project ID `schoolaxis8910` वापरतो. Super Admin OTP साठी दोन स्वतंत्र गोष्टी आवश्यक आहेत: (1) Firebase Phone SMS sign-in सुरू असणे, (2) त्या मोबाईलवर `role=super_admin` custom claim असणे. फक्त OTP मिळणे म्हणजे Super Admin परवानगी मिळणे नाही.

## A. Firebase Console मध्ये SMS सुरू करा

1. Firebase Console → `schoolaxis8910` → Authentication → Sign-in method → Phone provider **Enable** करा.
2. Authentication → Settings → SMS region policy मध्ये भारत (+91) allow करा. नवीन Firebase प्रोजेक्टमध्ये region policy default ने SMS नाकारू शकते; त्यामुळे India स्पष्टपणे allow करणे आवश्यक असू शकते.
3. Authentication → Settings → Authorized domains मध्ये तुमचे deploy केलेले hostname जोडा. Firebase Hosting चे `schoolaxis8910.web.app` / `schoolaxis8910.firebaseapp.com` domains प्रकल्पावर आधीपासून उपलब्ध असू शकतात; Custom domain वापरत असल्यास तोही जोडा.
4. Hosting HTTPS वर deploy करा. ZIP मधील `super-admin.html` थेट `file://` ने उघडल्यास phone OTP चालणार नाही.
5. Firebase Phone Auth SMS delivery वापरण्यास project ला Cloud Billing account जोडणे लागू शकते. Firebase Console मध्ये billing status आणि Authentication SMS usage/quota तपासा. SMS खर्च/alerts project owner ने तपासावेत.

## B. एकदाच Super Admin mobile जोडणे (Windows)

1. Firebase Console → Project Settings → Service Accounts मधून service-account JSON फाईल trusted owner computer वर डाउनलोड करा. **ती ZIP, Hosting, WhatsApp किंवा या Chat मध्ये upload करू नका.**
2. या ZIP मधील `connect-super-admin.cmd` फाईल double-click करा.
3. Owner चा नंबर `+91XXXXXXXXXX` स्वरूपात टाका.
4. Service-account JSON चा पूर्ण local path द्या.
5. Script Firebase Admin SDK install करून Firebase Authentication मध्ये user create (नसल्यास) आणि त्या नंबरला `super_admin` custom claim देईल.
6. `SUCCESS` दिसल्यावर Functions व Hosting deploy करा. `super-admin.html` उघडा. Login ID `tanmay` आणि temporary password `8910` वापरा; किंवा registered owner mobile OTP वापरा. पहिल्या temporary-password login नंतर लगेच नवा password सेट करणे बंधनकारक आहे.

### Manual alternative (Node.js 22 आवश्यक)

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\Secure\schoolaxis-service-account.json"
cd functions
npm install
node set-super-admin.js +91XXXXXXXXXX tanmay 8910
```

## C. Super Admin login

Deploy नंतर `https://YOUR-HOST/super-admin.html` उघडा. Username/Password साठी Login ID `tanmay` व तात्पुरता Password `8910` वापरा; पहिल्या login नंतर नवा password सेट करणे आवश्यक आहे. पर्यायाने Login with mobile OTP वापरा. Password विसरल्यास Forgot password → registered owner mobile → OTP → नवा password सेट करा.

## D. OTP येत नसेल तर error नुसार तपासा

- `auth/operation-not-allowed`: Firebase Phone provider Enable नाही.
- `auth/unauthorized-domain`: सध्याचा website hostname Authorized domains मध्ये नाही.
- `auth/captcha-check-failed` / `auth/invalid-app-credential`: HTTPS hosting, authorized domain आणि reCAPTCHA तपासा.
- `auth/quota-exceeded`: Firebase SMS quota/usage limit तपासा.
- `auth/too-many-requests`: वारंवार प्रयत्न थांबवा; थोड्या वेळाने पुन्हा प्रयत्न करा.
- OTP verify होते पण Super Admin role मिळत नाही: B मधील `connect-super-admin.cmd` यशस्वी चालवा आणि पुन्हा login करा.
- OTP येत नाही पण error नाही: phone format `+91` सहित आहे का, SMS region policy मध्ये India allow आहे का, carrier SMS block/filter तपासा.

## सुरक्षितता

- OTP कोणालाही सांगू नका.
- Service-account JSON कोणालाही देऊ नका; ZIP/website मध्ये ठेवू नका.
- Super Admin जुने passwords पाहू शकत नाही. Password फक्त salted scrypt hash स्वरूपात server-side साठवला जातो; plain-text password browser/database मध्ये ठेवला जात नाही.
- हा setup script फक्त अधिकृत प्रकल्प मालकाने trusted computer वर चालवावा.
- प्रत्यक्ष SMS delivery, Firebase billing आणि live login या वातावरणातून तपासलेले नाहीत; deploy नंतर owner ने test करणे आवश्यक आहे.


## E. Username + Password आणि OTP Password Reset

- `connect-super-admin.cmd` यशस्वी चालवल्यानंतर पहिला Super Admin Login ID `tanmay` आणि तात्पुरता Password `8910` असेल.
- पहिल्या username/password login नंतर नवीन किमान 8 अक्षरांचा (letters + numbers) password सेट करणे बंधनकारक आहे.
- इतर शाळेतील वापरकर्त्यांना Principal/Super Admin कडून Login ID दिला जातो. ते प्रथम फोन OTP ने login करून स्वतःचा password सेट करू शकतात.
- Password विसरल्यास Forgot Password → Registered mobile → OTP verify → नवीन password सेट करा.
- जुना password कोणालाही, Super Admin लासुद्धा, दिसत नाही. सर्व password salted scrypt hash स्वरूपात server-side ठेवले जातात.
- Login ID सर्व शाळांमध्ये unique असणे आवश्यक आहे.
- Password login endpoint ला प्रति username/device-IP rate limit आहे. वारंवार चुकीचे प्रयत्न थांबवले जातील.


## F. आधीपासून असलेल्या शाळांच्या Login IDs नोंदवणे

नवीन आवृत्ती deploy केल्यानंतर आधीपासून तयार असलेल्या Principal/Teacher/Student/Staff खात्यांसाठी username index तयार करण्यासाठी trusted computer वर:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\Secure\schoolaxis-service-account.json"
cd functions
npm install
node migrate-login-ids.js
```

हा migration फक्त username-to-UID index तयार करतो; तो कोणाचाही password तयार किंवा वाचत नाही. वापरकर्ता registered phone OTP ने login करून Forgot Password / Set Password पर्यायाने स्वतःचा password तयार करतो. Login ID मध्ये फक्त अक्षरे, अंक, underscore आणि dash वापरा; प्रत्येक Login ID संपूर्ण School Axis मध्ये unique असावा.


## G. स्क्रीनवर `internal-error` दिसल्यास

- हा Firebase Authentication कडून आलेला तांत्रिक error आहे; तो स्वतःहून Super Admin permission आहे किंवा नाही हे सांगत नाही.
- नवीन आवृत्ती raw provider/internal error text वापरकर्त्याला दाखवण्याऐवजी स्पष्ट troubleshooting सूचना दाखवते.
- OTP Troubleshooting मध्ये चार पायऱ्या स्पष्टपणे दिसतात: HTTPS Hosting, Phone provider + India SMS region, Authorized domain + billing/reCAPTCHA, आणि त्याच +91 नंबरला Super Admin claim देणे.
- बदल deploy केल्यानंतर browser मध्ये hard refresh करा किंवा site cache clear करा. Service worker cache `schoolaxis-pwa-v16` वर अपडेट केला आहे.
- OTP SMS प्रत्यक्ष पोहोचल्याची खात्री फक्त Firebase Console मधील SMS usage/logs व registered फोनवरून करता येईल.


Parent/Family Email Login साठी Firebase Authentication मध्ये Email/Password provider सुद्धा Enable करा. तपशील आणि migration साठी FAMILY_ACCOUNT_SETUP_MR.md पहा.
