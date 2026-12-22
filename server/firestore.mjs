import { FieldValue, Firestore } from '@google-cloud/firestore';

export const PENDING_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 10 * 60 * 1000;

const millis = (value) => value?.toMillis?.() ?? value?.getTime?.() ?? 0;

export function createFirestoreStore(
  db = new Firestore({ databaseId: process.env.FIRESTORE_DATABASE_ID || 'gigra-waitlist' }),
  now = Date.now,
) {
  const entries = db.collection('waitlist_entries');

  return {
    async findByEmailHash(emailHash) {
      return (await entries.doc(emailHash).get()).data() ?? null;
    },

    createOrRefreshPending(emailHash, entry) {
      const ref = entries.doc(emailHash);
      return db.runTransaction(async (transaction) => {
        const current = (await transaction.get(ref)).data();
        const time = now();
        if (current?.status === 'confirmed') return null;
        if (current && time - millis(current.lastSendAttemptAt) < RESEND_COOLDOWN_MS) return null;

        const active = current?.status === 'pending' && millis(current.expiresAt) > time;
        const expiresAt = active ? new Date(millis(current.expiresAt)) : new Date(time + PENDING_TTL_MS);
        transaction.set(ref, {
          ...entry,
          status: 'pending',
          expiresAt,
          lastSendAttemptAt: new Date(time),
          confirmTokenHashes: [...(active ? current.confirmTokenHashes : []), entry.confirmTokenHash],
          unsubTokenHashes: [...(active ? current.unsubTokenHashes : []), entry.unsubTokenHash],
        });
        return expiresAt;
      });
    },

    confirmByTokenHash(hash) {
      const query = entries.where('confirmTokenHashes', 'array-contains', hash).limit(1);
      return db.runTransaction(async (transaction) => {
        const snapshot = (await transaction.get(query)).docs[0];
        const entry = snapshot?.data();
        if (entry?.status !== 'pending') return 'invalid';
        const time = now();
        if (millis(entry.expiresAt) <= time) return 'expired';
        transaction.update(snapshot.ref, {
          status: 'confirmed',
          confirmedAt: new Date(time),
          expiresAt: FieldValue.delete(),
          confirmTokenHash: FieldValue.delete(),
          confirmTokenHashes: FieldValue.delete(),
        });
        return 'confirmed';
      });
    },

    deleteByUnsubTokenHash(hash) {
      const query = entries.where('unsubTokenHashes', 'array-contains', hash).limit(1);
      return db.runTransaction(async (transaction) => {
        const snapshot = (await transaction.get(query)).docs[0];
        if (!snapshot) return false;
        transaction.delete(snapshot.ref);
        return true;
      });
    },
  };
}
