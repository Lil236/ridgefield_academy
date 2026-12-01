import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAnalytics, isSupported } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js';
import { addDoc, collection, getFirestore, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBCp8Jjv08CyE7usFS6mc9SeJHe4OIT9QY',
  authDomain: 'ridgefield-academy.firebaseapp.com',
  projectId: 'ridgefield-academy',
  storageBucket: 'ridgefield-academy.firebasestorage.app',
  messagingSenderId: '223132129671',
  appId: '1:223132129671:web:2a0bd3331a0045b3831b22',
  measurementId: 'G-9S8SH8RGZ0'
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

isSupported().then(supported => {
  if (supported) getAnalytics(app);
}).catch(() => {});

document.querySelectorAll('[data-contact-form]').forEach(form => {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const status = form.querySelector('.form-status');
    const submitButton = form.querySelector('[type="submit"]');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    const type = form.dataset.contactForm || 'contact';

    if (data.website) {
      form.reset();
      if (status) status.textContent = 'Thank you. Your message has been sent to the school.';
      return;
    }
    delete data.website;

    if (status) status.textContent = 'Sending your message…';
    if (submitButton) submitButton.disabled = true;

    try {
      await addDoc(collection(db, 'enquiries'), {
        name: String(data.name || '').trim().slice(0, 120),
        email: String(data.email || '').trim().slice(0, 254),
        phone: String(data.phone || '').trim().slice(0, 40),
        subject: String(data.subject || '').trim().slice(0, 200),
        message: String(data.message || '').trim().slice(0, 5000),
        type,
        page: window.location.pathname,
        createdAt: serverTimestamp()
      });
      form.reset();
      if (status) status.textContent = 'Thank you. Your message has been sent to the school.';
    } catch (error) {
      console.error('Unable to send enquiry:', error);
      if (status) status.textContent = 'We could not send your message right now. Please try again shortly or contact the school directly.';
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
});
