// School Axis Firebase bootstrap. Web config is public by design; never put service-account credentials here.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAnalytics, isSupported } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFunctions } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js';
import { getDatabase } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyDVpitfSSsttyUMI-3ssiFS94YoDdtEK9w',
  authDomain: 'schoolaxis8910.firebaseapp.com',
  databaseURL: 'https://schoolaxis8910-default-rtdb.firebaseio.com',
  projectId: 'schoolaxis8910',
  storageBucket: 'schoolaxis8910.firebasestorage.app',
  messagingSenderId: '267639961455',
  appId: '1:267639961455:web:a1b6ec9308ce9dca7b1a9a',
  measurementId: 'G-4WV9D6NM64'
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const functions = getFunctions(app, 'asia-south1');
export const database = getDatabase(app);
window.smartSchoolFirebase = app;
window.smartSchoolAuth = auth;
window.smartSchoolFunctions = functions;
window.smartSchoolDatabase = database;

isSupported().then((supported) => {
  if (supported) {
    window.smartSchoolAnalytics = getAnalytics(app);
    console.info('School Axis Firebase initialized; Analytics enabled.');
  }
}).catch((error) => console.warn('Analytics unavailable:', error));
