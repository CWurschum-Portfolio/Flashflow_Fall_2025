const fs = require('fs');
const path = require('path');

const IS_TEST = process.env.NODE_ENV === 'test';

if (IS_TEST) {
  // ---- Test stub: fake Firebase Admin so CI/Jest don't need secrets ----
  // Minimal Firestore API code expects: admin.firestore(), and
  // admin.firestore.FieldValue.serverTimestamp(), etc.
  const firestore = () => ({
    collection: () => ({
      doc: () => ({
        get: async () => ({ exists: false, data: () => null }),
        set: async () => undefined,
        update: async () => undefined,
        delete: async () => undefined,
      }),
      add: async () => ({ id: 'test-doc-id' }),
      where: () => ({ get: async () => ({ docs: [] }) }),
      orderBy: () => ({ get: async () => ({ docs: [] }) }),
      limit: () => ({ get: async () => ({ docs: [] }) }),
      get: async () => ({ docs: [] }),
    }),
    runTransaction: async (fn) =>
      fn({
        get: async () => ({ exists: false, data: () => null }),
        update: async () => undefined,
        set: async () => undefined,
      }),
  });
  // static props accessed like admin.firestore.FieldValue / Timestamp
  firestore.FieldValue = {
    serverTimestamp: () => new Date(),
    increment: (n) => ({ __op: 'increment', n }),
  };
  firestore.Timestamp = { now: () => new Date() };

  module.exports = {
    auth() {
      return {
        verifyIdToken: async () => ({ uid: 'test-user', email: 'test@example.com' }),
        getUser: async () => ({ uid: 'test-user', email: 'test@example.com' }),
      };
    },
    firestore,
  };
} else {
  // ---- Real Firebase for dev/prod ----
  const admin = require('firebase-admin');

  const keyPath = path.resolve(__dirname, '../serviceAccountKey.json');
  let serviceAccount = null;

  if (fs.existsSync(keyPath)) {
    serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
  }

  if (!serviceAccount) {
    throw new Error('Firebase credentials not found. Add backend/serviceAccountKey.json for local dev.');
  }

  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  }

  module.exports = admin;
}
