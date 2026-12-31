# School Axis — Android / iOS Mobile Starter

या फोल्डरमध्ये Capacitor वापरून तयार केलेला Android/iOS wrapper starter आहे. हा आधीच compile केलेला APK किंवा IPA नाही. Native platform projects तयार करण्यासाठी Android Studio आणि iOS साठी macOS + Xcode आवश्यक आहेत.

## वापर

1. Node.js 22 किंवा पुढील compatible version install करा.
2. या `mobile` फोल्डरमध्ये terminal उघडा.
3. `npm install` चालवा.
4. `npm run sync-web` ने ERP चे सध्याचे HTML/JS/assets `web-dist` मध्ये copy होतील.
5. Android project तयार करण्यासाठी `npm run android:add` चालवा.
6. `npm run android:open` ने Android Studio मध्ये उघडा.
7. iOS साठी macOS/Xcode वर `npm run ios:add` आणि `npm run ios:open` वापरा.
8. Web app मध्ये बदल केल्यावर `npm run cap:sync` चालवा.

## आवश्यक native चाचण्या

- Firebase Phone OTP, Google Play Services, network reconnect आणि app lifecycle.
- Native push notification permission व device token registration.
- Background GPS permissions आणि battery restrictions; browser GPS code background tracking ची हमी देत नाही.
- Camera / barcode scanner permissions आणि supported device check.
- Razorpay checkout external browser / WebView test.
- Production signing, privacy policy, app icon, store metadata आणि store review.

Capacitor 8.7.x हा Node 22+ साठी compatibility starter आहे. अधिकृत support policy नुसार v8 maintenance 30 May 2027 पर्यंत आणि extended support 30 November 2027 पर्यंत आहे; v9 साठी Node 24, Xcode 27 आणि Android Studio 2026.1.4 आवश्यक आहेत. Capacitor 8 साठी iOS 15+ व Android 7+ अपेक्षित आहेत. Release करण्यापूर्वी अधिकृत compatibility तपासा: https://capacitorjs.com/docs/main/reference/support-policy

**मर्यादा:** या ZIP मध्ये mobile wrapper source आणि dependencies आहेत; Android/iOS platform folders, signed APK/IPA, native push/background GPS bridge व store submission तयार केलेले नाहीत.
