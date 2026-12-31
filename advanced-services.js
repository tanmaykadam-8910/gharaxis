import { app, functions } from './firebase-init.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js';
import { getMessaging, getToken, onMessage } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging.js';

const call = (name) => httpsCallable(functions, name);
const $ = (id) => document.getElementById(id);
let account = null, roster = [], gpsWatch = null, gpsLastSent = 0, gpsPoll = null, quizData = null, quizSession = null, quizTimerInterval = null;
const notify = (message, bad = false) => {
  const el = $('advancedMessage'); if (!el) return;
  el.textContent = message; el.className = `text-xs rounded-lg p-3 ${bad ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`;
};
const roleAllowed = (...roles) => roles.includes(account?.role);
function setVisible(id, yes) { const el = $(id); if (el) el.classList.toggle('hidden', !yes); }
function showAccount(a) {
  account = a;
  if ($('consentSms')) $('consentSms').checked = a.notificationConsent?.sms === true;
  if ($('consentWhatsApp')) $('consentWhatsApp').checked = a.notificationConsent?.whatsapp === true;
  setVisible('advancedNotifyCard', roleAllowed('principal','teacher'));
  setVisible('advancedAttendanceCard', roleAllowed('principal','teacher'));
  setVisible('advancedFeesCard', roleAllowed('principal','accountant'));
  setVisible('advancedPayrollCard', roleAllowed('principal','accountant'));
  setVisible('advancedReportCard', roleAllowed('principal','teacher'));
  setVisible('advancedQuizCard', roleAllowed('student'));
  setVisible('advancedGpsDriverCard', roleAllowed('driver'));
  setVisible('advancedGpsViewerCard', roleAllowed('parent','student','principal'));
  setVisible('advancedMobileCard', true);
}
window.addEventListener('schoolaxis:account', (e) => showAccount(e.detail));
if (window.SchoolAxisAccount) showAccount(window.SchoolAxisAccount);

$('saveConsentBtn')?.addEventListener('click', async () => {
  try {
    const consent = (await call('updateNotificationConsent')({ sms: $('consentSms').checked, whatsapp: $('consentWhatsApp').checked })).data.consent;
    if (account) account.notificationConsent = consent;
    notify('Your communication choices have been saved.');
  } catch (e) { notify(e.message || 'Could not save communication choices.', true); }
});

$('enablePushBtn')?.addEventListener('click', async () => {
  try {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) throw new Error('Push notifications are not supported by this browser.');
    const cfg = (await call('getPushConfiguration')()).data;
    if (!cfg.pushEnabled || !cfg.vapidPublicKey) throw new Error('Super Admin must add the Firebase Web Push VAPID public key first.');
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('Notification permission was not granted.');
    const registration = await navigator.serviceWorker.register('./firebase-messaging-sw.js');
    const messaging = getMessaging(app);
    const token = await getToken(messaging, { vapidKey: cfg.vapidPublicKey, serviceWorkerRegistration: registration });
    if (!token) throw new Error('Could not register this device for notifications.');
    await call('registerWebPushToken')({ token });
    onMessage(messaging, (payload) => notify(`${payload.notification?.title || 'School Axis'}: ${payload.notification?.body || ''}`));
    notify('Push notifications enabled for this device.');
  } catch (e) { notify(e.message || 'Could not enable notifications.', true); }
});

$('sendAnnouncementBtn')?.addEventListener('click', async () => {
  try {
    const title = $('announcementTitle').value.trim(), body = $('announcementBody').value.trim();
    if (!title || !body) throw new Error('Enter a title and message.');
    const result = (await call('sendSchoolAnnouncement')({ title, body, targetRole: $('announcementAudience').value, classDiv: $('announcementClass').value.trim(), channel: $('announcementChannel').value })).data;
    notify(`Sent. Push: ${result.pushSent}, SMS: ${result.smsSent}, WhatsApp: ${result.whatsappSent}. Skipped without consent: ${result.skippedNoConsent}. ${result.errors?.length ? result.errors.slice(0,2).join(' | ') : ''}`);
  } catch (e) { notify(e.message || 'Announcement could not be sent.', true); }
});

