export const goals = ['General fitness', 'Weight loss', 'Fat loss', 'Muscle gain', 'Strength improvement', 'Lean physique', 'Body recomposition', 'Endurance improvement'];
export const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
export const elapsed = (a, b) => Math.round((Date.parse(b + 'T12:00Z') - Date.parse(a + 'T12:00Z')) / 86400000);
export const esc = v => String(v ?? '').replace(/[&<>"']/g, x => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[x]);
export const money = n => '₹' + Number(n).toLocaleString('en-IN');
const plans = [[30, 499, 'Starter'], [60, 999, 'Transformation'], [90, 1499, 'Ultimate']].map(([duration, price, name]) => ({
  duration,
  price,
  name,
  criteria: 'Meet the agreed performance or weight target and submit dated progress records for manual review.'
}));
export const fresh = () => ({
  name: '',
  age: 22,
  height: 170,
  weight: 72,
  target: 70,
  level: 'Beginner',
  experience: 'New to training',
  activity: 'Mostly seated',
  minutes: 25,
  days: ['Monday', 'Wednesday', 'Friday'],
  place: 'Home',
  limitations: '',
  goal: 'General fitness',
  onboard: false,
  logs: {},
  entries: [],
  photos: [],
  challenges: [],
  chat: [],
  extras: {},
  sessions: {},
  reminders: true
});
export const db = JSON.parse(localStorage.getItem('formline.v1') || 'null') || {
  users: {},
  active: '',
  plans,
  programs: {},
  equipment: {},
  tickets: []
};
export const user = () => db.users[db.active];
export function save() {
  localStorage.setItem('formline.v1', JSON.stringify(db));
}
export function demo() {
  if (!db.users.demo) {
    const p = fresh();
    Object.assign(p, {
      name: 'Alex Morgan',
      onboard: true,
      place: 'Gym',
      level: 'Intermediate',
      experience: 'Regular gym training',
      goal: 'Strength improvement',
      days: days.filter(x => x !== 'Sunday'),
      weight: 76,
      target: 75,
      minutes: 40
    });
    for (let i = 13; i > 0; i--) {
      if (i % 4 !== 0) p.logs[day(-i)] = {
        minutes: 22 + i % 5 * 4,
        sets: 4,
        completed: true
      };
    }
    p.entries = [{
      date: day(-14),
      weight: 77,
      strength: 8,
      endurance: 15
    }, {
      date: day(-7),
      weight: 76.5,
      strength: 9,
      endurance: 18
    }, {
      date: day(),
      weight: 76,
      strength: 10,
      endurance: 20
    }];
    db.users.demo = p;
  }
  db.active = 'demo';
  save();
}
export const activeChallenge = p => p.challenges.findLast(c => ['Active', 'Awaiting review', 'In dispute'].includes(c.status));
export function metric(p) {
  return /weight loss|fat loss/i.test(p.goal) ? ['Weight', 'kg', 'weight'] : /muscle|strength|recomposition/i.test(p.goal) ? ['Controlled repetitions', 'reps', 'strength'] : ['Comfortable activity', 'min', 'endurance'];
}
export function streak(p) {
  let count = 0;
  for (let i = p.logs[day()]?.completed ? 0 : 1; i < 366; i++) {
    const l = p.logs[day(-i)];
    if (l?.completed) count++;else if (!l?.rest) break;
  }
  return count;
}
