# School Axis — Family Email Login आणि Connected Students

## काय मिळेल?
- पालक एकदा verified Email + School Axis Password ने खाते तयार करतात.
- एकाच email वर शाळेने जोडलेली सर्व भावंडांची Student Profiles दिसतात.
- प्रत्येक profile card वर School, Student Name, Class/Division, Roll No. आणि GR No. दिसतात.
- Open Profile केल्यावर त्या एका विद्यार्थ्यापुरता आणि त्या शाळेपुरता Parent session तयार होतो.
- Header मधील **Switch Child** वापरून दुसरे मूल निवडता येते.
- **Keep me signed in on this device** निवडल्यास browser/app data उपलब्ध असेपर्यंत Login टिकतो.
- Password विसरल्यास Email वर Reset Link मागवता येते.

## Firebase Console मध्ये एकदाच करा
1. Firebase Console → Authentication → Sign-in method उघडा.
2. **Email/Password** provider Enable करा आणि Save करा.
3. Authentication → Settings → Authorized domains मध्ये तुमचा Hosting domain जोडा.
4. Authentication email templates मध्ये Email address verification आणि Password reset templates तपासा.
5. Realtime Database चालू आहे याची खात्री करा.

## शाळेने विद्यार्थ्यांचे Parent Email जोडणे
1. Principal/Clerk login करा.
2. ERP Modules → Student Profiles उघडा.
3. प्रत्येक मुलाच्या नोंदीत **Parent Email (connect family account)** भरा.
4. दोन भावंडांसाठी तोच Parent Email भरा.
5. वेगवेगळ्या शाळांमध्ये शिकणाऱ्या भावंडांसाठी प्रत्येक शाळेतील Student Profile मध्ये तोच verified Parent Email भरा.
6. Record Save करा. नवीन/बदललेल्या नोंदीचा secure email-hash index server आपोआप तयार करतो.

## आधीपासून असलेल्या Student Profiles साठी
Student Profiles मध्ये Parent Email भरल्यानंतर project root मधील `migrate-parent-email-links.cmd` एकदाच चालवा. तो trusted Service Account JSON चा local path विचारेल. ही file कुणालाही पाठवू नका किंवा वेबसाइटवर upload करू नका.

## Deploy
Project root मध्ये terminal उघडा:

```bash
firebase login
firebase use schoolaxis8910
cd functions
npm install
npm run check
cd ..
firebase deploy --only functions,hosting,database,storage
```

## पालकासाठी Login प्रक्रिया
1. School Axis portal उघडा.
2. Parent / Family Login मध्ये Email आणि Password टाका.
3. पहिल्यांदा **Create Parent Account** निवडा.
4. Email वर आलेल्या Verify link वर क्लिक करा.
5. पुन्हा School Axis मध्ये येऊन Email + Password ने Login करा.
6. **Your Connected Students** यादीतून मूल निवडा.
7. दुसऱ्या मुलासाठी **Switch Child** निवडा.
8. Password विसरल्यास **Forgot password? Send reset email** निवडा.

## Stay signed in आणि Reinstall बद्दल
- Keep me signed in निवडल्यास Firebase Auth ची browser-local persistence वापरली जाते. Browser/app data delete होईपर्यंत session टिकू शकतो.
- App uninstall किंवा device reset केल्यावर local session/token हटू शकतो; सुरक्षा कारणास्तव पुन्हा Email + Password login करावा लागेल.
- पुन्हा login केल्यावर server-side email links मुळे आधी जोडलेली सर्व भावंडांची profiles पुन्हा दिसतील. School records पुन्हा भरावे लागत नाहीत.

## सुरक्षा
- फक्त Firebase मध्ये Email Verified असलेला पालकच family list मागवू शकतो.
- Parent email index मध्ये email address थेट key म्हणून न ठेवता SHA-256 hash वापरला जातो.
- Parent ने profile निवडल्यानंतर server custom token तयार करतो; प्रत्येक school API call वेळी तोच email त्या student record शी अजूनही जोडलेला आहे का तपासले जाते.
- Parent फक्त निवडलेल्या मुलाची वैयक्तिक नोंदी आणि त्या वर्गाचे shared notices/homework इ. पाहू शकतो.
- Password Firebase Authentication कडे असतो; School Axis database मध्ये plaintext password किंवा password hash साठवला जात नाही.
- Super Admin सुद्धा पालकाचा किंवा इतर कोणाचाही जुना Password पाहू शकत नाही.

## मर्यादा
- Email/Password provider Firebase Console मध्ये Enable आणि backend Functions deploy केल्याशिवाय login चालणार नाही.
- Existing Student Profiles मध्ये Parent Email field भरलेला नसेल तर त्या profiles family list मध्ये दिसणार नाहीत.
- प्रत्यक्ष Firebase live test/deployment project owner च्या Firebase account मधून करणे आवश्यक आहे.
