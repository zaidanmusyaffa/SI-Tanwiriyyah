import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { invalidateCache } from './db-service';

export async function logActivity(
  moduleName: string,
  actionName: string,
  details: string,
  userName: string = 'System'
) {
  try {
    invalidateCache('activity_logs');
    await addDoc(collection(db, 'activity_logs'), {
      module: moduleName,
      action: actionName,
      details,
      userName,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
}
