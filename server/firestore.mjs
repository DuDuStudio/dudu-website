import { FieldValue, Firestore } from '@google-cloud/firestore';
import { cohortCollection, cohortDimensions, cohortKey, historicalDimensions } from './cohort.mjs';

export const PENDING_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 10 * 60 * 1000;

const millis = (value) => value?.toMillis?.() ?? value?.getTime?.() ?? 0;

export function createFirestoreStore(
  db = new Firestore({ databaseId: process.env.FIRESTORE_DATABASE_ID || 'gigra-waitlist' }),
  now = Date.now,
) {
  const entries = db.collection('waitlist_entries');
  const cohorts = db.collection(cohortCollection);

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
        // TTL starts at the first millisecond outside the inclusive confirmation window.
        const expiresAt = active ? new Date(millis(current.expiresAt)) : new Date(time + PENDING_TTL_MS + 1);
        const createdAt = new Date(time);
        let attribution = {};
        if (!current) {
          const dimensions = cohortDimensions(createdAt.toISOString().slice(0, 10), entry.locale, entry.utm);
          const key = cohortKey(dimensions);
          const { date, locale, ...utm } = dimensions;
          attribution = {
            cohortDate: date, createdAt, cohortLocale: locale, cohortUtm: utm, cohortKey: key,
            cohortSubmissionCounted: true,
          };
          transaction.set(cohorts.doc(key), {
            ...dimensions,
            submissions: FieldValue.increment(1),
            confirmedWithin7d: FieldValue.increment(0),
          }, { merge: true });
        }
        transaction.set(ref, {
          ...current,
          ...entry,
          ...attribution,
          utm: current?.utm ?? entry.utm,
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
        if (entry.confirmedAt) return 'invalid';
        const elapsed = time - millis(entry.createdAt);
        const count = entry.cohortSubmissionCounted === true && !entry.cohortConfirmedCounted &&
          elapsed >= 0 && elapsed <= PENDING_TTL_MS;
        if (count) {
          // Older counted entries may predate the stored key.
          const key = entry.cohortKey ?? cohortKey(historicalDimensions(entry.cohortDate, entry.cohortLocale, entry.cohortUtm));
          transaction.update(cohorts.doc(key), { confirmedWithin7d: FieldValue.increment(1) });
        }
        transaction.update(snapshot.ref, {
          ...(count ? { cohortConfirmedCounted: true } : {}),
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
