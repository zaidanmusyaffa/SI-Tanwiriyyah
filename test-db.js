const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const app = initializeApp({
  projectId: "ai-studio-418fa334-684d-4ba1-8d13-0bdec82b6866"
});
const db = getFirestore();

async function run() {
  const c = await db.collection('students').get();
  console.log('Students:', c.size);
  const s = await db.collection('staff').get();
  console.log('Staff:', s.size);
  const a = await db.collection('assets').get();
  console.log('Assets:', a.size);
}
run().catch(console.error);
