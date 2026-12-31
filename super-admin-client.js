import { auth, functions } from './firebase-init.js';
import { RecaptchaVerifier, signInWithPhoneNumber, signOut, signInWithCustomToken } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js';

const call = (name) => httpsCallable(functions, name);
const api = {
  getSettings: call('adminGetSettings'), saveSettings: call('adminSaveSettings'),
  saveSchool: call('adminSaveSchool'), listSchools: call('adminListSchools'),
  setSchoolStatus: call('adminSetSchoolStatus'), createSchoolUser: call('adminCreateSchoolUser'),
  listSchoolUsers: call('adminListSchoolUsers'), setUserActive: call('adminSetUserActive'),
  revokeSessions: call('adminRevokeUserSessions'), getSchoolOverview: call('adminGetSchoolOverview'),
  listSchoolData: call('adminListSchoolData'), saveSchoolRecord: call('adminSaveSchoolRecord'),
  deleteSchoolRecord: call('adminDeleteSchoolRecord'), getAuditLog: call('adminGetAuditLog'),
  loginWithPassword: call('loginWithUsernamePassword'), setMyPassword: call('setMyLoginPassword')
};
const el = (id) => document.getElementById(id);
let verifier = null;
let confirmation = null;
let currentPhone = '';
let detailSchoolId = '';
let detailCollection = '';
let detailRecordId = '';
let otpPurpose = 'login';
const DETAIL_COLLECTIONS = ['admissionInquiries','admissions','studentProfiles','certificates','feeStructures','feeInvoices','feePayments','expenses','attendance','examSchedules','hallTickets','examMarks','reportCards','timetables','homework','quizzes','notices','parentMessages','busRoutes','busLocations','staff','payroll','leaveRequests','libraryBooks','libraryLoans','inventoryItems','visitors','websitePages','galleryItems','jobOpenings','schoolRules'];
const text = (id, message, bad = false) => {
  const node = el(id); if (!node) return;
  node.textContent = message;
  node.className = `text-xs ${bad ? 'text-rose-300' : 'text-emerald-300'}`;
};
function authErrorHelp(error) {
  const code = String(error?.code || '').replace(/^auth\//, '');
  const map = {
    'operation-not-allowed': 'Phone OTP is OFF. Firebase Console → Authentication → Sign-in method → enable Phone.',
    'unauthorized-domain': 'This website domain is not authorized. Firebase Console → Authentication → Settings → Authorized domains → add the website hostname.',
    'captcha-check-failed': 'reCAPTCHA failed. Use the deployed HTTPS website, reload the page and try again.',
    'invalid-app-credential': 'Firebase app verification failed. Check the authorized domain and reCAPTCHA; do not open this page as a local file.',
    'missing-app-credential': 'reCAPTCHA verification is missing. Reload the HTTPS page and complete the reCAPTCHA box.',
    'invalid-phone-number': 'Enter a valid Indian mobile number with 10 digits or +91 followed by 10 digits.',
    'quota-exceeded': 'Firebase SMS quota is exhausted. Check project billing and SMS usage limits.',
    'too-many-requests': 'Firebase temporarily blocked OTP requests due to repeated attempts. Stop retrying and try later.',
    'network-request-failed': 'Network request failed. Check internet access, browser restrictions and try again.',
    'app-not-authorized': 'The Firebase API key/app is not authorized for this domain. Check Firebase project settings and API key restrictions.',
    'user-disabled': 'This Firebase user is disabled. Ask the system owner to check Authentication → Users.',
    'web-storage-unsupported': 'This browser blocks the storage needed by Firebase Authentication. Allow site storage or use another browser.',
    'internal-error': 'Firebase returned an internal verification error. Check the Firebase Web App config, HTTPS authorized domain, Phone provider, reCAPTCHA and browser network access. Do not keep requesting OTP repeatedly.',
    'invalid-verification-code': 'The OTP is incorrect. Enter the newest 6-digit code received by SMS.',
    'code-expired': 'This OTP has expired. Request a new code and use it promptly.',
    'session-expired': 'The verification session expired. Reload the page and request a new OTP.',
    'missing-phone-number': 'Enter the registered mobile number, including the +91 country code if needed.',
    'invalid-verification-id': 'The OTP session is no longer valid. Reload the page and request a new OTP.'
  };
  // Keep provider/internal stack details in the developer console only. Show users actionable help.
  if (!map[code]) console.warn('Super Admin authentication error:', code || 'unknown', error);
  return map[code] || 'OTP verification could not be completed. Check the registered +91 number, Firebase Phone sign-in, India SMS policy, authorized HTTPS domain, reCAPTCHA, billing and network connection.';
}
async function resetVerifier() {
  if (verifier) { try { await verifier.clear(); } catch (_) {} verifier = null; }
  const node = el('admin-recaptcha-container');
  if (node) node.replaceChildren();
}
function phone(value) {
  const v = String(value || '').trim().replace(/[\s()-]/g, '');
  if (/^[6-9]\d{9}$/.test(v)) return `+91${v}`;
  if (/^\+91[6-9]\d{9}$/.test(v)) return v;
  throw new Error('Enter a valid Indian mobile number.');
}
async function ensureVerifier() {
  if (verifier) return;
  verifier = new RecaptchaVerifier(auth, 'admin-recaptcha-container', { size: 'normal' });
  await verifier.render();
}
function showOwnerPasswordReset(message) {
  el('dashboard')?.classList.add('hidden');
  el('loginScreen')?.classList.remove('hidden');
  el('adminOtpLoginArea')?.classList.add('hidden');
  el('adminResetPasswordSection')?.classList.remove('hidden');
  text('adminAuthMessage', message || 'Set a new password to continue.');
  el('adminNewPassword')?.focus();
}

function setOwnerLoginProgress(message, visible = true) {
  const panel = el('adminLoginProgress');
  const label = el('adminLoginProgressText');
  if (label && message) label.textContent = message;
  if (panel) panel.classList.toggle('hidden', !visible);
}

function setOwnerLoginButtonBusy(busy) {
  const button = el('adminPasswordLoginBtn');
  const label = el('adminPasswordLoginBtnLabel');
  if (button) {
    button.disabled = busy;
    button.setAttribute('aria-busy', busy ? 'true' : 'false');
  }
  if (label) label.textContent = busy ? 'Signing in…' : 'Login';
}

function ownerLoginErrorMessage(error) {
  const code = String(error?.code || '').replace(/^functions\//, '').replace(/^auth\//, '');
  const friendly = {
    'unauthenticated': 'Login failed. Check that the username is tanmay and the temporary password is correct. If the password was already changed, use the new password or choose Forgot password.',
    'permission-denied': 'This account does not currently have Super Admin permission. Run the owner setup once for the registered mobile number.',
    'resource-exhausted': 'Too many login attempts. Wait 15 minutes before trying again.',
    'unavailable': 'School Axis authentication service is unavailable. Check your internet connection and try again.',
    'deadline-exceeded': 'The login request took too long. Check your internet connection and retry.',
    'internal': 'The server could not complete login. Check that Firebase Functions are deployed in asia-south1 and review the Firebase Functions logs.'
  };
  return friendly[code] || error?.message || 'Login could not be completed. Please try again or use mobile OTP.';
}

async function loginAdminWithPassword() {
  const button = el('adminPasswordLoginBtn');
  if (button?.disabled) return;
  setOwnerLoginButtonBusy(true);
  setOwnerLoginProgress('Step 1 of 3 — checking username and password…');
  text('adminAuthMessage', 'Please keep this page open while login is being checked.');
  try {
    const loginId = el('adminUsername')?.value.trim() || '';
    const password = el('adminPassword')?.value || '';
    if (!loginId || !password) throw new Error('Enter your owner username and password.');
    setOwnerLoginProgress('Step 1 of 3 — checking username and password…');
    const { data } = await api.loginWithPassword({ loginId, password });
    if (!data?.customToken) throw new Error('The server accepted the login request but did not return a secure session. Deploy the latest Firebase Functions and try again.');
    setOwnerLoginProgress('Step 2 of 3 — creating your secure admin session…');
    await signInWithCustomToken(auth, data.customToken);
    if (el('adminPassword')) el('adminPassword').value = '';
    setOwnerLoginProgress('Step 3 of 3 — verifying Super Admin permission and loading the dashboard…');
    const opened = await showDashboard(auth.currentUser);
    if (opened) {
      setOwnerLoginProgress('Login complete. Super Admin dashboard is ready.', false);
      text('adminAuthMessage', 'Login successful.');
    }
  } catch (error) {
    setOwnerLoginProgress('', false);
    text('adminAuthMessage', ownerLoginErrorMessage(error), true);
  } finally {
    setOwnerLoginButtonBusy(false);
  }
}

async function saveOwnerPassword() {
  const button = el('adminSavePasswordBtn');
  if (button) { button.disabled = true; button.textContent = 'Saving password…'; }
  setOwnerLoginProgress('Saving your new password securely…');
  text('adminAuthMessage', 'Please keep this page open while the new password is saved.');
  try {
    const password = el('adminNewPassword')?.value || '';
    const confirm = el('adminConfirmPassword')?.value || '';
    if (password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      throw new Error('Use at least 8 characters, including letters and numbers.');
    }
    if (password !== confirm) throw new Error('The new passwords do not match.');
    await api.setMyPassword({ newPassword: password });
    await auth.currentUser.getIdToken(true);
    el('adminNewPassword').value = '';
    el('adminConfirmPassword').value = '';
    el('adminResetPasswordSection')?.classList.add('hidden');
    await showDashboard(auth.currentUser);
  } catch (error) {
    setOwnerLoginProgress('', false);
    text('adminAuthMessage', error.message || 'Could not save the new password. Verify with your registered mobile OTP.', true);
  }
  finally { if (button) { button.disabled = false; button.textContent = 'Save Password & Continue'; } }
}

function openAdminOtp(purpose) {
  otpPurpose = purpose;
  confirmation = null;
  el('adminOtpLoginArea')?.classList.remove('hidden');
  el('adminOtpSection')?.classList.add('hidden');
  el('adminResetPasswordSection')?.classList.add('hidden');
  el('adminOtpHeading').textContent = purpose === 'reset' ? 'Forgot password — verify owner mobile by OTP' : 'Login with mobile OTP';
  el('adminSendOtpBtn').textContent = purpose === 'reset' ? 'Send Password Reset OTP' : 'Send OTP';
  text('adminAuthMessage', purpose === 'reset' ? 'Enter the mobile number already registered for the Super Admin account.' : 'Enter the registered Super Admin mobile number.');
  el('adminPhone')?.focus();
}

async function sendAdminOtp() {
  const button = el('adminSendOtpBtn');
  const idleLabel = otpPurpose === 'reset' ? 'Send Password Reset OTP' : 'Send OTP';
  if (button) { button.disabled = true; button.textContent = 'Sending OTP…'; }
  setOwnerLoginProgress('Preparing secure phone verification and requesting an OTP…');
  try {
    if (location.protocol === 'file:') throw new Error('Do not open this ZIP page directly. Deploy it to Firebase Hosting or another HTTPS website first.');
    currentPhone = phone(el('adminPhone')?.value);
    text('adminAuthMessage', `Preparing secure phone verification for ${currentPhone}...`);
    await resetVerifier();
    await ensureVerifier();
    setOwnerLoginProgress('reCAPTCHA passed. Requesting SMS from Firebase…');
    confirmation = await signInWithPhoneNumber(auth, currentPhone, verifier);
    el('adminOtpSection')?.classList.remove('hidden');
    setOwnerLoginProgress('', false);
    text('adminAuthMessage', `OTP request accepted for ${currentPhone}. Check SMS inbox and spam/blocked messages. Do not share the code.`);
    el('adminOtp')?.focus();
  } catch (error) {
    confirmation = null;
    setOwnerLoginProgress('', false);
    text('adminAuthMessage', authErrorHelp(error), true);
    await resetVerifier();
  } finally {
    if (button) { button.disabled = false; button.textContent = idleLabel; }
  }
}

async function showDashboard(user) {
  const token = await user.getIdTokenResult(true);
  if (token.claims.role !== 'super_admin') {
    await signOut(auth);
    el('dashboard')?.classList.add('hidden');
    el('loginScreen')?.classList.remove('hidden');
    el('adminRefreshClaimBtn')?.classList.remove('hidden');
    text('adminAuthMessage', 'Your login was verified, but this account is not assigned the Super Admin role. Run connect-super-admin.cmd once for the same registered +91 mobile number, then sign in again.', true);
    return false;
  }
  if (token.claims.passwordChangeRequired === true) {
    showOwnerPasswordReset('Your temporary password was accepted. Set a new password to finish first-time setup.');
    return false;
  }
  el('adminResetPasswordSection')?.classList.add('hidden');
  el('loginScreen')?.classList.add('hidden');
  el('dashboard')?.classList.remove('hidden');
  await loadSettings();
  await loadSchools();
  return true;
}
async function verifyAdminOtp() {
  const button = el('adminVerifyOtpBtn');
  if (button) { button.disabled = true; button.textContent = 'Verifying OTP…'; }
  setOwnerLoginProgress('Verifying your OTP and checking Super Admin access…');
  text('adminAuthMessage', 'Please keep this page open while OTP verification completes.');
  try {
    const code = String(el('adminOtp')?.value || '').trim();
    if (!confirmation || !/^\d{6}$/.test(code)) throw new Error('Enter the 6-digit OTP first.');
    const credential = await confirmation.confirm(code);
    const token = await credential.user.getIdTokenResult(true);
    if (token.claims.role !== 'super_admin') {
      await signOut(auth);
      throw new Error('This mobile number is not registered as the authorized Super Admin.');
    }
    if (otpPurpose === 'reset') {
      setOwnerLoginProgress('', false);
      showOwnerPasswordReset('Mobile OTP verified. Set a new password for the Super Admin account.');
      return;
    }
    await showDashboard(credential.user);
  } catch (error) {
    setOwnerLoginProgress('', false);
    text('adminAuthMessage', authErrorHelp(error), true);
  } finally {
    if (button) { button.disabled = false; button.textContent = 'Verify OTP'; }
  }
}
async function loadSettings() {
  try {
    const { data } = await api.getSettings();
    el('paymentKeyId').value = data.keyId || '';
    el('dealerPhone').value = data.dealerPhone || '';
    el('planSchoolMonthly').value = data.plans.school_monthly.amountRupees || 0;
    el('planSchoolYearly').value = data.plans.school_yearly.amountRupees || 0;
    el('planStudentMonthly').value = data.plans.student_monthly.amountRupees || 0;
    el('planStudentYearly').value = data.plans.student_yearly.amountRupees || 0;
  } catch (error) { text('paymentSettingsMessage', error.message || 'Could not load settings.', true); }
}
async function saveSettings() {
  const button = el('savePaymentSettingsBtn');
  button.disabled = true;
  try {
    const plans = {
      school_monthly: { amountRupees: Number(el('planSchoolMonthly').value || 0) },
      school_yearly: { amountRupees: Number(el('planSchoolYearly').value || 0) },
      student_monthly: { amountRupees: Number(el('planStudentMonthly').value || 0) },
      student_yearly: { amountRupees: Number(el('planStudentYearly').value || 0) }
    };
    await api.saveSettings({ keyId: el('paymentKeyId').value.trim(), dealerPhone: el('dealerPhone').value.trim(), plans });
    text('paymentSettingsMessage', 'Settings saved successfully. Razorpay Secret remains on the server.');
  } catch (error) { text('paymentSettingsMessage', error.message || 'Could not save settings.', true); }
  finally { button.disabled = false; }
}
function localDB() {
  try { return JSON.parse(localStorage.getItem('smartschool_erp_db_v3') || '{}'); } catch (_) { return {}; }
}
function saveLocalSchools(schools) {
  const db = localDB();
  db.schools = schools.map(s => ({
    id: s.id, name: s.name, principal: s.principal, principalId: s.principalId,
    principalPhone: s.principalPhone, phone: s.phone, email: s.email, website: s.website, address: s.address,
    divisions: s.divisions || [], expiry: s.expiry, status: s.status
  }));
  for (const key of ['teachers','students','attendance','mcqs','notices','leaves','videos','chats']) if (!Array.isArray(db[key])) db[key] = [];
  if (!db.chatSettings) db.chatSettings = {};
  localStorage.setItem('smartschool_erp_db_v3', JSON.stringify(db));
  window.renderSchools?.();
}
async function loadSchools() {
  try { const { data } = await api.listSchools(); saveLocalSchools(data.schools || []); }
  catch (error) { console.error(error); }
}
async function createSchoolUser() {
  const message = el('createUserMessage');
  const button = el('createSchoolUserBtn'); button.disabled = true;
  try {
    const payload = {
      schoolId: el('newUserSchoolId').value.trim(), role: el('newUserRole').value,
      name: el('newUserName').value.trim(), loginId: el('newUserLoginId').value.trim(),
      phone: el('newUserPhone').value.trim(), classDiv: el('newUserClassDiv').value.trim(), linkedStudentUid: el('newUserLinkedStudentUid')?.value.trim() || ''
    };
    const { data } = await api.createSchoolUser(payload);
    text('createUserMessage', `User account created. UID: ${data.uid}. Users can sign in by mobile OTP first, then set a username password in their own account.`);
    el('newUserName').value = ''; el('newUserLoginId').value = ''; el('newUserPhone').value = ''; el('newUserClassDiv').value = '';
  } catch (error) { text('createUserMessage', error.message || 'Could not create user.', true); }
  finally { button.disabled = false; }
}
async function loadSchoolUsers() {
  const schoolId = String(el('manageUsersSchoolId')?.value || '').trim().toUpperCase();
  const body = el('schoolUsersTable');
  if (!schoolId) { text('manageUsersMessage', 'Enter a School ID.', true); return; }
  body.replaceChildren();
  try {
    const { data } = await api.listSchoolUsers({ schoolId });
    for (const user of data.users || []) {
      const tr = document.createElement('tr');
      const values = [user.name, user.role, user.loginId, user.phone, user.active ? 'Active' : 'Disabled'];
      for (const value of values) {
        const td = document.createElement('td'); td.className = 'p-3'; td.textContent = value || ''; tr.appendChild(td);
      }
      const action = document.createElement('td'); action.className = 'p-3 whitespace-nowrap space-x-2';
      const toggle = document.createElement('button');
      toggle.className = 'rounded-lg px-2 py-1 bg-amber-500/20 text-amber-200';
      toggle.textContent = user.active ? 'Disable' : 'Activate';
      toggle.addEventListener('click', async () => {
        toggle.disabled = true;
        try { await api.setUserActive({ schoolId, uid: user.uid, active: !user.active }); await loadSchoolUsers(); }
        catch (error) { text('manageUsersMessage', error.message || 'Could not update account.', true); toggle.disabled = false; }
      });
      const revoke = document.createElement('button');
      revoke.className = 'rounded-lg px-2 py-1 bg-rose-500/20 text-rose-200';
      revoke.textContent = 'Revoke Sessions';
      revoke.addEventListener('click', async () => {
        if (!confirm(`Revoke active sessions for ${user.name || user.phone}? They must sign in again with OTP.`)) return;
        revoke.disabled = true;
        try { await api.revokeSessions({ schoolId, uid: user.uid }); text('manageUsersMessage', 'Sessions revoked. User must sign in again with OTP.'); }
        catch (error) { text('manageUsersMessage', error.message || 'Could not revoke sessions.', true); }
        finally { revoke.disabled = false; }
      });
      action.append(toggle, revoke); tr.appendChild(action); body.appendChild(tr);
    }
    text('manageUsersMessage', `${(data.users || []).length} account(s) loaded. Password hashes are server-only and are never available to view.`);
  } catch (error) { text('manageUsersMessage', error.message || 'Could not load accounts.', true); }
}

async function viewSchool(schoolId) {
  detailSchoolId = String(schoolId || '').trim().toUpperCase();
  if (!detailSchoolId) return;
  const panel = el('schoolDetailPanel');
  panel?.classList.remove('hidden');
  el('schoolDetailTitle').textContent = `School Details — ${detailSchoolId}`;
  el('schoolDetailMeta').textContent = 'Loading school profile, users and all module counts...';
  el('schoolDetailProfile').replaceChildren();
  el('schoolDetailCounts').replaceChildren();
  el('schoolDetailUsers').replaceChildren();
  el('schoolDetailDataRows').replaceChildren();
  el('schoolDetailRecordJson').value = '';
  el('schoolDetailRecordId').textContent = '';
  el('schoolDetailProfileJson').value = '';
  el('schoolDetailAudit').replaceChildren();
  const select = el('schoolDetailCollection');
  if (!select.options.length) DETAIL_COLLECTIONS.forEach(c => select.add(new Option(c, c)));
  try {
    const { data } = await api.getSchoolOverview({ schoolId: detailSchoolId });
    const p = data.profile || {};
    const editableProfile = {
      schoolId: detailSchoolId, name: p.name || '', principalName: p.principalName || '',
      principalLoginId: p.principalLoginId || '', principalPhone: p.principalPhone || '',
      contactPhone: p.contactPhone || p.principalPhone || '', email: p.email || '', website: p.website || '',
      address: p.address || '', divisions: p.divisions || [],
      subscriptionExpiryAt: Number(p.subscriptionExpiryAt) || 0, status: p.status || 'Active'
    };
    el('schoolDetailProfileJson').value = JSON.stringify(editableProfile, null, 2);
    el('schoolDetailProfileMessage').textContent = '';
    el('schoolDetailMeta').textContent = `School ID: ${detailSchoolId} · Status: ${p.status || 'Unknown'} · Data access is audit logged.`;
    const profileFields = [['Name',p.name],['Principal',p.principalName],['Principal mobile',p.principalPhone],['School phone',p.contactPhone],['Email',p.email],['Website',p.website],['Address',p.address],['Divisions',(p.divisions||[]).join(', ')],['Subscription expiry',p.subscriptionExpiryAt ? new Date(p.subscriptionExpiryAt).toLocaleDateString('en-IN') : 'Not set']];
    for (const [label,value] of profileFields) { const box=document.createElement('div'); box.className='bg-slate-900 rounded-lg p-3'; const l=document.createElement('div'); l.className='text-slate-400 text-[10px]'; l.textContent=label; const v=document.createElement('div'); v.className='font-semibold mt-1'; v.textContent=value || '—'; box.append(l,v); el('schoolDetailProfile').append(box); }
    for (const [collection,count] of Object.entries(data.counts||{})) { const box=document.createElement('div');box.className='bg-slate-900 border border-slate-700 rounded-lg p-3';const l=document.createElement('div');l.className='text-[10px] text-slate-400 break-all';l.textContent=collection;const v=document.createElement('div');v.className='font-bold text-lg';v.textContent=String(count);box.append(l,v);el('schoolDetailCounts').append(box); }
    for (const user of data.users||[]) {
      const tr=document.createElement('tr');
      for (const val of [user.name,user.role,user.phone,user.loginId,user.active?'Active':'Disabled', user.role==='student' && user.subscriptionExpiryAt ? new Date(user.subscriptionExpiryAt).toLocaleDateString('en-IN') : '—']) {const td=document.createElement('td');td.className='p-2';td.textContent=val||'—';tr.append(td);}
      const actions=document.createElement('td'); actions.className='p-2 whitespace-nowrap space-x-1';
      const toggle=document.createElement('button');toggle.type='button';toggle.className='rounded bg-amber-600 px-2 py-1';toggle.textContent=user.active?'Disable':'Activate';
      toggle.addEventListener('click',async()=>{try{await api.setUserActive({schoolId:detailSchoolId,uid:user.uid,active:!user.active});await viewSchool(detailSchoolId);}catch(err){el('schoolDetailMeta').textContent=err.message||'Could not update user.';}});
      const revoke=document.createElement('button');revoke.type='button';revoke.className='rounded bg-rose-700 px-2 py-1';revoke.textContent='Revoke sessions';
      revoke.addEventListener('click',async()=>{try{await api.revokeSessions({schoolId:detailSchoolId,uid:user.uid});el('schoolDetailMeta').textContent=`Sessions revoked for ${user.name}. They must sign in again with OTP.`;}catch(err){el('schoolDetailMeta').textContent=err.message||'Could not revoke sessions.';}});
      actions.append(toggle,revoke);tr.append(actions);el('schoolDetailUsers').append(tr);
    }
    await loadSchoolAuditLog();
    el('manageUsersSchoolId').value = detailSchoolId;
    el('schoolDetailCollection').value = 'studentProfiles';
    await loadSchoolDetailData();
    panel.scrollIntoView({behavior:'smooth',block:'start'});
  } catch (error) {
    el('schoolDetailMeta').textContent = error.message || 'Could not load school details.';
  }
}

async function loadSchoolDetailData() {
  detailCollection = el('schoolDetailCollection').value;
  el('schoolDetailDataRows').replaceChildren();
  el('schoolDetailDataMessage').textContent = 'Loading...';
  try {
    const { data } = await api.listSchoolData({ schoolId: detailSchoolId, collection: detailCollection });
    for (const record of data.records || []) {
      const tr=document.createElement('tr');
      const id=document.createElement('td'); id.className='p-2 font-mono'; id.textContent=record.id||'';
      const main=document.createElement('td'); main.className='p-2';
      const title=record.studentName||record.name||record.title||record.invoiceNo||record.applicationNo||record.employeeName||record.itemName||record.bookTitle||record.subject||record.routeName||record.id;
      main.textContent=String(title||'Record')+' · '+Object.entries(record).filter(([k,v])=>k!=='id'&&v!==undefined&&v!==null&&typeof v!=='object').slice(0,5).map(([k,v])=>`${k}: ${v}`).join(' | ');
      const actions=document.createElement('td');actions.className='p-2 whitespace-nowrap';
      const edit=document.createElement('button');edit.type='button';edit.className='bg-indigo-600 px-3 py-1 rounded-lg';edit.textContent='Edit';
      edit.addEventListener('click',()=>{ detailRecordId=record.id; const copy={...record};delete copy.id;el('schoolDetailRecordId').textContent=`Record ID: ${detailRecordId}`;el('schoolDetailRecordJson').value=JSON.stringify(copy,null,2); });
      actions.append(edit);tr.append(id,main,actions);el('schoolDetailDataRows').append(tr);
    }
    el('schoolDetailDataMessage').textContent = `${(data.records||[]).length} record(s) loaded${data.limited?' (latest 100 only)':''}.`;
  } catch(error) { el('schoolDetailDataMessage').textContent=error.message||'Could not load module records.'; }
}

async function saveSchoolDetailRecord() {
  try {
    const record=JSON.parse(el('schoolDetailRecordJson').value||'{}');
    if(!record || Array.isArray(record) || typeof record!=='object') throw new Error('Record must be a JSON object.');
    await api.saveSchoolRecord({schoolId:detailSchoolId,collection:detailCollection,recordId:detailRecordId,record});
    el('schoolDetailRecordJson').value=''; detailRecordId=''; el('schoolDetailRecordId').textContent='';
    el('schoolDetailDataMessage').textContent='Saved successfully.';
    await loadSchoolDetailData();
    await viewSchool(detailSchoolId);
  } catch(error) { el('schoolDetailDataMessage').textContent=error.message||'Could not save record.'; }
}

async function saveSchoolProfileFromDetail() {
  const message = el('schoolDetailProfileMessage');
  try {
    const p = JSON.parse(el('schoolDetailProfileJson').value || '{}');
    if (!p || Array.isArray(p) || typeof p !== 'object') throw new Error('Profile must be a JSON object.');
    if (String(p.schoolId || detailSchoolId).toUpperCase() !== detailSchoolId) throw new Error('School ID cannot be changed from View School.');
    if (!p.name || !p.principalName || !p.principalPhone) throw new Error('School name, Principal name and Principal mobile are required.');
    const expiryDate = Number(p.subscriptionExpiryAt) > 0 ? new Date(Number(p.subscriptionExpiryAt)).toISOString().slice(0,10) : '';
    await api.saveSchool({
      schoolId: detailSchoolId, name: String(p.name), principalName: String(p.principalName),
      principalLoginId: String(p.principalLoginId || ''), principalPhone: String(p.principalPhone),
      contactPhone: String(p.contactPhone || p.principalPhone), email: String(p.email || ''),
      website: String(p.website || ''), address: String(p.address || ''),
      divisions: Array.isArray(p.divisions) ? p.divisions : String(p.divisions || '').split(',').map(x=>x.trim()).filter(Boolean),
      expiryDate, status: p.status === 'Paused' ? 'Paused' : 'Active'
    });
    message.textContent = 'School profile updated successfully.';
    await viewSchool(detailSchoolId);
    await loadSchools();
  } catch (error) { message.textContent = error.message || 'Could not save school profile.'; }
}

async function loadSchoolAuditLog() {
  const box = el('schoolDetailAudit');
  box.replaceChildren();
  try {
    const { data } = await api.getAuditLog({ schoolId: detailSchoolId });
    for (const item of data.entries || []) {
      const row = document.createElement('div'); row.className = 'rounded bg-slate-900 p-2 border border-slate-700';
      const when = item.at ? new Date(item.at).toLocaleString('en-IN') : 'Time unavailable';
      row.textContent = `${when} · ${item.actorRole || 'user'} · ${item.action || 'event'} · ${item.collection || ''} · ${item.recordId || ''}`;
      box.append(row);
    }
    if (!(data.entries || []).length) box.textContent = 'No audit entries found.';
  } catch (error) { box.textContent = error.message || 'Could not load audit log.'; }
}

async function deleteSchoolDetailRecord() {
  if(!detailRecordId) { el('schoolDetailDataMessage').textContent='Select a record first.'; return; }
  if(!confirm('Delete the selected school record? This cannot be undone.')) return;
  try { await api.deleteSchoolRecord({schoolId:detailSchoolId,collection:detailCollection,recordId:detailRecordId}); detailRecordId='';el('schoolDetailRecordId').textContent='';el('schoolDetailRecordJson').value='';await loadSchoolDetailData();await viewSchool(detailSchoolId); }
  catch(error) { el('schoolDetailDataMessage').textContent=error.message||'Could not delete record.'; }
}

async function logoutAdmin() {
  await signOut(auth);
  confirmation = null;
  el('dashboard')?.classList.add('hidden');
  el('loginScreen')?.classList.remove('hidden');
}

window.saAdminSaveSchool = async (data) => {
  const payload = {
    schoolId: data.id, name: data.name, principalName: data.principal,
    principalLoginId: data.principalId, principalPhone: data.principalPhone,
    contactPhone: data.phone, email: data.email, website: data.website, address: data.address,
    divisions: data.divisions, expiryDate: data.expiry, status: data.status
  };
  const result = await api.saveSchool(payload);
  await loadSchools();
  return result.data;
};
window.saAdminSetSchoolStatus = async (schoolId, status) => {
  const result = await api.setSchoolStatus({ schoolId, status });
  await loadSchools();
  return result.data;
};
window.saAdminLogout = logoutAdmin;

el('adminPasswordLoginBtn')?.addEventListener('click', loginAdminWithPassword);
el('adminUsername')?.addEventListener('keydown', e => { if (e.key === 'Enter') loginAdminWithPassword(); });
el('adminPassword')?.addEventListener('keydown', e => { if (e.key === 'Enter') loginAdminWithPassword(); });
el('adminSavePasswordBtn')?.addEventListener('click', saveOwnerPassword);
el('adminOtpLoginToggle')?.addEventListener('click', () => openAdminOtp('login'));
el('adminForgotPasswordBtn')?.addEventListener('click', () => openAdminOtp('reset'));
el('adminSendOtpBtn')?.addEventListener('click', sendAdminOtp);
el('adminVerifyOtpBtn')?.addEventListener('click', verifyAdminOtp);
el('adminPhone')?.addEventListener('keydown', e => { if (e.key === 'Enter') sendAdminOtp(); });
el('adminPhone')?.addEventListener('input', () => { confirmation = null; el('adminOtpSection')?.classList.add('hidden'); });
el('adminOtp')?.addEventListener('keydown', e => { if (e.key === 'Enter') verifyAdminOtp(); });
el('adminRefreshClaimBtn')?.addEventListener('click', async () => {
  try { const user = auth.currentUser; if (!user) return text('adminAuthMessage', 'Sign in again with your owner mobile.', true); await showDashboard(user); }
  catch (error) { text('adminAuthMessage', error.message || 'Could not refresh owner access.', true); }
});
el('savePaymentSettingsBtn')?.addEventListener('click', saveSettings);
el('createSchoolUserBtn')?.addEventListener('click', createSchoolUser);
el('loadSchoolUsersBtn')?.addEventListener('click', loadSchoolUsers);
el('schoolDetailCollection')?.addEventListener('change', () => { detailRecordId=''; el('schoolDetailRecordJson').value=''; loadSchoolDetailData(); });
el('loadSchoolDetailDataBtn')?.addEventListener('click', loadSchoolDetailData);
el('saveSchoolDetailRecordBtn')?.addEventListener('click', saveSchoolDetailRecord);
el('saveSchoolProfileBtn')?.addEventListener('click', saveSchoolProfileFromDetail);
el('loadSchoolAuditBtn')?.addEventListener('click', loadSchoolAuditLog);
el('deleteSchoolDetailRecordBtn')?.addEventListener('click', deleteSchoolDetailRecord);
el('newSchoolDetailRecordBtn')?.addEventListener('click', () => { detailRecordId=''; el('schoolDetailRecordId').textContent='New record'; el('schoolDetailRecordJson').value='{}'; });
el('closeSchoolDetailBtn')?.addEventListener('click', () => el('schoolDetailPanel')?.classList.add('hidden'));
window.viewSchool = viewSchool;
window.addEventListener('load', () => {
  // Do not restore a Super Admin dashboard solely from local storage. A valid signed-in token is required.
  if (auth.currentUser) showDashboard(auth.currentUser).catch(() => {});
});
