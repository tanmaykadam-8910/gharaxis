'use strict';
const crypto = require('node:crypto');

async function main() {
  const endpoint = process.env.SCHOOLAXIS_RFID_URL;
  const deviceId = process.env.SCHOOLAXIS_RFID_DEVICE_ID;
  const deviceKey = process.env.SCHOOLAXIS_RFID_DEVICE_KEY;
  const cardUid = process.env.SCHOOLAXIS_RFID_CARD_UID;
  if (!endpoint || !deviceId || !deviceKey || !cardUid) {
    throw new Error('Set SCHOOLAXIS_RFID_URL, SCHOOLAXIS_RFID_DEVICE_ID, SCHOOLAXIS_RFID_DEVICE_KEY and SCHOOLAXIS_RFID_CARD_UID.');
  }
  const body = { cardUid, eventType: 'IN', timestamp: Date.now(), nonce: crypto.randomBytes(18).toString('base64url') };
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-schoolaxis-device': deviceId, 'x-schoolaxis-key': deviceKey },
    body: JSON.stringify(body)
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`RFID webhook returned ${response.status}: ${text}`);
  process.stdout.write(`${text}\n`);
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
