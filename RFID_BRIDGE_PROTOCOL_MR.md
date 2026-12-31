# School Axis RFID / Biometric Bridge Protocol

हे integration school-owned RFID reader / attendance terminal साठी आहे. प्रत्येक device ला Super Admin → Integrations मधून वेगळा Device ID आणि एकदाच दाखवला जाणारा secret key द्या. Key vendor device/bridge च्या secure secret store मध्येच ठेवा; विद्यार्थी/पालक अॅपमध्ये कधीही ठेवू नका.

## HTTP event format

- Method: `POST`
- URL: Firebase deploy झाल्यावर `rfidAttendanceWebhook` function URL
- Headers:
  - `Content-Type: application/json`
  - `x-schoolaxis-device: DEVICE_ID`
  - `x-schoolaxis-key: DEVICE_SECRET`
- Body:

```json
{
  "cardUid": "CARD_UID_FROM_READER",
  "eventType": "IN",
  "timestamp": 1798675200000,
  "nonce": "a-unique-random-string-at-least-16-chars"
}
```

`eventType` हे `IN` किंवा `OUT` असावे. Timestamp server च्या वेळेपासून 5 मिनिटांच्या आत असावा. प्रत्येक scan साठी नवा random nonce पाठवा. Repeated nonce `409 Duplicate attendance event` देईल. Device key TLS/HTTPS वरच पाठवा आणि नियमित rotate करा; device हरवला/बदलला तर जुना device disable करा.

## Card mapping

School portal मधील Student Profile किंवा Staff record मध्ये `rfidUid` field मध्ये कार्ड UID द्या. UID अचूक जुळल्यावरच attendance लागू होईल. ओळख न झालेल्या कार्डाची raw UID साठवली जात नाही; फक्त SHA-256 hash audit event साठवला जातो.

## Example test sender

`RFID_BRIDGE_PROTOCOL_MR.md` सोबतचा `rfid-send-example.cjs` script खालील environment variables वापरतो:

- `SCHOOLAXIS_RFID_URL`
- `SCHOOLAXIS_RFID_DEVICE_ID`
- `SCHOOLAXIS_RFID_DEVICE_KEY`
- `SCHOOLAXIS_RFID_CARD_UID`

चालवण्यापूर्वी वास्तविक reader vendor च्या integration layer मधून card UID मिळत असल्याची खात्री करा. Sample sender स्वतः hardware driver नाही.

## सुरक्षा व मर्यादा

- Webhook फक्त server-side attendance record तयार करतो; device clock योग्य असल्याची खात्री ठेवा.
- Hardware model / protocol न दिल्यामुळे थेट biometric SDK driver समाविष्ट नाही.
- Biometric templates किंवा fingerprints Firebase मध्ये upload करू नका. UID/token आधारित attendance bridge वापरा.
- Pilot मध्ये duplicate scans, reader offline, wrong card mapping, IN/OUT, device key revoke, power loss आणि clock drift test करा.