$('loadAttendanceRosterBtn')?.addEventListener('click', async () => {
  try {
    const classDiv = $('bulkAttendanceClass').value.trim(); if (!classDiv) throw new Error('Enter a class and division.');
    const rows = (await call('schoolListRecords')({ collection: 'studentProfiles' })).data.records || [];
    roster = rows.filter(s => s.classDiv === classDiv && s.status !== 'Left');
    const box = $('bulkAttendanceRoster'); box.replaceChildren();
    if (!roster.length) throw new Error('No student profiles found for this class.');
    roster.forEach((s, i) => {
      const uid = s.studentUid || s.id; const row = document.createElement('label'); row.className = 'grid grid-cols-[1fr_130px] gap-2 items-center border rounded-lg p-2 text-xs';
      const name = document.createElement('span'); name.textContent = `${s.rollNo || i+1}. ${s.studentName || uid}`;
      const select = document.createElement('select'); select.dataset.uid = uid;
      ['Present','Absent','Late','Leave'].forEach(value => { const option = document.createElement('option'); option.value = value; option.textContent = value; select.append(option); });
      row.append(name, select); box.append(row);
    });
    $('bulkAttendanceSubmitBtn').classList.remove('hidden'); notify(`${roster.length} students loaded.`);
  } catch (e) { notify(e.message || 'Could not load class roster.', true); }
});
$('bulkAttendanceSubmitBtn')?.addEventListener('click', async () => {
  try {
    const statuses = {}; $('bulkAttendanceRoster').querySelectorAll('select[data-uid]').forEach(s => statuses[s.dataset.uid] = s.value);
    const result = (await call('schoolBulkMarkAttendance')({ classDiv: $('bulkAttendanceClass').value.trim(), date: $('bulkAttendanceDate').value, statuses })).data;
    notify(`Attendance saved for ${result.saved} students; ${result.absent} absent. Parent push notifications sent: ${result.parentPushSent}.`);
  } catch (e) { notify(e.message || 'Attendance could not be saved.', true); }
});

$('generateInvoicesBtn')?.addEventListener('click', async () => {
  try {
    const result = (await call('createFeeInvoicesForClass')({ classDiv: $('feeClass').value.trim(), academicYear: $('feeYear').value.trim(), installment: $('feeInstallment').value.trim(), dueDate: $('feeDueDate').value })).data;
    notify(`Generated ${result.created} invoices; skipped ${result.skipped} duplicates.`);
  } catch (e) { notify(e.message || 'Invoices could not be generated.', true); }
});
$('calculatePayrollBtn')?.addEventListener('click', async () => {
  try {
    const result = (await call('calculatePayrollForMonth')({ month: $('payrollMonth').value, workingDays: Number($('payrollWorkingDays').value) || undefined })).data;
    notify(`Payroll calculated for ${result.rows.length} staff for ${result.month}. Review all salary, deductions and leave figures before marking payments as Paid.`);
  } catch (e) { notify(e.message || 'Payroll calculation failed.', true); }
});
$('generateReportCardsBtn')?.addEventListener('click', async () => {
  try {
    const result = (await call('generateReportCardsForClass')({ classDiv: $('reportClass').value.trim(), examName: $('reportExam').value.trim(), term: $('reportTerm').value.trim(), academicYear: $('reportYear').value.trim() })).data;
    notify(`Generated ${result.generated} report cards. Check school/board grading rules before publishing.`);
  } catch (e) { notify(e.message || 'Report cards could not be generated.', true); }
});

