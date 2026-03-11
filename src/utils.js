import { customAlphabet } from "nanoid";

const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 6);

export function generateCode() {
  return nanoid();
}

export function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

export function getTimeOptions() {
  const options = [];
  for (let h = 8; h <= 15; h++) {
    for (let m = 0; m < 60; m += 30) {
      if (h === 15 && m > 0) break;
      const hour12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
      const ampm = h < 12 ? "am" : "pm";
      const label = `${hour12}:${m === 0 ? "00" : m}${ampm}`;
      const value = `${String(h).padStart(2, "0")}:${m === 0 ? "00" : m}`;
      options.push({ label, value });
    }
  }
  return options;
}

export function timeToMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime(value) {
  const [h, m] = value.split(":").map(Number);
  const hour12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  const ampm = h < 12 ? "am" : "pm";
  return `${hour12}:${m === 0 ? "00" : m}${ampm}`;
}

// Returns array of overlapping 30-min slots across all submissions
export function computeOverlapSlots(submissions) {
  if (!submissions || submissions.length < 2) return [];

  // Build a set of 30-min slots each person is free during
  const slotSets = submissions.map(s => {
    const slots = new Set();
    for (const w of (s.windows || [])) {
      let cur = timeToMinutes(w.from);
      const end = timeToMinutes(w.to);
      while (cur + 30 <= end) {
        slots.add(cur);
        cur += 30;
      }
    }
    return slots;
  });

  // Find slots where ALL people are free
  const [first, ...rest] = slotSets;
  const overlap = [];
  for (const slot of first) {
    if (rest.every(s => s.has(slot))) {
      overlap.push(slot);
    }
  }

  // Sort and return as formatted ranges
  overlap.sort((a, b) => a - b);
  return overlap.map(mins => {
    const fromH = Math.floor(mins / 60);
    const fromM = mins % 60;
    const toMins = mins + 30;
    const toH = Math.floor(toMins / 60);
    const toM = toMins % 60;
    const fmt = (h, m) => {
      const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
      const ampm = h < 12 ? "am" : "pm";
      return `${h12}:${m === 0 ? "00" : m}${ampm}`;
    };
    return `${fmt(fromH, fromM)} – ${fmt(toH, toM)}`;
  });
}

export function getName() {
  return localStorage.getItem("lunchwindow_name") || "";
}

export function setName(name) {
  localStorage.setItem("lunchwindow_name", name);
}
