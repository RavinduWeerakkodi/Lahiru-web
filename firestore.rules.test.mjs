// Run (needs Java): npx firebase-tools@13 emulators:exec --only firestore --project demo-lahiru "node --test firestore.rules.test.mjs"
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import {
  getFirestore, connectFirestoreEmulator, setLogLevel, doc, collection, query, orderBy, where,
  getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, serverTimestamp, increment,
} from 'firebase/firestore';

const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '').split(':');
assert.ok(host && port, 'Run this through the Firestore emulator, never against production');
setLogLevel('silent');

const projectId = 'demo-lahiru';
const apps = [];
const as = (uid) => {
  const app = initializeApp({ projectId }, uid || 'public');
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, host, Number(port), uid ? { mockUserToken: { sub: uid, email: 'ravindu@lahiruenterprises.com' } } : {});
  return db;
};
const ok = (p) => p;
const denied = (p) => assert.rejects(p, { code: 'permission-denied' });

// "Bearer owner" skips the rules, in the emulator only.
const seedUser = async (uid, role, permissions = []) => {
  const res = await fetch(`http://${host}:${port}/v1/projects/${projectId}/databases/(default)/documents/users/${uid}`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: {
      role: { stringValue: role },
      permissions: { arrayValue: { values: permissions.map((p) => ({ stringValue: p })) } },
    } }),
  });
  assert.equal(res.status, 200);
};

const today = new Date().toISOString().split('T')[0];
const visit = (device, by = 1) => ({ date: today, visitors: increment(by), devices: { [device]: increment(by) } });
const review = (over = {}) => ({ name: 'Nimal', business: '', location: 'Kandy', rating: 5, content: 'Good machine', createdAt: serverTimestamp(), isVisible: false, ...over });
const click = (over = {}) => ({
  createdAt: serverTimestamp(),
  source: { page: 'hero_section', device: 'mobile', referrer: 'Direct' },
  service: { type: 'Hero CTA' },
  customer: { language: 'en' },
  ...over,
});

let pub, admin, editor, usersEditor, stranger;
before(async () => {
  await seedUser('admin', 'admin');
  await seedUser('editor', 'editor', ['dashboard', 'reviews']);
  await seedUser('usersEditor', 'editor', ['users']);
  [pub, admin, editor, usersEditor, stranger] = [null, 'admin', 'editor', 'usersEditor', 'stranger'].map(as);
});
after(() => Promise.all(apps.map(deleteApp)));

test('visitors can count one visit at a time, today only', async () => {
  await ok(setDoc(doc(pub, 'daily_stats', today), visit('mobile'), { merge: true }));
  await ok(setDoc(doc(pub, 'daily_stats', today), visit('desktop'), { merge: true }));
  await denied(setDoc(doc(pub, 'daily_stats', today), visit('mobile', 50), { merge: true }));
  await denied(setDoc(doc(pub, 'daily_stats', '2020-01-01'), { ...visit('mobile'), date: '2020-01-01' }, { merge: true }));
  await denied(getDoc(doc(pub, 'daily_stats', today)));
});

test('visitors can record one valid visit and keep only that visit active', async () => {
  const start = (over = {}) => ({ startedAt: serverTimestamp(), lastActiveAt: serverTimestamp(), prev: '', device: 'mobile', browser: 'chrome', country: 'LK', whatsapp: 0, ...over });
  const visits = (db) => collection(db, 'visits');
  const added = await addDoc(visits(pub), start());
  await ok(addDoc(visits(pub), start({ prev: today, country: 'unknown', whatsapp: 1 })));
  for (const bad of [{ prev: 'x' }, { device: 'tv' }, { browser: '<b>' }, { country: 'Sri Lanka' }, { country: 5 }, { whatsapp: 50 }, { extra: 1 }, { startedAt: new Date(0) }]) {
    await denied(addDoc(visits(pub), start(bad)));
  }
  await ok(updateDoc(added, { lastActiveAt: serverTimestamp() }));
  await ok(updateDoc(added, { lastActiveAt: serverTimestamp(), whatsapp: increment(1) }));
  await denied(updateDoc(added, { lastActiveAt: serverTimestamp(), whatsapp: increment(5) }));
  await denied(updateDoc(added, { lastActiveAt: serverTimestamp(), whatsapp: increment(-1) }));
  await denied(updateDoc(added, { lastActiveAt: serverTimestamp(), country: 'US' }));
  await denied(getDocs(visits(pub)));
  await denied(getDocs(visits(stranger)));
  await denied(getDocs(visits(usersEditor)));
  assert.equal((await getDocs(visits(editor))).size, 2);
  await denied(deleteDoc(added));
  await denied(deleteDoc(doc(admin, 'visits', added.id))); // younger than 90 days
});

