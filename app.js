import { goalOf, allowed, calories, fitsWindow, hhmm, minutes, timeLabel, scheduledSlot, localParts, defaultZone, shiftDate } from './planning.js';
import { personalViews } from './personal.js';
import { devices } from './device.js';
import { exercises, sources } from './exercises.js';
import { days, day as hostDay, elapsed, esc, money, fresh, db, user, save, demo, activeChallenge, metric, streak } from './core.js';
const $ = s => document.querySelector(s),
  app = $('#app'),
  modal = $('#modal');
const paths = {
  home: 'M3 10 12 3l9 7v10h-6v-7H9v7H3z',
  workout: 'm4 8 4-4m8 16 4-4M3 12l9-9M12 21l9-9M8 8l8 8',
  scan: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6m4-3h10',
  coach: 'M3 4h18v13H9l-6 4z',
  challenge: 'M7 3h10v5q0 8-5 8T7 8zM7 6H3v3q0 4 5 4m9-7h4v3q0 4-5 4m-4 3v4m-4 1h8',
  progress: 'M3 3v18h18M6 15l5-6 4 3 6-8',
  profile: 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21q0-10 8-10t8 10',
  achievements: 'M7 3h10v8l-5 4-5-4zM9 14l-2 7 5-3 5 3-2-7',
  payments: 'M2 5h20v14H2zM2 9h20',
  refund: 'M3 10a9 9 0 1 1 2 9M3 4v6h6',
  settings: 'M4 6h16M4 12h16M4 18h16M9 3v6m7 0v6m-8 0v6',
  help: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m6-3q3-5 6 0 1 2-3 4v1m0 2v1',
  admin: 'M3 20h18M5 17V9h3v8m3 0V4h3v13m3 0v-6h3v6'
};
const labels = {
  home: 'Overview',
  workout: "Today’s workout",
  scan: 'Equipment scanner',
  coach: 'Fitness coach',
  challenge: 'Challenges',
  progress: 'Progress tracker',
  achievements: 'Achievements',
  profile: 'Profile',
  payments: 'Payment history',
  refund: 'Refund status',
  settings: 'Settings',
  help: 'Help & support',
  admin: 'Demo admin'
};
const icon = k => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[k] + '"/></svg>';
const brand = '<a class="brand" href="#home"><i></i>Arise</a>',
  link = (k, v = labels[k], cl = 'btn') => '<a class="' + cl + '" href="#' + k + '">' + v + '</a>',
  btn = (label, act, cl = '') => '<button type="button" class="' + cl + '" data-act="' + esc(act) + '">' + label + '</button>',
  card = (h, body) => '<section class="card"><h2>' + h + '</h2>' + body + '</section>',
  stat = (h, v, sub = '') => '<div class="card"><div class="kicker">' + h + '</div><div class="value">' + v + '</div><small class="muted">' + sub + '</small></div>',
  bar = n => '<div class="bar"><i style="width:' + Math.max(0, Math.min(n, 100)) + '%"></i></div>',
  line = (a, b) => '<div class="line"><span>' + a + '</span><strong>' + b + '</strong></div>',
  opt = (arr, val) => arr.map(x => '<option ' + (x === val ? 'selected' : '') + '>' + esc(x) + '</option>').join(''),
  field = (label, name, val = '', type = 'text', attrs = 'required') => '<label>' + label + '<input name="' + name + '" type="' + type + '" value="' + esc(val) + '" ' + attrs + '></label>',
  sel = (label, name, arr, val) => '<label>' + label + '<select name="' + name + '">' + opt(arr, val) + '</select></label>',
  form = (id, body, cta) => '<form data-form="' + id + '">' + body + '<div class="actions"><button class="primary">' + cta + '</button></div></form>',
  check = (txt, name) => '<label class="check"><input type="checkbox" name="' + name + '" required>' + txt + '</label>';
let draft = null,
  phase = 0,
  tmpPhotos = [],
  scanIdx = null,
  scanImage = '',
  authMode = '',
  noticeTimer,
  clock,
  chartPeriod = 7,
  waitingWorker;
const U = () => user(),
  route = () => location.hash.slice(1) || 'home',
  go = k => {
    if (route() === k) render();else location.hash = k;
  },
  notify = s => {
    clearTimeout(noticeTimer);
    $('#notice').textContent = s;
    noticeTimer = setTimeout(() => $('#notice').textContent = '', 3500);
  },
  show = (title, body) => {
    modal.innerHTML = '<header><h2>' + title + '</h2>' + btn('×', 'close') + '</header>' + body;
    if (!modal.open) modal.showModal();
  },
  close = () => modal.close(),
  plain = s => esc(s),
  persist = () => {
    save();
    render();
  };
const library = () => exercises.map((e, i) => ({
    ...e,
    ...db.programs[i],
    i
  })),
  gymList = () => library().filter(e => !['No equipment', 'Wall', 'Chair', 'None', 'Bodyweight'].includes(e.machine)).slice(0, 12);