$('loadQuizzesBtn')?.addEventListener('click', async () => {
  try {
    quizData = (await call('getPublishedQuizzes')()).data;
    const picker = $('quizGroupSelect'); picker.replaceChildren();
    const blank = document.createElement('option'); blank.value = ''; blank.textContent = 'Choose a quiz'; picker.append(blank);
    (quizData.groups || []).forEach((g) => { const o = document.createElement('option'); o.value = g.groupId; o.textContent = `${g.name} • ${g.subject || 'General'} • ${g.timeLimitMinutes} min`; picker.append(o); });
    $('startSelectedQuizBtn').classList.toggle('hidden', !(quizData.groups || []).length);
    $('studentQuizList').replaceChildren(); $('submitQuizBtn').classList.add('hidden'); $('quizTimer').textContent = '';
    if (!quizData.groups?.length) { notify('No published quizzes available for your class.'); return; }
    notify(`${quizData.groups.length} published quiz group(s) loaded. Choose one and start the timer.`);
  } catch (e) { notify(e.message || 'Could not load quiz.', true); }
});
$('startSelectedQuizBtn')?.addEventListener('click', async () => {
  try {
    const group = quizData?.groups?.find((g) => g.groupId === $('quizGroupSelect').value);
    if (!group) throw new Error('Choose a quiz first.');
    if (quizTimerInterval) clearInterval(quizTimerInterval);
    quizSession = (await call('startQuizSession')({ groupId: group.groupId, questionIds: group.questionIds })).data;
    const questions = quizData.quizzes.filter((q) => group.questionIds.includes(q.id));
    const box = $('studentQuizList'); box.replaceChildren();
    questions.forEach((q, index) => {
      const card = document.createElement('div'); card.className = 'border rounded-xl p-3 space-y-2';
      const title = document.createElement('div'); title.className = 'font-semibold text-sm'; title.textContent = `${index + 1}. ${q.title || q.subject || 'Quiz'} — ${q.subject || ''}`;
      const question = document.createElement('p'); question.className = 'text-sm'; question.textContent = q.question || '';
      const select = document.createElement('select'); select.dataset.qid = q.id;
      const blank = document.createElement('option'); blank.value = ''; blank.textContent = 'Choose answer'; select.append(blank);
      [['A',q.optionA],['B',q.optionB],['C',q.optionC],['D',q.optionD]].filter(x=>x[1]).forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=`${v}. ${t}`;select.append(o);});
      card.append(title, question, select); box.append(card);
    });
    $('submitQuizBtn').classList.remove('hidden'); $('startSelectedQuizBtn').classList.add('hidden'); $('loadQuizzesBtn').disabled = true;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((quizSession.expiresAt - Date.now()) / 1000));
      $('quizTimer').textContent = seconds > 0 ? `Time remaining: ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}` : 'Time ended. Submit now (15-second server grace window).';
      if (seconds === 0) { clearInterval(quizTimerInterval); $('studentQuizList').querySelectorAll('select').forEach(x => x.disabled = true); }
    };
    tick(); quizTimerInterval = setInterval(tick, 1000);
    notify(`Quiz started: ${quizSession.timeLimitMinutes} minutes for ${questions.length} questions.`);
  } catch (e) { notify(e.message || 'Could not start quiz.', true); }
});
$('submitQuizBtn')?.addEventListener('click', async () => {
  try {
    if (!quizSession?.sessionId) throw new Error('Start a quiz before submitting.');
    const answers = {}; $('studentQuizList').querySelectorAll('select[data-qid]').forEach(s => { if (s.value) answers[s.dataset.qid] = s.value; });
    const expected = $('studentQuizList').querySelectorAll('select[data-qid]').length;
    if (Object.keys(answers).length !== expected) throw new Error('Answer every question before submitting.');
    const result = (await call('submitQuizAttempt')({ sessionId: quizSession.sessionId, answers })).data;
    if (quizTimerInterval) clearInterval(quizTimerInterval); quizTimerInterval = null; quizSession = null;
    notify(`Quiz submitted. Score: ${result.score}/${result.maxScore} (${result.percentage}%).`);
    $('submitQuizBtn').classList.add('hidden'); $('startSelectedQuizBtn').classList.remove('hidden'); $('loadQuizzesBtn').disabled = false;
  } catch (e) { notify(e.message || 'Quiz could not be submitted.', true); }
});

$('startBusGpsBtn')?.addEventListener('click', () => {
  if (!navigator.geolocation) return notify('This device does not support GPS location.', true);
  const routeId = $('driverRouteId').value.trim(); if (!routeId) return notify('Enter the Bus Route record ID assigned to this driver.', true);
  if (gpsWatch !== null) return notify('GPS sharing is already running.');
  gpsWatch = navigator.geolocation.watchPosition(async (pos) => {
    const now = Date.now(); if (now - gpsLastSent < 15000) return; gpsLastSent = now;
    try { await call('driverUpdateLiveLocation')({ routeId, latitude: pos.coords.latitude, longitude: pos.coords.longitude, speedKmh: Math.max(0, (pos.coords.speed || 0) * 3.6) }); notify(`Live location updated at ${new Date().toLocaleTimeString()}. Keep this app open during the trip.`); }
    catch (e) { notify(e.message || 'Location update failed.', true); }
  }, (e) => notify(e.message || 'GPS permission denied.', true), { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
  notify('Live GPS sharing started. Do not close the app during the trip.');
});
$('stopBusGpsBtn')?.addEventListener('click', () => { if (gpsWatch !== null) navigator.geolocation.clearWatch(gpsWatch); gpsWatch = null; notify('Live GPS sharing stopped.'); });
$('viewBusGpsBtn')?.addEventListener('click', async () => {
  try { const routeId = $('viewerRouteId').value.trim(); if (!routeId) throw new Error('Enter your linked bus route ID.'); const r=(await call('getLiveBusLocation')({routeId})).data; $('busGpsResult').textContent = r.available ? `Bus ${r.location.busNumber} • ${r.location.latitude}, ${r.location.longitude} • Updated ${new Date(r.location.recordedAt).toLocaleTimeString()}` : r.message; }
  catch (e) { $('busGpsResult').textContent = e.message || 'Could not load bus location.'; }
});

// Register the current device for FCM after a successful OTP login.
$('tab-advanced')?.addEventListener('visibilitychange', () => {});
