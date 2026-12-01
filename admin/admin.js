import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { collection, deleteDoc, doc, getDocs, getFirestore, limit, query, serverTimestamp, updateDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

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
const auth = getAuth(app);
const db = getFirestore(app);
const loginSection = document.querySelector('#admin-login');
const inboxSection = document.querySelector('#admin-inbox');
const loginForm = document.querySelector('#login-form');
const loginStatus = document.querySelector('#login-status');
const inboxStatus = document.querySelector('#inbox-status');
const list = document.querySelector('#enquiry-list');
const count = document.querySelector('#enquiry-count');
const searchInput = document.querySelector('#enquiry-search');
const filterSelect = document.querySelector('#enquiry-filter');
let enquiries = [];

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  loginStatus.textContent = 'Signing in…';
  try {
    await signInWithEmailAndPassword(auth, formData.get('email'), formData.get('password'));
    loginForm.reset();
  } catch (error) {
    console.error('Admin sign-in failed:', error);
    loginStatus.textContent = 'Sign-in failed. Check the account details and try again.';
  }
});

document.querySelector('#sign-out').addEventListener('click', () => signOut(auth));
document.querySelector('#refresh-enquiries').addEventListener('click', loadEnquiries);
searchInput.addEventListener('input', renderEnquiries);
filterSelect.addEventListener('change', renderEnquiries);

onAuthStateChanged(auth, user => {
  loginSection.hidden = Boolean(user);
  inboxSection.hidden = !user;
  if (user) loadEnquiries();
});

async function loadEnquiries() {
  inboxStatus.textContent = 'Loading enquiries…';
  list.replaceChildren();
  try {
    const result = await getDocs(query(collection(db, 'enquiries'), limit(200)));
    enquiries = result.docs
      .map(snapshot => ({ id: snapshot.id, ...snapshot.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    inboxStatus.textContent = '';
    renderEnquiries();
  } catch (error) {
    console.error('Unable to load enquiries:', error);
    inboxStatus.textContent = error.code === 'permission-denied'
      ? 'Firestore denied access. Add this signed-in user’s UID to the admin list in Firestore Rules, then publish the rules.'
      : error.code === 'failed-precondition'
        ? 'Firestore needs an index for this query. Use the link in the browser console error to create it, or contact the site developer.'
        : `Could not load messages (${error.code || 'unknown error'}). Check Firestore setup and browser connection.`;
  }
}

function renderEnquiries() {
  const term = searchInput.value.trim().toLowerCase();
  const filter = filterSelect.value;
  const filtered = enquiries.filter(item => {
    const state = item.archived ? 'archived' : item.read ? 'read' : 'new';
    const text = [item.name, item.email, item.phone, item.subject, item.message].join(' ').toLowerCase();
    return (filter === 'all' || filter === state) && text.includes(term);
  });

  count.textContent = `${filtered.length} message${filtered.length === 1 ? '' : 's'} shown · ${enquiries.filter(item => !item.read && !item.archived).length} new`;
  list.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement('p');
    empty.className = 'admin-empty';
    empty.textContent = enquiries.length ? 'No messages match these filters.' : 'No enquiries yet.';
    list.append(empty);
    return;
  }

  filtered.forEach(item => list.append(createCard(item)));
}

function createCard(item) {
  const card = document.createElement('article');
  card.className = `enquiry-card${!item.read && !item.archived ? ' is-new' : ''}${item.archived ? ' is-archived' : ''}`;

  const topline = document.createElement('div');
  topline.className = 'enquiry-topline';
  const heading = document.createElement('h2');
  heading.textContent = item.name || 'No name provided';
  const badge = document.createElement('span');
  badge.className = `enquiry-state${item.archived ? ' archived' : ''}`;
  badge.textContent = item.archived ? 'Archived' : item.read ? 'Read' : 'New';
  topline.append(heading, badge);

  const meta = document.createElement('p');
  meta.className = 'enquiry-meta';
  const email = document.createElement('a');
  email.href = `mailto:${encodeURIComponent(item.email || '')}`;
  email.textContent = item.email || 'No email provided';
  const received = item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString() : 'Date unavailable';
  meta.append(email, document.createTextNode(` · ${received} · ${item.type || 'enquiry'}`));
  if (item.phone) meta.append(document.createTextNode(` · ${item.phone}`));

  card.append(topline, meta);
  if (item.subject) {
    const subject = document.createElement('p');
    subject.className = 'enquiry-subject';
    subject.textContent = item.subject;
    card.append(subject);
  }
  const message = document.createElement('p');
  message.className = 'enquiry-message';
  message.textContent = item.message || '(No message)';
  card.append(message);

  const actions = document.createElement('div');
  actions.className = 'enquiry-actions';
  if (!item.archived) {
    actions.append(actionButton(item.read ? 'Mark new' : 'Mark read', () => updateEnquiry(item.id, { read: !item.read })));
    actions.append(actionButton('Archive', () => updateEnquiry(item.id, { archived: true, archivedAt: serverTimestamp() })));
  } else {
    actions.append(actionButton('Restore', () => updateEnquiry(item.id, { archived: false, archivedAt: null })));
  }
  actions.append(actionButton('Delete', () => deleteEnquiry(item.id), true));
  card.append(actions);
  return card;
}

function actionButton(label, handler, confirmDelete = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', () => {
    if (confirmDelete && !window.confirm('Permanently delete this enquiry?')) return;
    handler();
  });
  return button;
}

async function updateEnquiry(id, changes) {
  try {
    await updateDoc(doc(db, 'enquiries', id), changes);
    await loadEnquiries();
  } catch (error) {
    console.error('Unable to update enquiry:', error);
    inboxStatus.textContent = 'Could not update this message. Check the admin Firestore rules.';
  }
}

async function deleteEnquiry(id) {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
    await loadEnquiries();
  } catch (error) {
    console.error('Unable to delete enquiry:', error);
    inboxStatus.textContent = 'Could not delete this message. Check the admin Firestore rules.';
  }
}
