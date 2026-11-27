import { days } from './core.js';
export const goalNames = ['Lean and aesthetic physique', 'Strength and powerlifting', 'Muscle building and bodybuilding', 'Fat loss', 'Body recomposition', 'Endurance', 'General fitness'];
const aliases = {
  'Lean physique': 0,
  'Strength improvement': 1,
  'Muscle gain': 2,
  'Weight loss': 3,
  'Endurance improvement': 5
};
export const goalOf = p => goalNames[aliases[p.goal]] || p.goal || 'General fitness';
export const successOptions = ['Weight', 'Waist measurement', 'Lifting performance', 'Comfortable activity duration'];
export const restrictionGroups = [['Squats / loaded squats', /squat|deep knee bend/i, [4, 8, 14]], ['Knee loading', /knee|leg press|leg extension/i, [0, 4, 5, 8, 9, 11, 12, 14, 15]], ['Overhead / shoulder loading', /shoulder|overhead/i, [1, 2, 3, 6, 7, 10, 13]], ['Pressing', /push.?up|chest press|pressing/i, [2, 13]], ['Back loading', /spine|back pain|spinal/i, [0, 1, 4, 7, 8, 10, 14]], ['Walking / impact', /walk|treadmill|impact/i, [5, 12]], ['Arm loading', /elbow|wrist|curl/i, [1, 2, 3, 6, 7, 10, 13]]];
export function allowed(p, e) {
  if (!e) return false;
  const active = p.injuryState !== 'Recovered';
  const text = [active ? p.limitations : '', active ? p.discomfort : '', p.exerciseAdvice].filter(Boolean).join('; ');
  if ((p.blocked || []).includes(String(e.i))) return false;
  // An unrecognised instruction needs an explicit permitted-exercise selection.
  for (const clause of text.split(/[;,\n]|\band\b/i).map(s => s.trim()).filter(Boolean)) {
    const groups = restrictionGroups.filter(([, rx]) => rx.test(clause));
    if (groups.some(([,, ids]) => ids.includes(e.i))) return false;
    if (!groups.length && !(p.cleared || []).includes(String(e.i))) return false;
  }
  return true;
}
export function calories(p) {
  if (!p.age || p.age < 18 || p.nutritionContext !== 'Standard adult estimate') return {
    reason: 'Adult estimates require a confirmed standard adult context. A qualified professional should set targets for minors, pregnancy or medically managed nutrition.'
  };
  if (!['Male', 'Female'].includes(p.equation) || !(p.height > 0 && p.weight > 0)) return {
    reason: 'Add height, weight and an optional equation input to see an estimate.'
  };
  const base = {
    'Mostly seated': 1.4,
    'Moderately active': 1.55,
    'Very active': 1.75
  }[p.activity];
  if (!base) return {
    reason: 'Select usual daily movement to estimate maintenance.'
  };
  const training = p.days.length * p.minutes,
    factor = base + (training >= 150 ? .15 : training >= 60 ? .08 : 0);
  const rest = Math.round(10 * p.weight + 6.25 * p.height - 5 * p.age + (p.equation === 'Male' ? 5 : -161));
  if (rest <= 0) return {
    reason: 'Review the starting measurements with a qualified professional.'
  };
  const maintenance = Math.round(rest * factor),
    g = goalOf(p),
    bounds = g === 'Fat loss' ? [.95, 1] : g.includes('bodybuilding') ? [1, 1.05] : [.98, 1.02];
  const records = (p.entries || []).filter(x => x.weight > 0).slice().sort((a, b) => a.date.localeCompare(b.date));
  const span = records.length ? Date.parse(records.at(-1).date) - Date.parse(records[0].date) : 0;
  let trend = 'Record weekly check-ins for at least three weeks before reviewing this range.';
  if (span >= 21 * 86400000 && new Set(records.map(x => Math.floor(Date.parse(x.date) / 604800000))).size >= 3) {
    const change = records.at(-1).weight - records[0].weight;
    trend = 'Recorded weight changed by ' + change.toFixed(1) + ' kg across ' + Math.round(span / 86400000) + ' days. ' + (g === 'Fat loss' && change > 0 ? 'Review routine and portions before reducing intake.' : g.includes('bodybuilding') && change < 0 ? 'Review recovery and sufficient food before increasing training.' : 'Review this trend alongside your chosen success measure before adjusting food.');
  }
  return {
    rest,
    maintenance,
    factor: factor.toFixed(2),
    base,
    training,
    range: bounds.map(n => Math.round(maintenance * n)).join('–'),
    trend
  };
}
export const defaultZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
export const minutes = t => {
  const [h, m] = String(t).split(':').map(Number);
  return h * 60 + m;
};
export const hhmm = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
export const timeLabel = t => {
  const n = minutes(t);
  return (Math.floor(n / 60) % 12 || 12) + ':' + String(n % 60).padStart(2, '0') + (n < 720 ? ' AM' : ' PM');
};
export function fitsWindow(from,to,start,length) {
  return [from,to,start].every(t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) &&
    minutes(start)>=minutes(from) && minutes(start)+Number(length)<=minutes(to);
}
export function reminderChoice(p,slot) {
  if(Object.hasOwn(slot,'notifyTime'))return {time:slot.notifyTime,previous:slot.previousDay===true};
  if(p.lead==null || p.lead==='Off'||!slot.start)return {time:'',previous:false};
  const n=minutes(slot.start)-Number(p.lead);
  return {time:hhmm((1440+n)%1440),previous:n<0};
}
export function reminderEpoch(p,date,s){
  const choice=reminderChoice(p,s);
  return choice.time?epoch(choice.previous?shiftDate(date,-1):date,choice.time,p.zone):NaN;
}
export function localParts(time, zone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(time).map(v => [v.type, v.value]));
  return {
    date: parts.year + '-' + parts.month + '-' + parts.day,
    time: parts.hour + ':' + parts.minute
  };
}
export const shiftDate = (date, n) => new Date(Date.parse(date + 'T12:00Z') + n * 86400000).toISOString().slice(0, 10);
export function scheduledSlot(p, date) {
  if (Object.hasOwn(p.exceptions || {}, date)) return p.exceptions[date];
  const name = days[new Date(date + 'T12:00Z').getUTCDay()];
  return p.days.includes(name) ? p.windows?.[name] : null;
}
export function epoch(date, time, zone) {
  const target = Date.parse(date + 'T' + time + ':00Z');
  let t = target;
  for (let i = 0; i < 4; i++) {
    const part = localParts(t, zone);
    const diff = target - Date.parse(part.date + 'T' + part.time + ':00Z');
    if (!diff) return t;
    t += diff;
  }
  return NaN;
}
export function due(p, now = Date.now()) {
  if (!p.reminders || !p.zone) return null;
  const today = localParts(now, p.zone).date;
  for (const date of [today, shiftDate(today, 1)]) {
    const s = scheduledSlot(p, date);
    if (!s) continue;
    const choice=reminderChoice(p,s);
    if(!choice.time)continue;
    const key = [date, s.start, p.zone, Object.hasOwn(s,'notifyTime')?choice.time+'-'+choice.previous:p.lead].join('|'),
      state = p.alerts?.[key];
    const at = state?.snooze || reminderEpoch(p,date,s);
    if (!state?.done && now >= at && now < at + 60000) return {
      key,
      date,
      start: s.start
    };
  }
  return null;
}
export function mergeWatch(p, date, readings) {
  const w = p.watch;
  if (!w?.connected) return;
  const snapshot = {};
  const log = p.logs[date] ??= {};
  for (const k of w.permissions) {
    const value = Number(readings[k]);
    if (!Number.isFinite(value) || value < 0) continue;
    snapshot[k] = value;
    if (k === 'minutes') log.manualMinutes ??= log.minutes || 0;
    // Both sources represent daily totals. Do not add overlapping activity.
    if (k !== 'activeCalories') log[k] = Math.max(log[k] || 0, value);
  }
  (w.records ??= {})[date] = snapshot;
  w.lastSync = new Date().toISOString();
}