const day = (n = 0) => U()?.zone ? shiftDate(localParts(Date.now(), U().zone).date, n) : hostDay(n);
const personal = personalViews({
  field,
  sel,
  line,
  btn,
  card,
  library
});
const device = devices({
  timingFields:personal.timingFields,
  U,
  db,
  save,
  render,
  notify,
  show,
  close,
  form,
  field,
  sel,
  btn,
  card,
  line
});
function available(p, e) {
  return allowed(p, e) && (e.i >= 12 || p.place === 'Gym' && (!p.available?.length || p.available.includes(String(e.i))));
}
const safeOptions = p => library().filter(e => available(p, e));
function lowImpact(p) {
  return p.level === 'Beginner' || Boolean(p.limitations.trim() && p.injuryState !== 'Recovered') || p.experience === 'New to training' || p.gentle;
}
function focus(p, date = day()) {
  if (!scheduled(p, date)) return 'Recovery day';
  if (lowImpact(p) && !goalOf(p).includes('Lean') && !goalOf(p).includes('powerlifting') && !goalOf(p).includes('bodybuilding')) return 'Movement foundations';
  if (goalOf(p).includes('bodybuilding')) return ['Upper-body volume', 'Lower-body volume', 'Full-body volume'][Math.max(0, p.days.indexOf(days[new Date(date + 'T12:00Z').getUTCDay()])) % 3];
  if (goalOf(p).includes('powerlifting')) return 'Strength practice';
  if (goalOf(p).includes('Lean') || goalOf(p) === 'Fat loss') return 'Strength and activity';
  if (goalOf(p) === 'Endurance') return 'Endurance training';
  const split = ['Upper body', 'Lower body', 'Full body'];
  return split[Math.max(0, p.days.indexOf(days[new Date(date + 'T12:00:00').getDay()])) % 3];
}
function scheduled(p, date) {
  if (p.windows) return Boolean(scheduledSlot(p, date));
  return p.days.includes(days[new Date(date + 'T12:00:00').getDay()]);
}
function routine(p, date = day()) {
  const dayIndex = new Date(date + 'T12:00:00').getDay(),
    label = focus(p, date);
  const atHome = p.place === 'Home';
  const pools = {
    'Upper-body volume': atHome ? [13, 15, 16] : [2, 1, 6, 10],
    'Lower-body volume': atHome ? [14, 15, 12] : [0, 9, 11, 8],
    'Full-body volume': atHome ? [13, 14, 12] : [10, 0, 2, 6],
    'Strength practice': atHome ? [13, 14, 16] : [2, 8, 10, 0],
    'Strength and activity': atHome ? [12, 13, 14, 15] : [5, 2, 10, 11],
    'Recovery day': [16, 12],
    'Movement foundations': [12, 13, 14, 16, 15],
    'Endurance training': atHome ? [12, 15, 16] : [5, 11, 12],
    'Upper body': atHome ? [13, 16, 15] : [1, 2, 6, 10],
    'Lower body': atHome ? [14, 12, 15] : [0, 9, 11, 8],
    'Full body': atHome ? [12, 14, 13, 15] : [10, 0, 2, 11]
  };
  let pool = pools[label];
  if (lowImpact(p) && label.endsWith('volume')) pool = label.startsWith('Upper') ? [13, 15, 16] : label.startsWith('Lower') ? [14, 12, 16] : [13, 14, 12];else if (lowImpact(p) && label !== 'Recovery day') pool = label === 'Strength and activity' ? [12, 13, 15, 16] : [13, 14, 12, 16];
  if (label === 'Strength practice' && p.lifts && !lowImpact(p)) {
    const terms = p.lifts.toLowerCase().split(/[,;]/).map(x => x.trim()).filter(Boolean);
    const selected = library().filter(e => terms.some(t => e.name.toLowerCase().includes(t))).map(e => e.i);
    pool = [...new Set([...selected, ...pool])];
  }
  let ids = pool.filter(i => available(p, library()[i]));
  if (!ids.length) ids = [12, 13, 14, 15, 16].filter(i => available(p, library()[i]));
  const n = Math.min(ids.length, p.minutes < 25 ? 2 : p.minutes < 40 ? 3 : 4);
  const count = Object.values(p.logs).filter(l => l.completed).length;
  const sets = label === 'Recovery day' || lowImpact(p) ? 1 : p.level === 'Advanced' ? 3 : 2;
  return [...Array.from({
    length: n
  }, (_, j) => ids[((label === 'Strength practice' ? 0 : dayIndex) + j) % ids.length]), ...(p.extras[date] || [])].filter(i => allowed(p, library()[i])).map(i => {
    const e = library()[i];
    return {
      ...e,
      sets: db.programs[i]?.sets || (i === 5 || i === 11 || i === 12 || i >= 15 ? 1 : sets + (p.comfortable && count >= 3 ? 1 : 0))
    };
  });
}
function targets(p) {
  const list = routine(p);
  return {
    steps: p.activity === 'Mostly seated' ? 3000 : 5000,
    minutes: scheduled(p, day()) ? Number(p.minutes) : 5,
    sets: list.reduce((n, e) => n + e.sets, 0),
    reps: list.reduce((n, e) => n + (/min/.test(e.reps) ? 0 : parseInt(e.reps) * e.sets), 0),
    pushups: list.filter(e => e.i === 13).reduce((n, e) => n + parseInt(e.reps) * e.sets, 0),
    squats: list.filter(e => [4, 8, 14].includes(e.i)).reduce((n, e) => n + parseInt(e.reps) * e.sets, 0),
    cardio: Math.min(p.minutes, 10)
  };
}
function goalView(p) {
  let l = p.logs[day()] || {},
    t = targets(p);
  return Object.entries(t).filter(([, v]) => v > 0).map(([k, v]) => '<div>' + line(k[0].toUpperCase() + k.slice(1), Number(l[k] || 0) + ' / ' + v) + bar((l[k] || 0) / v * 100) + '</div>').join('');
}
function activity(p) {
  let arr = Array.from({
      length: 7
    }, (_, i) => {
      const d = day((i - 6) * (chartPeriod / 7));
      let n = 0;
      for (let j = 0; j < chartPeriod / 7; j++) n += Number(p.logs[day((i - 6) * (chartPeriod / 7) - j)]?.minutes || 0);
      return {
        d,
        n
      };
    }),
    max = Math.max(1, ...arr.map(v => v.n));
  return '<div class="row"><small class="muted">Workout minutes</small>' + btn(chartPeriod === 7 ? '7 days ▾' : '28 days ▾', 'period', 'quiet') + '</div><div class="bars">' + arr.map(v => '<button aria-label="' + v.d + ', ' + v.n + ' minutes" data-act="bar:' + v.d + ':' + v.n + '" style="height:' + Math.max(4, v.n / max * 100) + '%"></button>').join('') + '</div><div class="axis">' + arr.map(v => '<span>' + v.d.slice(8) + '</span>').join('') + '</div>';
}
function transformation(p) {
  const c = activeChallenge(p) || p.challenges.at(-1),
    start = c?.startingWeight || p.entries[0]?.weight || p.weight;
  const current = c ? c.final ?? (c.key === 'weight' ? p.weight : p.entries.at(-1)?.[c.key]) ?? c.base : p.weight;
  const progress = c ? (current - c.base) / (c.target - c.base) * 100 : 0;
  return card('Transformation timeline', line('Starting → current weight', start + ' → ' + p.weight + ' kg') + (c ? line('Challenge days completed', Math.min(c.duration, c.previewEnd ? c.duration : elapsed(c.start, day())) + ' / ' + c.duration) + line('Agreed target progress', Math.min(100, Math.max(0, Math.round(progress))) + '%') + bar(progress) + line('Potential full refund', money(c.price)) + line('Verification', esc(c.status)) : link('challenge', 'Choose your challenge')) + line('Earned milestones', Object.values(p.logs).filter(l => l.completed).length + ' completed sessions'));
}
function home(p) {
  const c = activeChallenge(p),
    l = p.logs[day()] || {},
    pct = Math.min(100, Math.round((l.minutes || 0) / p.minutes * 100));
  return '<div class="hero"><div><div class="kicker">Today’s training</div><h2>' + focus(p).split(' ')[0] + '<br><em>' + focus(p).split(' ').slice(1).join(' ') + '.</em></h2><p>' + p.minutes + ' min &nbsp; / &nbsp; ' + esc(p.level) + ' &nbsp; / &nbsp; ' + esc(p.place) + '</p>' + link('workout', 'View workout', 'btn primary') + '</div></div><div class="stats">' + stat('Current weight', p.weight + ' <small>kg</small>', 'Target ' + p.target + ' kg') + stat('Workout streak', streak(p) + ' <small>days</small>', 'Completed training days') + stat('Today’s activity', Number(l.minutes || 0) + ' <small>min</small>', p.minutes + ' minute goal') + stat('Challenge', c ? Math.max(0, c.duration - elapsed(c.start, day())) + 'd' : 'Ready', 'days remaining' + (c ? ' · ' + money(c.price) : ' after enrollment')) + '</div><div class="split">' + card('Training activity', activity(p)) + card('Daily progress', '<div class="row"><div class="ring" style="--pct:' + pct + '%"><b>' + pct + '%</b></div><div>Workout duration<br><small class="muted">' + (l.minutes || 0) + ' of ' + p.minutes + ' minutes</small></div></div><div class="actions">' + btn('Log activity', 'log') + link('challenge', 'View challenge') + '</div>') + '</div>' + transformation(p) + card('Weekly plan', week(p)) + personal.schedule(p) + personal.energy(p) + personal.food(p);
}
function week(p) {
  return Array.from({
    length: 7
  }, (_, i) => {
    const d = day(i),
      wk = days[new Date(d + 'T12:00:00').getDay()];
    return line(i === 0 ? 'Today · ' + wk : wk, esc(focus(p, d)) + (scheduledSlot(p, d) ? ' · ' + timeLabel(scheduledSlot(p, d).start) : ''));
  }).join('');
}
function landing() {
  return '<div class="hero" style="min-height:clamp(390px,51vw,560px)"><div><div class="kicker">Personal training studio</div><h2>Train with<br><em>purpose.</em></h2><p>Your personal AI fitness trainer. Your transformation. Your reward.</p><div class="actions">' + btn('Explore demo', 'demo', 'primary') + btn('Create a profile', 'register') + '</div></div></div><div class="grid">' + card('Your workout', '<p>A weekly training plan shaped by your goals, schedule and equipment.</p>') + card('Scan your equipment', '<p>Confirm a gym machine and see how it fits into today’s session.</p>') + card('Earn your entry fee back', '<p>Choose an agreed target and take a transformation challenge through refund review.</p>') + '</div>' + btn('Sign in to an existing profile', 'login');
}
function auth(register) {
  authMode = register ? 'register' : 'login';
  show(register ? 'Create a demo profile' : 'Demo sign-in', '<p>Use a fictional identifier. This prototype keeps profiles on this browser.</p><div class="actions">' + ['Google', 'Phone OTP', 'Email'].map(x => btn(x, 'method:' + x)).join('') + '</div>');
}
function method(m) {
  show(m + ' · Demo Mode', form('auth', field(m === 'Phone OTP' ? 'Demo phone number' : 'Demo email', 'identifier', '', m === 'Phone OTP' ? 'tel' : 'email') + (m === 'Phone OTP' ? field('Simulated OTP · use 246810', 'proof', '', 'text', 'required pattern="246810"') : m === 'Email' ? field('Demo password · use arise', 'proof', '', 'password', 'required pattern="arise"') : '') + '<input type="hidden" name="method" value="' + m + '">', authMode === 'register' ? 'Continue registration' : 'Sign in'));
}
function onboarding() {
  if (!draft) {
    draft = structuredClone(U() || fresh());
    tmpPhotos = [...draft.photos];
  }
  const p = draft;
  const titles = ['What do you want to achieve?', 'Training preferences', 'Health and food preferences', 'Choose your workout times', 'Optional physique capture', 'Review your starting profile'];
  let body = '';
  if (phase === 0) body = personal.goal(p) + field('Name', 'name', p.name) + field('Age', 'age', p.age, 'number', 'min="1" max="120" required') + field('Height (cm)', 'height', p.height, 'number', 'min="30" max="260" required') + field('Current weight (kg)', 'weight', p.weight, 'number', 'min="1" step=".1" required') + field('Target weight (kg)', 'target', p.target, 'number', 'min="1" step=".1" required') + personal.baseline(p);
  if (phase === 1) body = sel('Current level', 'level', ['Beginner', 'Intermediate', 'Advanced'], p.level) + sel('Gym experience', 'experience', ['New to training', 'Some experience', 'Regular gym training'], p.experience) + sel('Ordinary daily movement at work or college', 'activity', ['Mostly seated', 'Moderately active', 'Very active'], p.activity) + sel('Workout location', 'place', ['Home', 'Gym'], p.place) + field('Session duration (minutes)', 'minutes', p.minutes, 'number', 'min="5" max="180" required') + field('Injuries or limitations (optional)', 'limitations', p.limitations, 'text', 'maxlength="160"') + field('Days you can commit each week', 'commit', p.commit || p.days.length, 'number', 'min="1" max="7" required');
  if (phase === 1) body += '<fieldset><legend>Choose your training days</legend>' + personal.checks('days', days.map(d => [d, d]), p.days) + '</fieldset><fieldset><legend>Available gym equipment</legend>' + personal.checks('available', gymList().map(e => [String(e.i), e.machine]), p.available) + '</fieldset><label class="check"><input type="checkbox" name="gentle" ' + (p.gentle ? 'checked' : '') + '>Prefer low-impact exercise</label>';
  if (phase === 2) body = personal.health(p) + personal.foodFields(p);
  if (phase === 3) body = personal.windows(p);
  if (phase === 4) body = photoUI(true);
  if (phase === 5) body = report(p) + personal.energy(p) + personal.food(p) + check('I confirm my profile and training preferences.', 'confirm');
  return card(titles[phase], '<div class="kicker">Assessment · Step ' + (phase + 1) + ' of 6</div>' + bar((phase + 1) / 6 * 100) + form('onboard', '<div class="fields">' + body + '</div>', phase === 5 ? 'Confirm fitness profile' : 'Continue') + (phase === 2 ? device.reports() : '') + (phase ? btn('Previous step', 'prev', 'quiet') : ''));
}
function report(p) {
  return personal.profileSummary(p) + personal.why(p) + line('Weight · target', esc(p.weight) + ' kg / ' + esc(p.target) + ' kg') + line('Level', esc(p.level)) + line('Focus', esc(p.goal)) + line('Movement restrictions', esc([p.injuryState, p.area, p.limitations, p.discomfort, p.exerciseAdvice].filter(Boolean).join(' · ') || 'None recorded')) + line('Starting intensity', p.level === 'Beginner' || p.limitations ? 'Easy, self-paced' : 'Comfortable, controlled effort') + line('Program', p.days.length + ' days/week · ' + esc(p.minutes) + ' min') + '<p>Recommendations use your reported experience and preferences. Photos are optional visual records.</p>' + week(p);
}
function photoUI(onboard = false) {
  const list = onboard ? tmpPhotos : U().photos;
  return '<p>Photos stay private in this browser. Anyone sharing its profile can access them.</p><label class="check"><input id="photoConsent" type="checkbox">I consent to saving selected photos on this device.</label><div class="fields">' + sel('Photo view', 'view', ['Front', 'Side', 'Back'], 'Front') + '<label>Choose a photo<input type="file" data-photo="gallery" accept="image/*"></label><label>Take a photo<input type="file" data-photo="camera" accept="image/*" capture="environment"></label></div><div class="grid">' + list.map((x, i) => '<figure><img class="photo" src="' + x.src + '" alt="' + esc(x.view) + ' progress"><figcaption>' + esc(x.date) + ' · ' + esc(x.view) + ' ' + btn('Delete', 'delphoto:' + i) + '</figcaption></figure>').join('') + '</div>';
}
const pictures = ['legpress', 'pulldown', 'chestpress', 'curl', 'squat', 'walk', 'curl', 'curl', 'squat', 'extension', 'row', 'bike', 'walk', 'press', 'squat', null, 'mobility'];
function guide(i) {
  const e = U() && routine(U()).find(x => x.i === i) || library()[i];
  return (pictures[i] ? '<img style="width:100%;max-height:195px" src="./assets/move-' + pictures[i] + '.svg" alt="Two positions for ' + esc(e.name) + '">' : '') + '<div class="row"><span class="chip">' + esc(e.muscle) + '</span><span class="chip">' + esc(e.difficulty) + '</span></div>' + line('Prescription', e.sets + ' × ' + esc(e.reps) + ' · ' + e.rest + 's rest') + line('Estimated duration', e.minutes + ' min') + '<p><b>Setup</b> · ' + esc(e.setup) + '</p><p><b>Position</b> · ' + esc(e.posture) + '</p><ol>' + e.steps.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol><p><b>Resistance</b> · ' + esc(e.resistance) + '</p><p><b>Common mistake</b> · ' + esc(e.mistake) + '</p><p><b>Safety</b> · ' + esc(e.safety) + '</p><p><b>Alternative</b> · ' + esc(safeOptions(U()).find(x => x.name === e.alternative)?.name || 'Skip this movement') + '</p><a href="' + e.source + '" target="_blank" rel="noopener">Technique reference</a>';
}
function secs(s) {
  return Math.max(0, Math.floor(s.ms / 1000 + (s.since ? (Date.now() - s.since) / 1000 : 0)));
}
function timer(n) {
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
}
function workout(p) {
  let s = p.sessions[day()],
    r = routine(p),
    l = p.logs[day()] || {},
    body = '';
  if (s && !s.done) {
    if (!allowed(p, library()[s.list[s.at]])) s.current = 0;
    s.list = s.list.slice(0, s.at).concat(s.list.slice(s.at).filter(i => allowed(p, library()[i])));
  }
  if (!s || s.done) {
    body = '<p>' + esc(focus(p)) + ' · ' + p.minutes + ' min</p>' + r.map(e => line(esc(e.name), btn('Guide', 'guide:' + e.i))).join('') + (s?.done ? '<div class="card celebrate"><h3>Workout complete</h3>' + s.sets + ' sets · ' + timer(secs(s)) + ' elapsed</div>' : r.length ? btn('Start workout', 'start', 'primary') : 'Skip this movement · no suitable exercises match the current restrictions.');
  } else {
    let e = routine(p).find(x => x.i === s.list[s.at]) || library()[s.list[s.at]];
    body = '<div class="kicker">Exercise ' + Math.min(s.at + 1, s.list.length) + ' / ' + s.list.length + '</div><h2>' + esc(e?.name || 'Session summary') + '</h2><div class="value" id="timer">' + timer(secs(s)) + '</div><p id="rest"></p>' + line('Sets logged', s.sets) + (e ? line('Current exercise', s.current + ' / ' + e.sets + ' sets · ' + esc(e.reps)) : '') + '<div class="actions">' + btn(s.since ? 'Pause' : 'Resume', 'pause') + (e ? btn('Log set', 'set', 'primary') + btn('Skip exercise', 'skip') + btn('Replace', 'replace') + btn('Guide', 'guide:' + e.i) : '') + btn('Complete workout', 'finish') + '</div>';
  }
  return personal.why(p) + (goalOf(p).includes('powerlifting') ? card('Lift practice', line('Selected lifts', esc(p.lifts || 'Choose familiar lifts in Profile')) + '<p>Track comfortable working sets in Progress. For lifts outside the guide library, use a qualified coach for technique.</p>') : '') + '<div class="split">' + card('Training session', body) + card('Daily targets', goalView(p) + btn('Update daily totals', 'log')) + '</div>' + card('Recovery', l.rest ? 'Rest day recorded.' : btn('Record a recovery day', 'restday'));
}
function scanner(p) {
  let e = scanIdx === null ? null : library()[scanIdx];
  return '<div class="split">' + card('Scan gym equipment', '<p>Use a machine photo or try the sample scan. Confirm the equipment before using its guide.</p><div class="fields"><label>Camera<input data-machine type="file" accept="image/*" capture="environment"></label><label>Upload equipment photo<input data-machine type="file" accept="image/*"></label></div>' + (scanImage ? '<img src="' + scanImage + '" class="photo" alt="Selected equipment">' : '') + btn('Try sample scan', 'sample', 'primary') + '<hr>' + form('machine', sel('Confirm machine type', 'machine', gymList().map(e => db.equipment[e.i] || e.machine), e ? db.equipment[e.i] || e.machine : ''), 'Show equipment guide')) + card(e ? esc(db.equipment[e.i] || e.machine) : 'Equipment guide', e && !allowed(p, e) ? '<p>This exercise conflicts with your recorded restrictions.</p>' + btn('Skip this movement', 'skipscan') : e ? '<p>Identification · manually confirmed in Demo Mode</p><div class="kicker">' + (routine(p).some(x => x.i === e.i) ? 'Matches today’s session' : 'Optional addition to today’s session') + '</div><h3>' + esc(e.name) + '</h3>' + guide(e.i) + btn('Add to today’s workout', 'add:' + e.i, 'primary') : '<p>Your confirmed exercise, setup instructions and training match appear here.</p>') + '</div>';
}
function coach(p) {
  return '<div class="card chat"><div class="kicker">Local demo coach</div><h2>Training conversation</h2><p>Ask about your session, equipment, alternatives or progress.</p>' + p.chat.map(x => '<div class="bubble ' + (x.me ? 'mine' : '') + '"><b>' + (x.me ? 'You' : 'Coach') + '</b><br>' + esc(x.text) + '</div>').join('') + '<div class="actions">' + ['What should I do today?', 'Alternative to squats?', 'How is my progress?', 'How do I use this machine?'].map((x, i) => btn(x, 'ask:' + i)).join('') + '</div>' + form('chat', '<label>Your question<input name="q" required maxlength="500"></label>', 'Send') + '</div>';
}
function reply(q) {
  let p = U(),
    e = routine(p)[0];
  const names = library().filter(v => q.toLowerCase().includes(v.machine.toLowerCase()) || q.toLowerCase().includes(v.name.toLowerCase()));
  let a = /pain|injur|dizz/i.test(q) ? 'Pause the session. A qualified clinician can help you choose suitable activity for your symptoms.' : /progress/i.test(q) ? 'You have ' + Object.values(p.logs).filter(x => x.completed).length + ' completed workouts and ' + p.entries.length + ' progress records. Review your dated entries in Progress tracker.' : /alternative|instead/i.test(q) ? 'For a squat alternative, open the Assisted squat guide, or choose seated mobility for a gentler session. Use Replace inside your workout.' : names.length ? names[0].name + ' · ' + names[0].setup + ' ' + names[0].safety : /machine|equipment/i.test(q) ? 'Open Equipment scanner, confirm the machine type and review its adjustment and movement guide.' : /today|workout|beginner|strength/i.test(q) ? 'Your plan focuses on ' + p.goal.toLowerCase() + '. Today is ' + focus(p).toLowerCase() + '. ' + (scheduled(p, day()) ? 'Start with ' + (e ? e.name : 'a rest break') + '.' : 'Choose rest or comfortable mobility.') : 'I can answer demo questions about today’s workout, equipment, alternatives and your recorded progress.';
  if (names.some(v => !allowed(p, v))) a = 'Skip this movement. It conflicts with your current restrictions.';else if (/alternative|instead/i.test(q)) a = e ? 'Available option: ' + e.name + '. Open its guide to check the movement.' : 'Skip this movement.';
  p.chat.push({
    me: true,
    text: q
  }, {
    text: a
  });
  persist();
}
function challenge(p) {
  const c = activeChallenge(p);
  if (c) return '<div class="grid">' + stat('Time remaining', Math.max(0, c.duration - elapsed(c.start, day())) + ' days', 'Started ' + c.start) + stat('Entry fee', money(c.price), 'Full potential refund') + stat('Status', esc(c.status), 'Manual review') + '</div>' + card(esc(c.name) + ' challenge', terms(c) + bar(elapsed(c.start, day()) / c.duration * 100) + link('refund', 'Open verification'));
  return card('Your transformation program', report(p)) + '<div class="grid">' + db.plans.map((v, i) => card(esc(v.name), '<div class="value">' + money(v.price) + '</div><p>' + v.duration + ' days · full entry fee eligible</p><p>' + esc(v.criteria) + '</p>' + btn('Review challenge', 'plan:' + i, 'primary'))).join('') + '</div>';
}
const terms = c => line('Agreed target', esc(c.metric) + ' · ' + c.base + ' → ' + c.target + ' ' + esc(c.unit)) + line('Duration / entry', c.duration + ' days / ' + money(c.price)) + '<p>' + esc(c.criteria) + '</p><p>After the challenge period, submit a final assessment and dated evidence. Approved claims receive the full entry fee. An unmet target retains the fee under these demo terms. You can dispute the decision. Photos alone do not establish eligibility.</p>';
let checkout;
function reviewPlan(i) {
  const p = U(),
    plan = db.plans[i],
    [m, unit, key] = metric(p);
  const baseline = key === 'weight' ? p.weight : p.entries.at(-1)?.[key] || 0;
  show('Agree your starting point', '<p>' + esc(plan.name) + ' · ' + plan.duration + ' days · ' + money(plan.price) + '</p>' + form('terms', '<input name="i" type="hidden" value="' + i + '">' + field('Starting ' + m + ' (' + unit + ')', 'base', baseline, 'number', 'min="0" step=".1" required') + field('Agreed target (' + unit + ')', 'target', key === 'weight' ? p.target : Number(baseline) + 1, 'number', 'min="0.1" step=".1" required') + '<p>Choose a comfortable individual goal. Recovery takes priority over a refund.</p>' + check('I confirm my starting profile and target.', 'confirm'), 'Review payment'));
}
function refund(p) {
  const c = activeChallenge(p) || p.challenges.at(-1);
  if (!c) return card('Refund verification', '<p>Choose a challenge to agree your target and refund terms.</p>' + link('challenge', 'Explore challenges'));
  let detail = terms(c) + line('Review status', esc(c.status)) + (c.final != null ? line('Final assessment', c.final + ' ' + esc(c.unit)) : '') + (c.note ? line('Reviewer note', esc(c.note)) : '');
  if (c.status === 'Active') {
    const ready = c.previewEnd || elapsed(c.start, day()) >= c.duration;
    detail += ready ? form('final', field('Final ' + c.metric + ' (' + c.unit + ')', 'result', '', 'number', 'min="0" step=".1" required') + '<label>Dated progress evidence<textarea name="evidence" required></textarea></label>', 'Submit for admin review') : '<p>Final assessment opens after ' + c.duration + ' days.</p>' + btn('Simulate challenge end', 'fastforward');
  }
  if (c.status === 'Rejected') detail += form('dispute', '<label>Reason for dispute<textarea name="reason" required></textarea></label>', 'Request another review');
  if (c.status === 'Approved') detail += '<div class="card celebrate"><h3>Challenge completed</h3><p>Full demo refund processed · ' + money(c.price) + '</p>' + btn('View certificate', 'certificate') + '</div>';
  return card('Refund status', detail);
}
function payments(p) {
  return card('Payment ledger', p.challenges.length ? p.challenges.map(c => line(esc(c.name) + ' · ' + c.start, money(c.price) + ' · Demo payment') + (c.status === 'Approved' ? line('Approved refund', '−' + money(c.price)) : '')).join('') : '<p>Your demo challenge payments will appear here.</p>' + link('challenge', 'Browse challenges'));
}
function auditChart(cs) {
  const groups = ['Active', 'Awaiting review', 'In dispute', 'Approved', 'Rejected'];
  return card('Challenge outcomes', groups.map(status => {
    const n = cs.filter(c => c.status === status).length;
    return line(status, n) + bar(n / Math.max(1, cs.length) * 100);
  }).join(''));
}
function successSummary(p) {
  if (p.success === 'Lifting performance') {
    const rows = p.entries.filter(x => x.liftName && x.load != null);
    if (rows.length) return rows.slice(-4).map(x => line(esc(x.liftName) + ' · ' + x.date, x.load + ' kg × ' + x.strength + ' reps')).join('');
  }
  const k = {
    'Weight': 'weight',
    'Waist measurement': 'waist',
    'Lifting performance': 'strength',
    'Comfortable activity duration': 'endurance'
  }[p.success];
  const records = p.entries.filter(x => x[k] != null);
  return records.length ? line('First → latest', esc(records[0][k]) + ' → ' + esc(records.at(-1)[k])) : '<p>Record a baseline in your next check-in.</p>';
}
function progress(p) {
  const rows = [...p.entries].sort((a, b) => a.date.localeCompare(b.date)),
    imgs = p.photos;
  return card('Your success measure', line(esc(goalOf(p)), esc(p.success || 'Select a measure in Profile')) + successSummary(p)) + '<div class="split">' + card('Progress records', btn('Record measurements', 'measure', 'primary') + rows.slice().reverse().map(v => line(esc(v.date), v.weight + ' kg · ' + v.strength + ' reps · ' + v.endurance + ' min' + (v.waist ? ' · ' + v.waist + ' cm' : ''))).join('')) + card('Training consistency', activity(p) + btn('Monthly report', 'monthly')) + '</div>' + card('Strength trend', trend(rows)) + card('Private progress gallery', btn(p.hidePhotos ? 'Show gallery' : 'Hide gallery', 'visibility') + (p.hidePhotos ? '<p>Photo previews hidden on this device.</p>' : photoUI()) + (!p.hidePhotos && imgs.length >= 2 ? '<h3>Before and after</h3><div class="photoFrame"><img alt="Before" src="' + imgs[0].src + '"><img id="after" alt="After" style="clip-path:inset(0 50% 0 0)" src="' + imgs.at(-1).src + '"></div><label>Comparison slider<input id="compare" type="range" value="50"></label>' : ''));
}
function trend(rows) {
  if (!rows.length) return '<p>Add a progress record to see your strength trend.</p>';
  let max = Math.max(1, ...rows.map(x => x.strength)),
    points = rows.map((v, i) => 8 + 284 * i / Math.max(1, rows.length - 1) + ',' + (85 - 75 * v.strength / max));
  return '<svg viewBox="0 0 300 95" style="width:100%;height:115px" role="img" aria-label="Controlled repetitions over time"><path d="M8 85H292" stroke="#465242"/><polyline fill="none" stroke="#c6fa5b" stroke-width="3" points="' + points.join(' ') + '"/>' + points.map(x => '<circle fill="#c6fa5b" cx="' + x.split(',')[0] + '" cy="' + x.split(',')[1] + '" r="3"/>').join('') + '</svg>' + line(esc(rows[0].date), esc(rows.at(-1).date));
}
function achievements(p) {
  const total = Object.values(p.logs).filter(l => l.completed).length;
  return '<div class="grid">' + [['First session', total >= 1], ['Five sessions', total >= 5], ['Weekly rhythm', streak(p) >= 7], ['First check-in', p.entries.length > 0], ['Transformation complete', p.challenges.some(c => c.status === 'Approved')]].map(([name, on]) => card(esc(name), '<span class="chip">' + (on ? 'Earned' : 'In progress') + '</span>')).join('') + '</div>';
}
function profile(p) {
  return card(esc(p.name), report(p) + btn('Update fitness profile', 'editprofile')) + device.reports() + device.watch(p) + '<div class="grid">' + Object.keys(labels).filter(k => !['home', 'workout', 'scan', 'progress', 'profile'].includes(k)).map(k => link(k, icon(k) + labels[k])).join('') + '</div>' + btn('Sign out', 'logout');
}
function admin() {
  const users = Object.values(db.users).filter(p => p.onboard),
    cs = users.flatMap(p => p.challenges),
    pending = cs.filter(c => ['Awaiting review', 'In dispute'].includes(c.status)),
    sum = a => a.reduce((n, x) => n + x.price, 0),
    paid = sum(cs),
    ref = sum(cs.filter(c => c.status === 'Approved'));
  return '<p>Demo administrator · all records belong to this browser.</p><div class="stats">' + [['Profiles', users.length], ['Active this week', users.filter(p => Object.keys(p.logs).some(d => elapsed(d, day()) <= 7)).length], ['Active challenges', cs.filter(c => c.status === 'Active').length], ['Completed', cs.filter(c => ['Rejected', 'Approved'].includes(c.status)).length], ['Payments', money(paid)], ['Refunds', money(ref)], ['Pending reviews', pending.length], ['Potential liability', money(sum(cs.filter(c => !['Approved', 'Rejected'].includes(c.status))))], ['Net revenue', money(paid - ref)]].map(([k, v]) => stat(k, v)).join('') + '</div>' + auditChart(cs) + card('Refund and dispute review', pending.map(c => '<div class="card"><h3>' + esc(c.owner) + ' · ' + esc(c.status) + '</h3>' + terms(c) + line('Reported final value', c.final) + line('Target comparison', c.met ? 'Reached' : 'Below agreed outcome') + '<p>' + esc(c.evidence) + '</p><p>' + esc(c.dispute || '') + '</p>' + btn('Review decision', 'decision:' + c.id) + '</div>').join('') || '<p>No pending reviews.</p>') + card('Challenge plans', db.plans.map((p, i) => line(esc(p.name) + ' · ' + money(p.price), btn('Edit', 'editplan:' + i))).join('') + btn('Create plan', 'editplan:new')) + card('User management', Object.entries(db.users).map(([id, p], i) => line(esc(p.name || 'Incomplete profile'), btn('Inspect', 'inspect:' + i))).join('')) + card('Training and equipment library', library().map(e => line(esc(e.name), btn('Manage', 'manage:' + e.i))).join('')) + card('Support requests', db.tickets.map(t => line(esc(t.name), esc(t.text))).join('') || '<p>No requests.</p>');
}
const pages = {
  home,
  workout,
  scan: scanner,
  coach,
  challenge,
  progress,
  achievements,
  profile,
  payments,
  refund,
  admin,
  settings: p => device.watch(p) + personal.schedule(p) + card('Training preferences', line('Optional extra set after 3 completed sessions', btn(p.comfortable ? 'Comfortable · enabled' : 'Enable when comfortable', 'comfort')) + line('Daily in-app reminders', btn(p.reminders ? 'Enabled' : 'Disabled', 'remind')) + line('Install Arise', btn('Installation options', 'install')) + line('App updates', btn('Check for update', 'update'))),
  help: () => card('Help & support', '<details><summary>How does Demo Mode work?</summary><p>All training records and simulations are stored in this browser. The demo coach and scanner run locally. External technique references require internet access.</p></details><details><summary>How do refunds work?</summary><p>Confirm your target before the demo payment, submit your final assessment, then open Demo admin to review it.</p></details>' + form('support', '<label>Send a local support request<textarea name="message" required maxlength="800"></textarea></label>', 'Save support request') + '<h3>Exercise references</h3>' + sources.map(s => '<p><a href="' + s.url + '" rel="noopener" target="_blank">' + esc(s.title) + '</a></p>').join(''))
};
function render() {
  clearInterval(clock);
  let k = route(),
    p = U(),
    newUser = p && (!p.onboard || k === 'onboard'),
    guest = !p;
  if (!pages[k] && k !== 'onboard') k = 'home';
  let title = guest ? 'Training studio' : newUser ? 'Fitness assessment' : k === 'home' ? 'Training overview' : labels[k];
  const nav = keys => keys.map(x => '<a class="item ' + (x === k ? 'active' : '') + '" href="#' + x + '">' + icon(x) + labels[x] + '</a>').join('');
  let side = p && !newUser ? '<small>Training</small>' + nav(['home', 'workout', 'scan', 'coach', 'challenge', 'progress', 'achievements']) + '<small>Account</small>' + nav(['profile', 'payments', 'refund', 'settings', 'help', 'admin']) : '<small>Personal training</small><a class="item active" href="#home">' + icon('home') + 'Training studio</a>';
  app.innerHTML = '<aside>' + brand + side + '</aside><main id="main"><div class="top">' + brand + '<span class="crumb">Workspace &nbsp; / &nbsp; ' + title + '</span><div class="row"><span class="chip">Demo Mode</span>' + (p ? link('profile', esc((p.name || 'Profile').split(' ')[0]), 'btn quiet') : btn('Sign in', 'login', 'quiet')) + '</div></div><div class="title"><div><div class="kicker">' + (guest ? 'Arise / fitness' : new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })) + '</div><h1>' + title + '</h1></div></div>' + (guest ? landing() : newUser ? onboarding() : pages[k](p)) + (p?.reminders && k === 'home' && !p.logs[day()]?.completed ? '<p>Daily reminder · Your training plan is ready.</p>' : '') + '</main>' + (p && !newUser ? '<nav class="mobile">' + ['home', 'workout', 'scan', 'progress', 'profile'].map((x, i) => '<a href="#' + x + '" class="' + (x === k ? 'active' : '') + '"><span class="' + (x === 'scan' ? 'scanicon' : '') + '">' + icon(x) + '</span>' + ['Home', 'Workout', 'AI Scan', 'Progress', 'Profile'][i] + '</a>').join('') + '</nav>' : '');
  if (k === 'workout' && p) {
    const tick = () => {
      const s = p.sessions[day()];
      if (s && !s.done && $('#timer')) {
        $('#timer').textContent = timer(secs(s));
        const left = Math.max(0, (s.restUntil || 0) - secs(s));
        $('#rest').textContent = left ? 'Rest · ' + timer(left) : 'Ready for your next set';
      }
    };
    tick();
    clock = setInterval(tick, 500);
  }
}
const inputs = (t, l) => Object.keys(t).map(k => field(k[0].toUpperCase() + k.slice(1), k, l[k] || 0, 'number', 'min="0" max="100000" required')).join('');
const findChallenge = id => Object.values(db.users).flatMap(p => p.challenges).find(c => c.id === id);
function action(command) {
  const [a, b, n] = command.split(':'),
    p = U(),
    s = p?.sessions[day()],
    i = Number(b),
    e = library()[i];
  if (['samplereport', 'openreport', 'deletereport', 'connectwatch', 'syncwatch', 'unwatch', 'manualwatch', 'move', 'canceldate', 'calendar', 'snooze'].includes(a)) {
    device.act(a, b);
    return;
  }
  if (a === 'skipscan') {
    scanIdx = null;
    render();
    return;
  }
  if (['add', 'guide'].includes(a) && !allowed(p, e)) {
    notify('Skip this movement · restricted in your profile');
    return;
  }
  if(a==='timing'){show('Edit weekly times',form('times',personal.windows(p),'Save weekly times'));return}
  if (a === 'close') {
    close();
    return;
  }
  if (a === 'demo') {
    demo();
    go('home');
    return;
  }
  if (a === 'login' || a === 'register') {
    auth(a === 'register');
    return;
  }
  if (a === 'method') {
    method(b);
    return;
  }
  if (a === 'logout') {
    db.active = '';
    draft = null;
    tmpPhotos = [];
    scanImage = '';
    scanIdx = null;
    save();
    go('home');
    return;
  }
  if (a === 'prev') {
    phase--;
    render();
  }
  if (a === 'editprofile') {
    draft = structuredClone(p);
    tmpPhotos = [...p.photos];
    phase = 0;
    go('onboard');
  }
  if (a === 'guide') show(esc(e.name), guide(i));
  if (a === 'period') {
    chartPeriod = chartPeriod === 7 ? 28 : 7;
    render();
  }
  if (a === 'bar') notify(b + ' · ' + n + ' workout minutes');
  if (a === 'log') show('Daily activity totals', form('log', '<div class="fields">' + inputs(targets(p), p.logs[day()] || {}) + '</div>', 'Save totals'));
  if (a === 'restday') {
    (p.logs[day()] ??= {}).rest = true;
    persist();
    notify('Recovery day recorded');
  }
  if (a === 'start') {
    if (!routine(p).length) return notify('Skip this movement. No permitted exercise available.');
    p.sessions[day()] = {
      since: Date.now(),
      ms: 0,
      sets: 0,
      at: 0,
      current: 0,
      list: routine(p).map(x => x.i)
    };
    persist();
  }
  if (a === 'pause') {
    if (s.since) {
      s.ms += Date.now() - s.since;
      s.since = 0;
    } else s.since = Date.now();
    persist();
  }
  if (a === 'set') {
    if (!s.since) return notify('Resume the session to log a set');
    const movement = routine(p).find(x => x.i === s.list[s.at]) || library()[s.list[s.at]];
    if (!allowed(p, movement)) return notify('Skip this movement');
    const unitReps = /min/.test(movement.reps) ? 0 : parseInt(movement.reps);
    s.reps = (s.reps || 0) + unitReps;
    if (movement.i === 13) s.pushups = (s.pushups || 0) + unitReps;
    if ([4, 8, 14].includes(movement.i)) s.squats = (s.squats || 0) + unitReps;
    s.sets++;
    s.current++;
    s.restUntil = secs(s) + Number(movement.rest);
    if (s.current >= movement.sets) {
      s.at++;
      s.current = 0;
    }
    persist();
  }
  if (a === 'skip') {
    s.at++;
    s.current = 0;
    persist();
  }
  if (a === 'replace') show('Replace exercise', form('replace', sel('Exercise', 'exercise', safeOptions(p).map(x => x.name), ''), 'Use exercise'));
  if (a === 'finish') {
    if (s.since) s.ms += Date.now() - s.since;
    s.since = 0;
    s.done = true;
    const l = p.logs[day()] ??= {};
    l.manualMinutes = (l.manualMinutes ?? (p.watch?.records?.[day()] ? 0 : l.minutes || 0)) + Math.floor(secs(s) / 60);
    l.minutes = Math.max(l.manualMinutes, p.watch?.records?.[day()]?.minutes || 0);
    l.sets = (l.sets || 0) + s.sets;
    for (const k of ['pushups', 'squats', 'reps']) l[k] = (l[k] || 0) + (s[k] || 0);
    l.completed = true;
    persist();
    notify('Workout saved · session complete');
  }
  if (a === 'sample') {
    processScan(true);
  }
  if (a === 'add') {
    let list = p.extras[day()] ??= [];
    if (routine(p).some(x => x.i === i)) return notify('Already on today’s plan');
    list.push(i);
    if (s && !s.done) s.list.push(i);
    persist();
    notify('Added to today’s workout');
  }
  if (a === 'ask') reply(['What should I do today?', 'Alternative to squats?', 'How is my progress?', 'How do I use this machine?'][i]);
  if (a === 'plan') reviewPlan(i);
  if (a === 'fastforward') {
    (activeChallenge(p) || p.challenges.at(-1)).previewEnd = true;
    persist();
    notify('Demo final assessment unlocked');
  }
  if (a === 'certificate') show('Certificate of completion', '<div class="card celebrate"><div class="kicker">Arise transformation</div><h2>' + esc(p.name) + '</h2><p>Completed the ' + esc(p.challenges.at(-1).name) + ' challenge and received approval for a full demo refund.</p></div>');
  if (a === 'measure') show('Progress check-in', form('measure', field('Record date', 'date', day(), 'date', 'required max="' + day() + '"') + field('Weight (kg)', 'weight', p.weight, 'number', 'min=".1" step=".1" required') + field('Controlled repetitions', 'strength', p.entries.at(-1)?.strength || 0, 'number', 'min="0" required') + field('Comfortable activity (minutes)', 'endurance', p.entries.at(-1)?.endurance || 0, 'number', 'min="0" required') + field('Lift performed (optional)', 'liftName', p.lifts?.split(',')[0] || '', 'text', 'maxlength="80"') + field('Working resistance (kg, optional)', 'load', '', 'number', 'min="0" step=".1"') + field('Waist measurement (cm, optional)', 'waist', '', 'number', 'min="1" step=".1"'), 'Save record'));
  if (a === 'monthly') {
    const m = day().slice(0, 7),
      r = p.entries.filter(x => x.date.startsWith(m));
    show('Monthly report · ' + m, line('Workouts', Object.entries(p.logs).filter(([d, l]) => d.startsWith(m) && l.completed).length) + line('Check-ins', r.length) + (r.length ? line('Weight', r[0].weight + ' → ' + r.at(-1).weight + ' kg') + trend(r) : '<p>Add a progress record.</p>'));
  }
  if (a === 'visibility') {
    p.hidePhotos = !p.hidePhotos;
    persist();
  }
  if (a === 'delphoto') {
    if (route() === 'onboard' || !p.onboard) {
      tmpPhotos.splice(i, 1);
      if (draft?.onboard) {
        p.photos = [...tmpPhotos];
        save();
      }
    } else {
      p.photos.splice(i, 1);
      save();
    }
    render();
  }
  if (a === 'comfort') {
    p.comfortable = !p.comfortable;
    persist();
  }
  if (a === 'remind') {
    p.reminders = !p.reminders;
    persist();
  }
  if (a === 'install') {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt = null;
    } else show('Install Arise', '<p>Open the site in your mobile or desktop browser. Choose Install app or Add to Home Screen in the browser menu when available. On iPhone, use Safari’s Share menu.</p>');
  }
  if (a === 'update') {
    navigator.serviceWorker?.getRegistration().then(async r => {
      if (!r) return notify('Updates require a hosted app');
      await r.update();
      if (r.waiting) offerUpdate(r.waiting);else notify('Update check complete');
    }).catch(() => notify('Connect to the internet to check for updates'));
  }
  if (a === 'applyupdate') {
    waitingWorker?.postMessage('activate');
    close();
  }
  if (a === 'decision') {
    const c = findChallenge(b);
    show('Review ' + esc(c.owner), form('decision', '<input type="hidden" name="id" value="' + c.id + '">' + line('Recorded comparison', c.met ? 'Target met' : 'Target missed') + sel('Decision', 'status', ['Approved', 'Rejected'], '') + '<label>Decision rationale<textarea name="note" required></textarea></label>', 'Save decision'));
  }
  if (a === 'inspect') {
    const selected = Object.values(db.users)[i];
    show(esc(selected.name || 'Incomplete profile'), report(selected) + line('Progress records', selected.entries.length) + selected.entries.map(v => line(v.date, v.weight + ' kg · ' + v.strength + ' reps · ' + v.endurance + ' min')).join('') + form('rename', '<input type="hidden" name="i" value="' + i + '">' + field('Display name', 'name', selected.name), 'Update name'));
  }
  if (a === 'editplan') {
    const v = db.plans[i] || {
      name: '',
      price: 499,
      duration: 30,
      criteria: 'Submit dated evidence of the agreed target.'
    };
    show('Challenge settings', form('editplan', '<input name="i" type="hidden" value="' + b + '">' + field('Plan name', 'name', v.name) + field('Duration (days)', 'duration', v.duration, 'number', 'min="1" required') + field('Entry fee (₹)', 'price', v.price, 'number', 'min="0" step=".01" required') + field('Success criteria', 'criteria', v.criteria), 'Save plan'));
  }
  if (a === 'manage') show('Training library', form('manage', '<input name="i" type="hidden" value="' + i + '">' + field('Exercise name', 'name', e.name) + field('Sets', 'sets', e.sets, 'number', 'min="1" max="20" required') + field('Repetitions / duration', 'reps', e.reps) + field('Equipment label', 'machine', db.equipment[i] || e.machine), 'Save changes'));
}
function processScan(sample) {
  show('Demo equipment scan', '<div style="height:95px"><div class="scan"></div></div><p>Preparing equipment confirmation…</p>');
  setTimeout(() => {
    scanIdx = null;
    show('Confirm equipment', form('machine', '<p>' + (sample ? 'Sample image scenario · leg press. Simulated confidence 88%.' : 'Image received. Confidence unavailable in Demo Mode. Select the machine you recognize.') + '</p>' + sel('Machine type', 'machine', gymList().map(e => db.equipment[e.i] || e.machine), sample ? db.equipment[0] || library()[0].machine : ''), 'Confirm equipment'));
  }, 700);
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]');
  if (b) action(b.dataset.act);
});
function readTimes(p,v){
  try{new Intl.DateTimeFormat('en',{timeZone:v.zone}).format()}catch{notify('Enter a valid time zone, such as Asia/Kolkata.');return}
  const windows={};
  for(const d of p.days){
    const from=v[d+'From'],to=v[d+'To'],start=v[d+'Start'];
    if(!fitsWindow(from,to,start,p.minutes)){notify('Choose a full '+p.minutes+'-minute workout inside your free hours on '+d+'.');return}
    windows[d]={from,to,start,notifyTime:v[d+'Notify']||'',previousDay:v[d+'When']==='Previous day'};
  }
  return {zone:v.zone,workHours:v.workHours,windows};
}
document.addEventListener('submit', ev => {
  const f = ev.target;
  if (!f.dataset.form) return;
  ev.preventDefault();
  const data = new FormData(f),
    v = Object.fromEntries(data),
    p = U(),
    id = f.dataset.form;
  if(id==='times'){const times=readTimes(p,v);if(!times)return;Object.assign(p,times);save();close();render();return}
  if (device.submit(id, v, data)) return;
  if (id === 'auth') {
    const key = v.method + '|' + v.identifier.trim().toLowerCase();
    if (authMode === 'login' && !db.users[key]) return notify('Profile not found. Create a demo profile first.');
    if (!db.users[key]) db.users[key] = {
      ...fresh(),
      age: '',
      height: '',
      weight: '',
      target: ''
    };
    db.active = key;
    draft = structuredClone(U());
    tmpPhotos = [...U().photos];
    phase = 0;
    close();
    save();
    go(U().onboard ? 'home' : 'onboard');
    return;
  }
  if (id === 'onboard') {
    if (phase === 1) {
      v.days = data.getAll('days');
      v.available = data.getAll('available');
      v.gentle = data.has('gentle');
      if (!v.days.length) return notify('Select at least one training day');
    }
    if (phase === 0 && v.bodyFat && (!v.fatMethod?.trim() || !v.fatDate)) return notify('Include the measurement method and date for body fat.');
    if (phase === 1 && Number(v.commit) !== v.days.length) return notify('Select the same number of training days as your weekly commitment.');
    if (phase === 2) {
      v.blocked = data.getAll('blocked');
      v.cleared = data.getAll('cleared');
    }
    if(phase===3){const times=readTimes(draft,v);if(!times)return;Object.assign(draft,times)}
    if (phase < 3) Object.assign(draft, v);
    if (phase === 5) {
      // Only copy profile fields. Never replay stale history or agreed challenge snapshots.
      const old = {
          ...p
        },
        existing = p.onboard;
      const runtimeKeys = ['challenges', 'logs', 'sessions', 'entries', 'chat', 'extras', 'watch', 'alerts', 'exceptions', 'calendarId'];
      const changes = Object.fromEntries(Object.entries(draft).filter(([key]) => !runtimeKeys.includes(key)));
      if (JSON.stringify(p.windows) !== JSON.stringify(draft.windows) || p.zone !== draft.zone || p.minutes != draft.minutes || p.lead !== draft.lead) {
        p.exceptions = {};
        p.alerts = {};
      }
      Object.assign(p, changes, {
        weight: Number(draft.weight),
        target: Number(draft.target),
        minutes: Number(draft.minutes),
        onboard: true,
        photos: tmpPhotos
      });
      try {
        save();
      } catch {
        Object.assign(p, old);
        return notify('Storage is full. Remove an optional photo and retry.');
      }
      draft = null;
      tmpPhotos = [];
      phase = 0;
      go(existing ? 'profile' : 'challenge');
      return;
    }
    phase++;
    render();
    return;
  }
  if (id === 'log') {
    let l = p.logs[day()] ??= {};
    Object.assign(l, Object.fromEntries(Object.entries(v).map(([k, n]) => [k, Number(n)])));
    l.manualMinutes = Number(v.minutes || 0);
    l.minutes = Math.max(l.manualMinutes, p.watch?.records?.[day()]?.minutes || 0);
    if (Object.entries(targets(p)).every(([k, t]) => (l[k] || 0) >= t)) {
      l.completed = true;
      notify('Daily goals achieved!');
    } else notify('Daily totals updated');
  }
  if (id === 'replace') {
    const s = p.sessions[day()];
    const replacement = safeOptions(p).find(e => e.name === v.exercise);
    if (!replacement) return notify('Skip this movement');
    s.list[s.at] = replacement.i;
    s.current = 0;
  }
  if (id === 'machine') {
    scanIdx = gymList().find(e => (db.equipment[e.i] || e.machine) === v.machine).i;
  }
  if (id === 'chat') {
    reply(v.q);
    return;
  }
  if (id === 'terms') {
    const plan = db.plans[v.i],
      [m, unit, key] = metric(p),
      base = Number(v.base),
      target = Number(v.target);
    if (key === 'weight' ? target >= base : target <= base) return notify('Choose a target in the direction of your agreed goal');
    checkout = {
      ...plan,
      owner: p.name,
      start: day(),
      metric: m,
      unit,
      key,
      base,
      target,
      startingWeight: p.weight,
      goal: p.goal,
      level: p.level,
      program: week(p),
      id: crypto.randomUUID(),
      status: 'Active'
    };
    show('Demo checkout', terms(checkout) + form('pay', check('I accept these terms and understand this is a simulated payment.', 'agree'), 'Simulate payment · ' + money(plan.price)));
    return;
  }
  if (id === 'pay') {
    if (!checkout || activeChallenge(p)) return notify('An active enrollment already exists');
    p.challenges.push(checkout);
    checkout = null;
    close();
    save();
    go('home');
    notify('Demo enrollment complete');
    return;
  }
  if (id === 'final') {
    const c = activeChallenge(p) || p.challenges.at(-1);
    if (c.status !== 'Active') return;
    Object.assign(c, {
      final: Number(v.result),
      evidence: v.evidence,
      met: c.key === 'weight' ? Number(v.result) <= c.target : Number(v.result) >= c.target,
      status: 'Awaiting review'
    });
    notify('Final assessment sent for review');
  }
  if (id === 'dispute') {
    Object.assign(p.challenges.at(-1), {
      status: 'In dispute',
      dispute: v.reason
    });
  }
  if (id === 'decision') {
    const c = findChallenge(v.id);
    if (['Awaiting review', 'In dispute'].includes(c.status)) Object.assign(c, {
      status: v.status,
      note: v.note
    });
  }
  if (id === 'editplan') {
    const plan = {
      name: v.name,
      duration: +v.duration,
      price: +v.price,
      criteria: v.criteria
    };
    if (v.i === 'new') db.plans.push(plan);else db.plans[+v.i] = plan;
  }
  if (id === 'manage') {
    db.programs[v.i] = {
      name: v.name,
      sets: Number(v.sets),
      reps: v.reps
    };
    db.equipment[v.i] = v.machine;
  }
  if (id === 'rename') Object.values(db.users)[Number(v.i)].name = v.name;
  if (id === 'measure') {
    let x = {
      date: v.date,
      weight: +v.weight,
      liftName: v.liftName || '',
      load: v.load ? Number(v.load) : null,
      strength: +v.strength,
      endurance: +v.endurance,
      waist: v.waist ? +v.waist : null
    };
    p.entries = p.entries.filter(e => e.date !== x.date);
    p.entries.push(x);
    p.entries.sort((a, b) => a.date.localeCompare(b.date));
    p.weight = p.entries.at(-1).weight;
  }
  if (id === 'support') {
    db.tickets.push({
      name: p.name,
      text: v.message
    });
    notify('Support request saved for demo admin');
  }
  if (modal.open) close();
  persist();
});
async function thumbnail(file) {
  if (!file.type.startsWith('image/')) throw Error('Choose an image');
  let url = URL.createObjectURL(file);
  try {
    let img = new Image();
    img.src = url;
    await img.decode();
    let scale = Math.min(1, 640 / Math.max(img.width, img.height)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * scale));
    c.height = Math.max(1, Math.round(img.height * scale));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .7);
  } finally {
    URL.revokeObjectURL(url);
  }
}
document.addEventListener('change', async ev => {
  let el = ev.target;
  if (el.id === 'reportUpload') {
    await device.upload(el);
    return;
  }
  if (!el.files?.[0]) return;
  try {
    if (el.hasAttribute('data-machine')) {
      scanImage = await thumbnail(el.files[0]);
      render();
      processScan(false);
      return;
    }
    if (!el.dataset.photo) return;
    if (!$('#photoConsent')?.checked) {
      el.value = '';
      return notify('Consent is required before previewing a photo');
    }
    let view = $('[name=view]').value,
      src = await thumbnail(el.files[0]);
    show('Confirm photo', '<img class="photo" src="' + src + '" alt="Photo preview"><div class="actions">' + btn('Retake / choose again', 'close') + '<button type="button" class="primary" id="keep">Keep photo</button></div>');
    $('#keep').onclick = () => {
      let list = route() === 'onboard' || !U().onboard ? tmpPhotos : U().photos;
      list.push({
        view,
        date: day(),
        src
      });
      try {
        save();
        close();
        render();
      } catch {
        list.pop();
        notify('Device storage full. Delete an older photo and try again.');
      }
    };
  } catch {
    notify('Could not open this image. Try a JPG or PNG.');
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'compare') $('#after').style.clipPath = 'inset(0 ' + (100 - e.target.value) + '% 0 0)';
});
window.addEventListener('hashchange', () => {
  if (modal.open) close();
  render();
  window.scrollTo(0, 0);
});
let installPrompt;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installPrompt = e;
});
function offerUpdate(w) {
  waitingWorker = w;
  show('New version available', '<p>Your local training records carry over.</p>' + btn('Update now', 'applyupdate', 'primary') + btn('Later', 'close'));
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(r => {
    if (r.waiting) offerUpdate(r.waiting);
    r.addEventListener('updatefound', () => {
      let w = r.installing;
      w?.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(w);
      });
    });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (waitingWorker) location.reload();
  });
}
render();
setInterval(() => device.tick(), 10000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) device.tick();
});

document.addEventListener('input',event=>{
  const group=event.target.closest('[data-window]');if(!group)return;
  const val=s=>group.querySelector('[name$="'+s+'"]').value;
  const start=val('Start'),duration=Number(group.dataset.duration);
  const text=!start?'Choose your workout start time.':!fitsWindow(val('From'),val('To'),start,duration)?'Choose free hours that fit the full session.':timeLabel(start)+' – '+timeLabel(hhmm(minutes(start)+duration));
  const alarm=val('Notify');
  group.querySelector('output').textContent=text+(alarm?' · Reminder '+timeLabel(alarm)+(val('When')==='Previous day'?' previous day':''):' · Reminder off');
});