test('visitors can submit valid reviews and clicks only', async () => {
  await ok(addDoc(collection(pub, 'reviews'), review()));
  await denied(addDoc(collection(pub, 'reviews'), review({ rating: 9 })));
  await denied(addDoc(collection(pub, 'reviews'), review({ content: 'x'.repeat(2001) })));
  await denied(addDoc(collection(pub, 'reviews'), review({ role: 'admin' })));
  await ok(addDoc(collection(pub, 'inquiries'), click()));
  await denied(addDoc(collection(pub, 'inquiries'), click({ extra: 1 })));
  await denied(getDocs(collection(pub, 'inquiries')));
});

test('reviews stay private until approved', async () => {
  const approved = query(collection(pub, 'reviews'), where('isVisible', '==', true));
  await denied(addDoc(collection(pub, 'reviews'), review({ isVisible: true })));
  const added = await addDoc(collection(pub, 'reviews'), review({ name: 'Pending' }));
  await denied(getDoc(doc(pub, 'reviews', added.id)));
  await denied(getDocs(collection(pub, 'reviews')));
  assert.equal((await getDocs(approved)).size, 0);
  await denied(updateDoc(added, { isVisible: true }));
  await denied(updateDoc(doc(stranger, 'reviews', added.id), { isVisible: true }));

  const all = await getDocs(query(collection(editor, 'reviews'), orderBy('createdAt', 'desc')));
  assert.ok(all.docs.some((d) => d.id === added.id));
  await ok(updateDoc(doc(editor, 'reviews', added.id), { isVisible: true }));
  assert.deepEqual((await getDocs(approved)).docs.map((d) => d.id), [added.id]);
  await ok(updateDoc(doc(editor, 'reviews', added.id), { isVisible: false }));
  assert.equal((await getDocs(approved)).size, 0);
});

test('reviews publish at once only while automatic publishing is on', async () => {
  const setting = (db) => doc(db, 'settings', 'reviews');
  const visible = () => addDoc(collection(pub, 'reviews'), review({ isVisible: true }));
  await denied(setDoc(setting(pub), { autoPublish: true }));
  await denied(setDoc(setting(stranger), { autoPublish: true }));
  await denied(setDoc(setting(usersEditor), { autoPublish: true }));
  await denied(setDoc(setting(editor), { autoPublish: 'yes' }));
  await denied(visible());

  await ok(setDoc(setting(editor), { autoPublish: true }));
  assert.equal((await getDoc(setting(pub))).data().autoPublish, true);
  const added = await visible();
  await ok(getDoc(doc(pub, 'reviews', added.id)));
  await denied(addDoc(collection(pub, 'reviews'), review({ isVisible: true, rating: 9 })));
  await denied(updateDoc(added, { content: 'Changed' }));

  await ok(setDoc(setting(admin), { autoPublish: false }));
  await denied(visible());
  await ok(addDoc(collection(pub, 'reviews'), review()));
  await ok(deleteDoc(doc(admin, 'reviews', added.id)));
});

test('visitors can read settings but not change them', async () => {
  await ok(getDoc(doc(pub, 'settings', 'general')));
  await denied(setDoc(doc(pub, 'settings', 'general'), { whatsappNumber: '1' }));
});

test('a signed-up stranger with an admin email gets nothing', async () => {
  await ok(getDoc(doc(stranger, 'users', 'stranger')));
  await denied(setDoc(doc(stranger, 'users', 'stranger'), { role: 'admin' }));
  await denied(getDocs(collection(stranger, 'users')));
  await denied(getDocs(collection(stranger, 'inquiries')));
  await denied(setDoc(doc(stranger, 'settings', 'general'), { whatsappNumber: '1' }));
});

test('editors get their modules and cannot promote themselves', async () => {
  await ok(getDocs(collection(editor, 'inquiries')));
  await ok(getDocs(collection(editor, 'daily_stats')));
  await denied(setDoc(doc(editor, 'settings', 'general'), { whatsappNumber: '1' }));
  await ok(updateDoc(doc(editor, 'users', 'editor'), { displayName: 'Ed' }));
  await denied(updateDoc(doc(editor, 'users', 'editor'), { role: 'admin' }));
  await ok(getDocs(collection(usersEditor, 'users')));
  await denied(updateDoc(doc(usersEditor, 'users', 'usersEditor'), { role: 'admin' }));
});

test('admins can manage everything the panel needs', async () => {
  await ok(setDoc(doc(admin, 'settings', 'general'), { whatsappNumber: '94772227556' }));
  await ok(setDoc(doc(admin, 'users', 'new'), { role: 'editor', permissions: [] }));
  await ok(deleteDoc(doc(admin, 'users', 'new')));
  const added = await addDoc(collection(admin, 'reviews'), { name: 'A', rating: 5, comment: 'Hi', role: 'Customer', createdAt: serverTimestamp(), isVisible: true });
  await ok(updateDoc(added, { isVisible: false }));
  await ok(deleteDoc(added));
  const clicks = await getDocs(collection(admin, 'inquiries'));
  await ok(deleteDoc(clicks.docs[0].ref));
});
