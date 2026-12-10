// Spaced repetition (a simplified SM-2). Pure functions: no database, no clock of its own.

const RATINGS = ['again', 'hard', 'good', 'easy'];
const MIN_EASE = 1.3;

const toDay = (date) => date.toISOString().slice(0, 10);

function addDays(day, days) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return toDay(d);
}

// card: { reps, ease, intervalDays }. Returns the new schedule.
function schedule(card, rating, today) {
  let { reps = 0, ease = 2.5, intervalDays = 0 } = card;

  if (rating === 'again') {
    reps = 0;
    intervalDays = 0; // due again today
    ease = Math.max(MIN_EASE, ease - 0.2);
  } else if (rating === 'hard') {
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    ease = Math.max(MIN_EASE, ease - 0.15);
    reps += 1;
  } else if (rating === 'good') {
    intervalDays = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(intervalDays * ease);
    reps += 1;
  } else if (rating === 'easy') {
    intervalDays = reps === 0 ? 3 : Math.round(Math.max(intervalDays, 1) * ease * 1.3);
    ease += 0.15;
    reps += 1;
  } else {
    throw new Error(`Unknown rating "${rating}"`);
  }

  return {
    reps,
    ease: Math.round(ease * 100) / 100,
    intervalDays,
    dueAt: addDays(today, intervalDays),
    status: reps >= 4 ? 'mastered' : 'learning',
  };
}

// Current and longest streak from a list of active days (YYYY-MM-DD).
// A streak stays alive until the end of the day after the last activity.
function streaks(days, today) {
  const set = new Set(days);
  let longest = 0;
  let run = 0;
  [...set].sort().forEach((day, i, arr) => {
    run = i > 0 && addDays(arr[i - 1], 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
  });

  let cursor = set.has(today) ? today : addDays(today, -1);
  let current = 0;
  while (set.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }
  return { current, longest, activeToday: set.has(today) };
}

module.exports = { RATINGS, schedule, streaks, toDay, addDays };
