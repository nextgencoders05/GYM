import { esc, days, day } from './core.js';
import { goalNames, goalOf, successOptions, calories, defaultZone, reminderChoice, minutes, hhmm, timeLabel, scheduledSlot, shiftDate, localParts } from './planning.js';
export function personalViews({
  field,
  sel,
  line,
  btn,
  card,
  library
}) {
  const optional = (label, k, p) => field(label, k, p[k] || '', 'text', 'maxlength="250"');
  const checks = (name, arr, selected = []) => arr.map(([v, l]) => '<label class="check"><input type="checkbox" name="' + name + '" value="' + esc(v) + '" ' + (selected.includes(String(v)) ? 'checked' : '') + '>' + esc(l) + '</label>').join('');
  const gear = () => library().map(e => [String(e.i), e.name]);
  function goal(p) {
    return sel('Primary goal', 'goal', goalNames, goalOf(p)) + sel('How will you measure success?', 'success', successOptions, p.success || 'Comfortable activity duration');
  }
  function baseline(p) {
    return optional('How long have you trained?', 'trainingYears', p) + field('Last trained consistently (optional)', 'lastTraining', p.lastTraining || '', 'date', 'max="' + day() + '"') + optional('Exercises you know', 'familiar', p) + sel('Baseline experience', 'tested', ['I haven’t tried this yet', 'I have tried these movements'], p.tested) + optional('What can you do comfortably?', 'strengthNote', p) + optional('What have you tried and found difficult?', 'difficultyNote', p) + field('Measured body fat % (optional)', 'bodyFat', p.bodyFat || '', 'number', 'min="0.1" max="99" step=".1"') + optional('Body-fat measurement method', 'fatMethod', p) + field('Body-fat measurement date', 'fatDate', p.fatDate || '', 'date', 'max="' + day() + '"') + optional('Selected lifts to track (for strength goals)', 'lifts', p);
  }
  function health(p) {
    return sel('Injury status', 'injuryState', ['No known injury', 'Active', 'Recovered'], p.injuryState || (p.limitations ? 'Active' : 'No known injury')) + optional('Affected area', 'area', p) + optional('Movements that cause discomfort', 'discomfort', p) + optional('Clinician / physiotherapist exercise instructions', 'exerciseAdvice', p) + '<details><summary>Exclude specific exercises</summary>' + checks('blocked', gear(), p.blocked) + '</details><details><summary>Movements explicitly cleared for unrecognized restrictions</summary><p>Choose only movements your clinician has cleared. Unknown instructions pause suggestions by default.</p>' + checks('cleared', gear(), p.cleared) + '</details>';
  }
  function foodFields(p) {
    return sel('Energy estimate eligibility', 'nutritionContext', ['Skip estimate', 'Standard adult estimate', 'Pregnant or breastfeeding', 'Medically managed nutrition'], p.nutritionContext) + sel('Optional coefficient for adult resting-energy equation', 'equation', ['Skip', 'Female', 'Male'], p.equation) + '<p>This input selects the coefficient in the published equation. You can skip it and still get meal ideas.</p>' + sel('Food preference', 'diet', ['Vegetarian', 'Vegan', 'Mixed diet'], p.diet) + sel('Preferred cuisine', 'cuisine', ['Indian', 'International'], p.cuisine) + sel('Food budget', 'budget', ['Economical', 'Flexible'], p.budget) + optional('Food allergies (comma separated)', 'allergies', p) + optional('Foods or meals you usually eat', 'usualFood', p) + optional('Usual meal times', 'mealTimes', p) + optional('Clinician-reviewed food instructions', 'foodAdvice', p);
  }
  function profileSummary(p) {
    return line('Body fat', p.bodyFat ? esc(p.bodyFat) + '% · ' + esc(p.fatMethod) + ' · ' + esc(p.fatDate) : 'Body fat not measured') + line('Reported strengths', esc(p.strengthNote || 'No baseline recorded yet')) + line('Areas to develop', esc(p.difficultyNote || 'No tested difficulty reported')) + line('Movement experience', esc(p.tested || 'Experience not assessed')) + line('Training background', esc([p.trainingYears, p.lastTraining, p.familiar].filter(Boolean).join(' · ') || p.experience)) + '<p>Training potential is reviewed through changes in strength, endurance and consistency over time.</p>' + line('Success measure', esc(p.success || 'Choose in your fitness profile'));
  }
  function energy(p) {
    const c = calories(p);
    return card('Daily energy estimates', ['Resting calories', 'Maintenance calories', 'Suggested food intake'].map((l, i) => line(l, c.rest ? [c.rest, c.maintenance, c.range][i] + ' kcal/day' : 'Estimate unavailable')).join('') + '<details><summary>How was this calculated?</summary><p>' + esc(c.reason || 'Mifflin–St Jeor: 10 × ' + p.weight + ' kg + 6.25 × ' + p.height + ' cm − 5 × ' + p.age + ' ' + (p.equation === 'Male' ? '+ 5' : '− 161') + '. Maintenance = resting × ' + c.factor + '. Ordinary movement: ' + p.activity + ' (base ' + c.base + '). Includes ' + c.training + ' planned minutes per week.') + '</p><p>Demo activity factors: mostly seated 1.40, moderately active 1.55, very active 1.75. Add 0.08 for 60–149 weekly training minutes or 0.15 for 150+. Watch calories are displayed separately. Intake is a starting estimate: fat loss 95–100%, bodybuilding 100–105%, other goals 98–102% of maintenance.</p><a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noopener">Resting-energy equation</a></details>' + (c.trend ? '<p>' + esc(c.trend) + '</p>' : ''));
  }
  function why(p) {
    return '<p><b>Why this plan fits you</b> · ' + esc(goalOf(p)) + ' · ' + esc(p.level) + ' · ' + esc(p.place) + ' · ' + p.days.length + ' days × ' + esc(p.minutes) + ' minutes. Progress measure: ' + esc(p.success || 'not selected') + '.</p>';
  }
  function food(p) {
    const g = goalOf(p),
      ind = p.cuisine !== 'International',
      mixed = p.diet === 'Mixed diet',
      budget = p.budget !== 'Flexible';
    let choices = ind ? [['Idli and dal', '2 idlis + 1 cup dal', 320, 'rice lentil'], ['Rice and chana', '1 cup rice + ¾ cup chickpeas', 410, 'rice chickpea'], ['Chapati and dal', '2 chapatis + ¾ cup dal', 365, 'wheat lentil'], ['Egg and rice', '2 eggs + 1 cup rice', 350, 'egg rice'], ['Curd rice', '1 cup rice + ½ cup curd', 285, 'milk rice'], ['Vegetable poha', '1½ cups poha with peas', 300, 'rice pea']] : [['Oats and banana', '½ cup dry oats + 1 banana', 255, 'oat banana'], ['Bean rice bowl', '1 cup rice + ¾ cup beans', 395, 'rice bean'], ['Chickpea salad', '1 cup chickpeas + vegetables', 300, 'chickpea'], ['Egg toast', '2 eggs + 2 slices toast', 320, 'egg wheat'], ['Yogurt oats', '¾ cup yogurt + ½ cup dry oats', 260, 'milk oat']];
    const alias = {
      dairy: 'milk',
      curd: 'milk',
      yogurt: 'milk',
      gluten: 'wheat oat',
      soy: 'soy',
      peanut: 'peanut',
      nuts: 'nuts',
      eggs: 'egg',
      lentils: 'lentil',
      chickpeas: 'chickpea',
      legumes: 'lentil bean pea chickpea',
      beans: 'bean'
    };
    const words = (p.allergies || '').toLowerCase().split(/[,;]/).map(w => w.trim()).filter(w => w && !['none', 'no allergies'].includes(w));
    const known = 'milk egg wheat rice oat banana lentil chickpea pea bean nuts peanut soy'.split(' ');
    const avoid = words.flatMap(w => (alias[w] || w).split(' ')),
      advice = (p.foodAdvice || '').trim();
    const adviceMap = {
      'avoid dairy': ['milk'],
      'no dairy': ['milk'],
      'avoid eggs': ['egg'],
      'gluten free': ['wheat', 'oat'],
      'gluten-free': ['wheat', 'oat'],
      'vegan': ['milk', 'egg'],
      'vegetarian': ['egg']
    };
    let review = avoid.some(w => !known.includes(w));
    if (advice) {
      for (const a of advice.toLowerCase().split(/[;,]/).map(x => x.trim())) {
        if (adviceMap[a]) avoid.push(...adviceMap[a]);else review = true;
      }
    }
    const score = m => (p.usualFood || '').toLowerCase().split(/\W+/).filter(w => w.length > 2 && m[0].toLowerCase().includes(w)).length * 4 + (budget && /dal|bean|oat|poha/i.test(m[0]) ? 1 : 0) + (/bodybuilding|powerlifting/i.test(g) && /chana|bean|egg|chickpea/i.test(m[0]) ? 2 : 0);
    choices = choices.filter(m => (mixed || !m[3].includes('egg')) && (p.diet !== 'Vegan' || !m[3].includes('milk')) && !avoid.some(a => m[3].split(' ').includes(a))).sort((a, b) => score(b) - score(a));
    return card('Food plan', why(p) + line('Meal times', esc(p.mealTimes || 'Choose times that fit your day')) + (advice ? line('Reviewed guidance', esc(advice)) : '') + (review ? '<p>Meal suggestions are paused. Confirm suitable foods with your clinician for the recorded allergy or instruction.</p>' : choices.slice(0, 3).map((m, i) => line(esc(m[0]), esc(m[1]) + ' · ~' + m[2] + ' kcal') + (choices.length > 1 ? '<small>Swap: ' + esc(choices[(i + 1) % choices.length][0]) + '</small>' : '')).join('') || '<p>No matching meals in this demo menu.</p>') + '<p>Example portions per meal. Check ingredients, preparation and cross-contact for your allergies.</p>');
  }
  function timingFields(p, name, slot, prefix=name) {
    const prior=reminderChoice(p,slot);
    const input=(label,key,value,required=true)=>field(label,prefix+key,value||'','time',required?'required':'');
    return '<fieldset class="time-day" data-window data-duration="'+Number(p.minutes)+'"><legend>'+esc(name)+'</legend>'+
      '<div class="time-pair">'+input('Free from','From',slot.from)+input('Free until','To',slot.to)+'</div>'+
      '<div class="time-pair emphasis">'+input('Start workout at','Start',slot.start)+input('Notify me at (optional)','Notify',prior.time,false)+'</div>'+
      sel('Notification day',prefix+'When',['Workout day','Previous day'],prior.previous?'Previous day':'Workout day')+
      '<output class="time-summary" aria-live="polite">'+(slot.start?timeLabel(slot.start)+' – '+timeLabel(hhmm(minutes(slot.start)+Number(p.minutes))):'Choose your workout start time.')+'</output></fieldset>';
  }
  function windows(p) {
    return '<div class="time-editor"><div class="time-intro"><span class="kicker">Weekly schedule</span><h3>Your training times</h3><p>Choose your free hours, then set a workout and reminder time for each day. Leave the reminder empty to turn it off.</p></div>'+
      '<div class="time-pair">'+field('Time zone','zone',p.zone||defaultZone())+optional('Work or college hours','workHours',p)+'</div>'+
      p.days.map(name=>timingFields(p,name,p.windows?.[name]||{})).join('')+
      '<small>Reminders appear while Arise is open. Use Add to calendar for closed-app reminders.</small></div>';
  }
  function schedule(p) {
    if (!p.windows) return card('Workout times', btn('Set workout schedule', 'timing'));
    const today = localParts(Date.now(), p.zone).date;
    return card('Workout times · ' + esc(p.zone), Array.from({
      length: 7
    }, (_, i) => shiftDate(today, i)).map(date => {
      const s = scheduledSlot(p, date);
      const r=s&&reminderChoice(p,s);
      return s ? line(date, timeLabel(s.start) + '–' + timeLabel(hhmm(minutes(s.start) + Number(p.minutes))) + '<small class="schedule-note">'+(r.time?'Reminder · '+timeLabel(r.time)+(r.previous?' previous day':''):'Reminder off')+'</small>' + btn('Change', 'move:' + date) + ' ' + btn('Cancel', 'canceldate:' + date)) : '';
    }).join('') + btn('Add to calendar', 'calendar') + ' ' + btn('Edit weekly times', 'timing'));
  }
  return {
    goal,
    baseline,
    health,
    foodFields,
    profileSummary,
    energy,
    food,
    why,
    windows,
    timingFields,
    schedule,
    checks
  };
}
