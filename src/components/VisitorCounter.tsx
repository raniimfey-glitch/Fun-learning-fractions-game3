import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

const SESSION_KEY = 'raniimfey-fractions-visit-counted';
const COUNTER_PATH = 'metrics/visitors';

let inFlightPromise: Promise<number | null> | null = null;

async function syncVisitorCount(): Promise<number | null> {
  const ref = doc(db, 'metrics', 'visitors');
  let alreadyCounted = false;
  try {
    alreadyCounted = sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    alreadyCounted = false;
  }

  if (alreadyCounted) {
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const val = snap.data().count;
        return typeof val === 'number' && Number.isInteger(val) && val >= 0 ? val : null;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, COUNTER_PATH);
    }
  }

  try {
    const nextCount = await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        tx.set(ref, { count: 1, updatedAt: serverTimestamp() });
        return 1;
      }
      const raw = snap.data().count;
      const current = typeof raw === 'number' && Number.isInteger(raw) && raw >= 1 ? raw : 0;
      const next = current + 1;
      tx.update(ref, { count: next, updatedAt: serverTimestamp() });
      return next;
    });

    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore restricted sessionStorage errors
    }
    return nextCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COUNTER_PATH);
  }
}

export function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    if (!inFlightPromise) {
      inFlightPromise = syncVisitorCount().catch(() => null);
    }
    inFlightPromise.then((value) => {
      if (active && value !== null) {
        setCount(value);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (count === null) return null;

  return (
    <div className="inline-flex items-center justify-center gap-1.5 text-xs md:text-sm text-ink-muted mt-2">
      <Eye className="w-4 h-4 shrink-0 text-ink-muted" aria-hidden="true" />
      <span>
        إجمالي الزيارات:{' '}
        <strong dir="ltr" className="font-mono font-bold tabular-nums text-ink">
          {count.toLocaleString('en-US')}
        </strong>
      </span>
    </div>
  );
}
