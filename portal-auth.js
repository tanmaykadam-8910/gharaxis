import { auth, functions } from './firebase-init.js';
import { RecaptchaVerifier, signInWithPhoneNumber, signOut, signInWithCustomToken, onAuthStateChanged, setPersistence, browserLocalPersistence, browserSessionPersistence, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, reload, updateProfile } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js';

let recaptcha = null;
let confirmation = null;
let signedInPhone = '';
let otpPurpose = 'login';
const callMyAccount = httpsCallable(functions, 'getMyAccount');
const callSupport = httpsCallable(functions, 'getPublicSupportContact');
const callCreateOrder = httpsCallable(functions, 'createSubscriptionOrder');
const callVerifyPayment = httpsCallable(functions, 'verifySubscriptionPayment');
const callPasswordLogin = httpsCallable(functions, 'loginWithUsernamePassword');
const callSetPassword = httpsCallable(functions, 'setMyLoginPassword');
const callGetFamilyProfiles = httpsCallable(functions, 'getMyFamilyProfiles');
const callGetParentChildContext = httpsCallable(functions, 'getParentChildContext');
let authFlowBusy = false;
let familyProfilesCache = [];

const byId = (id) => document.getElementById(id);
function showMessage(text, isError = false) {
  const node = byId('authMessage');
  if (!node) return;
  node.textContent = text;
  node.className = `mt-3 text-xs ${isError ? 'text-rose-300' : 'text-emerald-300'}`;
}
function normalizePhone(value) {
  const input = String(value || '').trim().replace(/[\s()-]/g, '');
  if (/^[6-9]\d{9}$/.test(input)) return `+91${input}`;
  if (/^\+91[6-9]\d{9}$/.test(input)) return input;
  throw new Error('Enter a valid 10-digit Indian mobile number.');
}
function validateNewPassword(value) {
  return String(value || '').length >= 8 && String(value || '').length <= 72 && /[A-Za-z]/.test(value) && /\d/.test(value);
}

