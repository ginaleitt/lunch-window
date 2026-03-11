import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { generateCode, getTodayString } from "./utils";

// ── Groups ────────────────────────────────────────────────

function normalizeName(name) {
  return name.trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

export async function createGroup({ name }) {
  let code;
  let exists = true;

  // Ensure unique code
  while (exists) {
    code = generateCode();
    const snap = await getDocs(query(collection(db, "groups"), where("code", "==", code)));
    exists = !snap.empty;
  }

  const groupRef = doc(collection(db, "groups"));
  await setDoc(groupRef, {
    name: normalizedName,
    code,
    createdAt: serverTimestamp(),
    lastVisitedAt: getTodayString(),
  });

  return { id: groupRef.id, code };
}

export async function getGroupByCode(code) {
  const snap = await getDocs(
    query(collection(db, "groups"), where("code", "==", code.toUpperCase()))
  );
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  return { id: docSnap.id, ...docSnap.data() };
}

export async function touchGroupLastVisited(groupId) {
  const today = getTodayString();
  const ref = doc(db, "groups", groupId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const data = snap.data();
  // Only write if lastVisitedAt is not already today
  if (data.lastVisitedAt !== today) {
    await updateDoc(ref, { lastVisitedAt: today });
  }
}

// ── Submissions ───────────────────────────────────────────

export async function upsertSubmission(groupId, { name, windows, note }) {
  const today = getTodayString();
  // Use name+date as the document ID to ensure upsert behavior
  const normalizedName  = normalizeName(name);
  const submissionId = `${today}_${normalizedName.toLowerCase().replace(/\s+/g, "_")}`;
  const ref = doc(db, "groups", groupId, "submissions", submissionId);
  await setDoc(ref, {
    name,
    windows,
    note: note || "",
    date: today,
    submittedAt: serverTimestamp(),
  });
  return submissionId;
}

export async function getMySubmission(groupId, name) {
  const today = getTodayString();
  const normalizedName  = normalizeName(name);
  const submissionId = `${today}_${normalizedName.toLowerCase().replace(/\s+g/, "_")}`;
  const ref = doc(db, "groups", groupId, "submissions", submissionId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function deleteSubmission(groupId, name) {
  const today = getTodayString();
  const normalizedName  = normalizeName(name);
  const submissionId = `${today}_${normalizedName.toLowerCase().replace(/\s+g/, "_")}`;
  const ref = doc(db, "groups", groupId, "submissions", submissionId);
  await deleteDoc(ref);
}

export function subscribeToSubmissions(groupId, callback) {
  const today = getTodayString();
  const ref = collection(db, "groups", groupId, "submissions");
  const q = query(ref, where("date", "==", today));
  return onSnapshot(q, (snap) => {
    const submissions = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(submissions);
  });
}