async function applyRememberMePersistence() {
  const keep = byId('rememberMe')?.checked !== false;
  await setPersistence(auth, keep ? browserLocalPersistence : browserSessionPersistence);
}
function showAuthOptions() {
  byId('authOptions')?.classList.remove('hidden');
  byId('emailVerifySection')?.classList.add('hidden');
  byId('familyPickerScreen')?.classList.add('hidden');
}
function showEmailVerification(user, message) {
  byId('authOptions')?.classList.add('hidden');
  byId('familyPickerScreen')?.classList.add('hidden');
  byId('emailVerifySection')?.classList.remove('hidden');
  const email = user?.email || byId('familyEmail')?.value || '';
  byId('emailVerifyMessage').textContent = message || `A verification link was sent to ${email}. Open that email, tap Verify, then return to this page.`;
}
function showFamilyPickerScreen(email, message = '') {
  byId('authOptions')?.classList.add('hidden');
  byId('emailVerifySection')?.classList.add('hidden');
  byId('familyPickerScreen')?.classList.remove('hidden');
  byId('familyAccountEmail').textContent = email || auth.currentUser?.email || '';
  byId('familyPickerMessage').textContent = message || 'Choose the student profile you want to open.';
}
function errorMessage(error, fallback) {
  const code = error?.code || '';
  const known = {
    'auth/invalid-credential': 'Email or password is incorrect. Check both and try again.',
    'auth/user-disabled': 'This email account is disabled. Contact the school office.',
    'auth/email-already-in-use': 'This email already has a School Axis account. Please log in instead.',
    'auth/operation-not-allowed': 'Email/Password sign-in is not enabled in Firebase Authentication yet.',
    'auth/weak-password': 'Choose a stronger password with at least 8 characters.',
    'auth/too-many-requests': 'Too many attempts. Please wait a while and try again.',
    'auth/network-request-failed': 'Network connection failed. Check your internet and try again.',
    'functions/failed-precondition': error?.message || 'Complete the required account verification first.',
    'functions/permission-denied': error?.message || 'This email is not linked to this student profile.'
  };
  return known[code] || error?.message || fallback;
}
async function loadFamilyProfiles() {
  const user = auth.currentUser;
  if (!user?.email) throw new Error('Please sign in with your parent email first.');
  await reload(user);
  await user.getIdToken(true);
  if (!user.emailVerified) {
    showEmailVerification(user, `Please verify ${user.email}. Open the verification email and then press “I have verified my email”.`);
    return;
  }
  showFamilyPickerScreen(user.email, 'Finding all connected schools, classes and siblings…');
  const result = await callGetFamilyProfiles();
  familyProfilesCache = Array.isArray(result.data?.profiles) ? result.data.profiles : [];
  showFamilyPickerScreen(user.email, familyProfilesCache.length
    ? `${familyProfilesCache.length} connected student profile${familyProfilesCache.length === 1 ? '' : 's'} found. Choose one to continue.`
    : 'No student profile is linked to this email yet. Ask the school office to enter this same address in the Parent Email field for each child.');
  const list = byId('familyProfilesList');
  list.replaceChildren();
  familyProfilesCache.forEach((profile) => {
    const card = document.createElement('div');
    card.className = 'rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3';
    const details = document.createElement('div');
    details.className = 'min-w-0 flex-1';
    const name = document.createElement('p');
    name.className = 'font-bold text-sm text-slate-900';
    name.textContent = profile.studentName || 'Student';
    const classLine = document.createElement('p');
    classLine.className = 'text-xs text-slate-600 mt-1';
    classLine.textContent = `${profile.classDiv || 'Class not set'}${profile.rollNo ? ` · Roll ${profile.rollNo}` : ''}${profile.grNo ? ` · GR ${profile.grNo}` : ''}`;
    const school = document.createElement('p');
    school.className = 'text-[11px] text-slate-500 mt-1';
    school.textContent = profile.schoolName || profile.schoolId;
    details.append(name, classLine, school);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white px-4 py-2 text-xs font-semibold';
    button.textContent = 'Open Profile';
    button.addEventListener('click', () => selectFamilyProfile(profile, button));
    card.append(details, button);
    list.append(card);
  });
}
async function selectFamilyProfile(profile, button) {
  if (button) { button.disabled = true; button.textContent = 'Opening…'; }
  authFlowBusy = true;
  showFamilyPickerScreen(auth.currentUser?.email, `Connecting ${profile.studentName || 'student'} to ${profile.schoolName || profile.schoolId}…`);
  try {
    await applyRememberMePersistence();
    const context = await callGetParentChildContext({ schoolId: profile.schoolId, studentRecordId: profile.studentRecordId });
    await signInWithCustomToken(auth, context.data.customToken);
    const account = await callMyAccount();
    window.completePortalLogin(account.data);
    showMessage('Family profile opened successfully.');
  } catch (error) {
    showFamilyPickerScreen(auth.currentUser?.email, errorMessage(error, 'Could not open this student profile. Please try again.'));
    if (button) { button.disabled = false; button.textContent = 'Try Again'; }
  } finally { authFlowBusy = false; }
}
async function emailFamilyLogin() {
  const button = byId('familyEmailLoginBtn');
  if (button) { button.disabled = true; button.textContent = 'Signing in…'; }
  authFlowBusy = true;
  try {
    const email = String(byId('familyEmail')?.value || '').trim().toLowerCase();
    const password = byId('familyPassword')?.value || '';
    if (!email || !password) throw new Error('Enter your parent email and password.');
    await applyRememberMePersistence();
    showMessage('Checking your email and password securely…');
    const credential = await signInWithEmailAndPassword(auth, email, password);
    byId('familyPassword').value = '';
    await reload(credential.user);
    if (!credential.user.emailVerified) {
      showEmailVerification(credential.user, `Your account is signed in, but ${email} is not verified yet. Verify the email first so we can safely display linked students.`);
    } else {
      showFamilyPickerScreen(email, 'Login successful. Finding your connected students…');
      await loadFamilyProfiles();
    }
  } catch (error) { showAuthOptions(); showMessage(errorMessage(error, 'Email login failed. Please try again.'), true); }
  finally { authFlowBusy = false; if (button) { button.disabled = false; button.textContent = 'Login with Email'; } }
}
async function registerFamilyEmail() {
  const button = byId('familyEmailRegisterBtn');
  if (button) { button.disabled = true; button.textContent = 'Creating account…'; }
  authFlowBusy = true;
  try {
    const email = String(byId('familyEmail')?.value || '').trim().toLowerCase();
    const password = byId('familyPassword')?.value || '';
    if (!email || !password) throw new Error('Enter an email address and create a password.');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) throw new Error('Use at least 8 characters with letters and numbers.');
    showMessage('Creating your secure parent account…');
    await applyRememberMePersistence();
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const parentName = String(byId('familyParentName')?.value || '').trim().slice(0, 100);
    if (parentName) await updateProfile(credential.user, { displayName: parentName });
    await sendEmailVerification(credential.user);
    byId('familyPassword').value = '';
    showEmailVerification(credential.user, `A verification link was sent to ${email}. Verify the address before connecting your children's profiles.`);
  } catch (error) { showAuthOptions(); showMessage(errorMessage(error, 'Could not create the parent account.'), true); }
  finally { authFlowBusy = false; if (button) { button.disabled = false; button.textContent = 'Create Parent Account'; } }
}
async function resendFamilyVerification() {
  try {
    const user = auth.currentUser;
    if (!user?.email) throw new Error('Sign in with your email and password first.');
    await sendEmailVerification(user);
    showEmailVerification(user, `A new verification email was sent to ${user.email}. Check your Inbox and Spam folders.`);
  } catch (error) { showMessage(errorMessage(error, 'Could not send verification email.'), true); }
}
async function checkFamilyVerification() {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('Please sign in again with your email and password.');
    await reload(user);
    await user.getIdToken(true);
    if (!user.emailVerified) throw new Error('Email is not verified yet. Open the link in your email, then try again.');
    await loadFamilyProfiles();
  } catch (error) { showEmailVerification(auth.currentUser, errorMessage(error, 'Could not verify this email yet.')); }
}
async function resetFamilyEmailPassword() {
  try {
    const email = String(byId('familyEmail')?.value || '').trim().toLowerCase();
    if (!email) throw new Error('Enter your email address first.');
    await sendPasswordResetEmail(auth, email);
    showMessage('Password reset email sent. Open the link in your inbox to choose a new password.');
  } catch (error) { showMessage(errorMessage(error, 'Could not send password reset email.'), true); }
}
async function restoreSavedSession(user) {
  if (!user || authFlowBusy) return;
  authFlowBusy = true;
  try {
    const token = await user.getIdTokenResult();
    if (token.claims.parentFamily === true && token.claims.schoolId) {
      const account = await callMyAccount();
      window.completePortalLogin(account.data);
      return;
    }
    if (token.claims.role && token.claims.schoolId && token.claims.role !== 'super_admin') {
      const account = await callMyAccount();
      window.completePortalLogin(account.data);
      return;
    }
    if (user.email) {
      await reload(user);
      if (!user.emailVerified) showEmailVerification(user);
      else await loadFamilyProfiles();
    }
  } catch (error) {
    showAuthOptions();
    showMessage(errorMessage(error, 'Could not restore the saved login. Please sign in again.'), true);
  } finally { authFlowBusy = false; }
}
async function ensureRecaptcha() {
  if (recaptcha) return;
  recaptcha = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'normal' });
  await recaptcha.render();
}
async function loadSupport() {
  try {
    const result = await callSupport();
    const phone = result.data?.dealerPhone || '';
    const link = byId('dealerContact');
    if (link) {
      link.textContent = phone ? `Contact Dealer: ${phone}` : 'Dealer contact is not configured yet.';
      if (phone) { link.href = `tel:${phone}`; link.classList.remove('hidden'); }
    }
  } catch (_) {
    const link = byId('dealerContact');
    if (link) link.textContent = 'Dealer contact is currently unavailable.';
  }
}
async function showPasswordReset(message) {
  byId('otpSection')?.classList.add('hidden');
  byId('resetPasswordSection')?.classList.remove('hidden');
  showMessage(message || 'Set a new password to continue.');
  byId('newLoginPassword')?.focus();
}
async function afterAuthenticatedLogin() {
  const user = auth.currentUser;
  if (!user) throw new Error('Login session was not created. Please try again.');
  const token = await user.getIdTokenResult(true);
  if (!['principal', 'teacher', 'student', 'parent', 'accountant', 'clerk', 'librarian', 'driver'].includes(token.claims.role) || !token.claims.schoolId) {
    throw new Error('This login is not assigned to an active School Axis school account. Contact your school administrator.');
  }
  if (token.claims.passwordChangeRequired === true) {
    await showPasswordReset('Your temporary password must be changed before you can continue.');
    return;
  }
  const response = await callMyAccount();
  window.completePortalLogin(response.data);
  showMessage('Login successful.');
}
async function sendOtp() {
  try {
    if (location.protocol === 'file:') throw new Error('Deploy the portal to HTTPS hosting first. OTP does not work from a local ZIP file.');
    await applyRememberMePersistence();
    signedInPhone = normalizePhone(byId('loginPhone').value);
    await ensureRecaptcha();
    confirmation = await signInWithPhoneNumber(auth, signedInPhone, recaptcha);
    byId('otpSection').classList.remove('hidden');
    showMessage(otpPurpose === 'reset' ? 'Password reset OTP sent. Enter the 6-digit code.' : 'Login OTP sent. Enter the 6-digit code.');
    byId('verifyOtp').focus();
  } catch (error) {
    showMessage(error.message || 'Could not send OTP. Check the phone number and try again.', true);
    if (recaptcha) { try { await recaptcha.clear(); } catch (_) {} recaptcha = null; }
  }
}
async function verifyOtp() {
  try {
    if (!confirmation) throw new Error('Please request an OTP first.');
    const code = byId('verifyOtp').value.trim();
    if (!/^\d{6}$/.test(code)) throw new Error('Enter the 6-digit OTP.');
    const credential = await confirmation.confirm(code);
    const token = await credential.user.getIdTokenResult(true);
    if (!['principal', 'teacher', 'student', 'parent', 'accountant', 'clerk', 'librarian', 'driver'].includes(token.claims.role) || !token.claims.schoolId) {
      showMessage('This phone is not assigned to an active School Axis account. Contact the dealer or school administrator.', true);
      await signOut(auth);
      return;
    }
    if (otpPurpose === 'reset' || token.claims.passwordChangeRequired === true) {
      await showPasswordReset(otpPurpose === 'reset' ? 'OTP verified. Set a new password for your account.' : 'Your temporary password must be changed before you can continue.');
      return;
    }
    const response = await callMyAccount();
    window.completePortalLogin(response.data);
    showMessage('Login successful.');
  } catch (error) {
    showMessage(error.message || 'OTP verification failed. Please try again.', true);
  }
}
async function loginWithUsernamePassword() {
  const button = byId('passwordLoginBtn');
  if (button) button.disabled = true;
  try {
    await applyRememberMePersistence();
    const loginId = byId('loginUsername').value.trim();
    const password = byId('loginPassword').value;
    if (!loginId || !password) throw new Error('Enter your Login ID and password.');
    const response = await callPasswordLogin({ loginId, password });
    await signInWithCustomToken(auth, response.data.customToken);
    byId('loginPassword').value = '';
    await afterAuthenticatedLogin();
  } catch (error) {
    showMessage(error.message || 'Login failed. Check your Login ID and password, or use mobile OTP.', true);
  } finally { if (button) button.disabled = false; }
}
async function saveNewPassword() {
  const button = byId('saveNewPasswordBtn');
  if (button) button.disabled = true;
  try {
    const a = byId('newLoginPassword').value;
    const b = byId('confirmLoginPassword').value;
    if (!validateNewPassword(a)) throw new Error('Use at least 8 characters, including letters and numbers.');
    if (a !== b) throw new Error('The new passwords do not match.');
    await callSetPassword({ newPassword: a });
    await auth.currentUser.getIdToken(true);
    byId('newLoginPassword').value = '';
    byId('confirmLoginPassword').value = '';
    const response = await callMyAccount();
    byId('resetPasswordSection')?.classList.add('hidden');
    window.completePortalLogin(response.data);
    showMessage('Password saved. You are now logged in.');
  } catch (error) { showMessage(error.message || 'Could not save password. Verify your mobile by OTP and try again.', true); }
  finally { if (button) button.disabled = false; }
}
function startPasswordReset() {
  otpPurpose = 'reset';
  byId('loginPhone')?.focus();
  byId('otpSection')?.classList.add('hidden');
  byId('resetPasswordSection')?.classList.add('hidden');
  confirmation = null;
  showMessage('Enter the registered mobile number below, send OTP, then set a new password.');
}

async function loadRazorpayScript() {
  if (window.Razorpay) return;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load the secure payment window.'));
    document.head.appendChild(script);
  });
}
async function startSubscriptionPayment(planId) {
  try {
    await loadRazorpayScript();
    const orderResponse = await callCreateOrder({ planId });
    const order = orderResponse.data;
    const checkout = new window.Razorpay({
      key: order.keyId, amount: order.amount, currency: order.currency,
      name: order.name, description: order.description, order_id: order.orderId,
      prefill: order.prefill, theme: { color: '#4f46e5' },
      handler: async (response) => {
        try {
          const verified = await callVerifyPayment(response);
          const expiry = verified.data.expiryAt ? new Date(verified.data.expiryAt).toLocaleDateString('en-IN') : 'updated';
          alert(`Payment verified by server. Subscription expiry: ${expiry}`);
          await refreshAccount();
        } catch (error) { alert(error.message || 'Payment verification is pending. Do not pay again yet; contact the dealer with the order ID.'); }
      },
      modal: { ondismiss: () => console.info('Checkout closed by user.') }
    });
    checkout.on('payment.failed', (event) => alert(event.error?.description || 'Payment failed. No subscription extension was made.'));
    checkout.open();
  } catch (error) { alert(error.message || 'Could not start payment.'); }
}
async function refreshAccount() {
  const response = await callMyAccount();
  window.completePortalLogin(response.data, true);
}

byId('sendOtpBtn')?.addEventListener('click', sendOtp);
byId('verifyOtpBtn')?.addEventListener('click', verifyOtp);
byId('passwordLoginBtn')?.addEventListener('click', loginWithUsernamePassword);
byId('saveNewPasswordBtn')?.addEventListener('click', saveNewPassword);
byId('forgotPasswordBtn')?.addEventListener('click', startPasswordReset);
byId('loginUsername')?.addEventListener('keydown', e => { if (e.key === 'Enter') loginWithUsernamePassword(); });
byId('loginPassword')?.addEventListener('keydown', e => { if (e.key === 'Enter') loginWithUsernamePassword(); });
byId('loginPhone')?.addEventListener('keydown', (event) => { if (event.key === 'Enter') sendOtp(); });
byId('verifyOtp')?.addEventListener('keydown', (event) => { if (event.key === 'Enter') verifyOtp(); });
byId('familyEmailLoginBtn')?.addEventListener('click', emailFamilyLogin);
byId('familyEmailRegisterBtn')?.addEventListener('click', registerFamilyEmail);
byId('familyForgotPasswordBtn')?.addEventListener('click', resetFamilyEmailPassword);
byId('resendEmailVerificationBtn')?.addEventListener('click', resendFamilyVerification);
byId('checkEmailVerifiedBtn')?.addEventListener('click', checkFamilyVerification);
byId('emailVerifyBackBtn')?.addEventListener('click', showAuthOptions);
byId('familyPickerSignOutBtn')?.addEventListener('click', async () => { await signOut(auth); familyProfilesCache = []; showAuthOptions(); showMessage('Signed out.'); });
byId('familyEmail')?.addEventListener('keydown', event => { if (event.key === 'Enter') emailFamilyLogin(); });
byId('familyPassword')?.addEventListener('keydown', event => { if (event.key === 'Enter') emailFamilyLogin(); });
window.switchFamilyChild = async () => {
  try {
    document.getElementById('portalApp')?.classList.add('hidden');
    document.getElementById('loginScreen')?.classList.remove('hidden');
    await loadFamilyProfiles();
  } catch (error) {
    showAuthOptions();
    showMessage(errorMessage(error, 'Could not load linked students.'), true);
  }
};
onAuthStateChanged(auth, (user) => { if (user && !authFlowBusy) restoreSavedSession(user); });
window.startSubscriptionPayment = startSubscriptionPayment;
window.portalSignOut = () => signOut(auth);
window.refreshPortalAccount = refreshAccount;
loadSupport();
