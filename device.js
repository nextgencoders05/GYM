import { esc, day } from './core.js';
import { mergeWatch, localParts, shiftDate, scheduledSlot, minutes, hhmm, fitsWindow, reminderEpoch, epoch, due } from './planning.js';
const reportDB = () => new Promise((resolve, reject) => {
  const req = indexedDB.open('arise-private-reports', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('reports');
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
async function reportFile(key, method, file) {
  const db = await reportDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('reports', method === 'get' ? 'readonly' : 'readwrite'),
        store = tx.objectStore('reports');
      const req = method === 'put' ? store.put(file, key) : store[method](key);
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
export function devices({
  timingFields,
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
}) {
  let previewURL = '',
    pendingAlert;
  const metrics = {
    steps: 'Steps',
    minutes: 'Workout minutes',
    activeCalories: 'Active calories (kcal)'
  };
  function reports() {
    return card('Optional blood report', '<p>Stored in this browser’s local IndexedDB under your demo profile. People with access to this browser profile can access local data. Uploading is optional. The app does not interpret lab values.</p><label class="check"><input type="checkbox" id="reportConsent">I consent to saving this report on this device.</label><label>Upload or replace PDF, JPG or PNG (up to 5 MB)<input id="reportUpload" type="file" accept=".pdf,.jpg,.jpeg,.png"></label><div class="actions">' + btn('Preview saved report', 'openreport') + btn('Delete saved report', 'deletereport') + btn('View sample report · Demo Mode', 'samplereport') + '</div>');
  }
  async function upload(el) {
    if (!el.files?.length) return;
    const file = el.files[0],
      owner = db.active;
    el.value = '';
    if (!document.querySelector('#reportConsent')?.checked) return notify('Consent is required before storing a report.');
    if (!['application/pdf', 'image/png', 'image/jpeg'].includes(file.type) || file.size > 5 * 1024 * 1024) return notify('Select a PDF, JPG or PNG up to 5 MB.');
    try {
      await reportFile(owner, 'put', file);
      notify('Report saved on this browser.');
    } catch {
      notify('Unable to store this report. Check available browser storage.');
    }
  }
  function watch(p) {
    const w = p.watch,
      last = w?.records?.[localParts(Date.now(), p.zone || 'UTC').date] || {};
    return card('Smartwatch', line('Connection', w?.connected ? 'Demo Mode · Arise sample watch' : 'Disconnected') + (w?.lastSync ? line('Last sync', esc(new Date(w.lastSync).toLocaleString())) : '') + (w?.connected ? '<p>Allowed data: ' + w.permissions.map(k => metrics[k]).join(', ') + '</p>' + Object.entries(last).filter(([k]) => w.permissions.includes(k)).map(([k, v]) => line(metrics[k] + ' · sample watch', v)).join('') + btn('Sync sample readings', 'syncwatch') + ' ' + btn('Disconnect', 'unwatch') : btn('Connect a smartwatch', 'connectwatch')) + ' ' + btn('Manual activity entry', 'manualwatch') + '<p>Demo Mode simulates a watch. Daily steps and duration use the larger reported total when sources overlap. Active calories stay separate from maintenance calories.</p>');
  }
  async function act(a, b) {
    const p = U();
    if (a === 'samplereport') show('Sample blood report · Demo Mode', '<p>Fictional record · Sample A</p><p>Example reviewed instruction: avoid dairy. Enter only guidance already reviewed by your own clinician in your fitness profile.</p>');
    if (a === 'openreport') {
      try {
        const file = await reportFile(db.active, 'get');
        if (!file) return notify('No saved report for this profile.');
        if (previewURL) URL.revokeObjectURL(previewURL);
        previewURL = URL.createObjectURL(file);
        show('Private report', file.type === 'application/pdf' ? '<iframe sandbox title="PDF preview" width="100%" height="380" src="' + previewURL + '"></iframe><p><a target="_blank" rel="noopener" href="' + previewURL + '">Open PDF in viewer</a></p>' : '<img class="photo" alt="Uploaded report" src="' + previewURL + '">');
      } catch {
        notify('Could not open the local report.');
      }
    }
    if (a === 'deletereport') {
      try {
        await reportFile(db.active, 'delete');
        notify('Local report removed.');
      } catch {
        notify('Could not remove report.');
      }
    }
    if (a === 'connectwatch') show('Connect sample watch · Demo Mode', form('watchpermissions', '<p>Allow each sample data type you wish to import.</p>' + Object.entries(metrics).map(([k, l]) => '<label class="check"><input type="checkbox" name="perms" value="' + k + '">' + l + '</label>').join(''), 'Connect'));
    if (a === 'syncwatch') {
      mergeWatch(p, localParts(Date.now(), p.zone || 'UTC').date, {
        steps: 4200,
        minutes: 24,
        activeCalories: 132
      });
      save();
      render();
      notify('Sample readings synced');
    }
    if (a === 'unwatch') {
      p.watch.connected = false;
      p.watch.permissions = [];
      save();
      render();
    }
    if (a === 'manualwatch') {
      const date = localParts(Date.now(), p.zone || Intl.DateTimeFormat().resolvedOptions().timeZone).date;
      show('Daily totals', form('manualactivity', '<p>' + date + ' · manual entry</p>' + Object.entries(metrics).map(([k, l]) => field(l, k, p.logs[date]?.[k] || 0, 'number', 'min="0" required')).join(''), 'Save totals'));
    }
    if (a === 'move') {
      const s = scheduledSlot(p, b);
      if (!s) return;
      show('Reschedule one session', form('moveone', '<input type="hidden" name="original" value="' + b + '">' + field('New date', 'date', b, 'date', 'min="' + localParts(Date.now(), p.zone).date + '" required') + timingFields(p,'Session times',s,'one'), 'Save this session'));
    }
    if (a === 'canceldate') {
      (p.exceptions ??= {})[b] = null;
      for (const key of Object.keys(p.alerts || {})) if (key.startsWith(b + '|')) delete p.alerts[key];
      save();
      render();
      notify('Session and reminder cancelled');
    }
    if (a === 'calendar') {
      const today = localParts(Date.now(), p.zone).date;
      const stamp = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z/, 'Z');
      const events = [];
      for (let i = 0; i < 28; i++) {
        const date = shiftDate(today, i),
          s = scheduledSlot(p, date);
        if (!s) continue;
        const t = epoch(date, s.start, p.zone);
        if (!Number.isFinite(t)) continue;
        events.push('BEGIN:VEVENT', 'UID:arise-' + date + '-' + (p.calendarId ??= crypto.randomUUID()) + '@local', 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(t), 'DTEND:' + stamp(t + p.minutes * 60000), 'SUMMARY:Arise workout');
        const alarm=reminderEpoch(p,date,s);
        if(Number.isFinite(alarm)&&p.reminders) events.push('BEGIN:VALARM', 'TRIGGER;VALUE=DATE-TIME:'+stamp(alarm), 'ACTION:DISPLAY', 'DESCRIPTION:Arise workout', 'END:VALARM');
        events.push('END:VEVENT');
      }
      const url = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Arise//Workouts//EN', ...events, 'END:VCALENDAR'].join('\r\n')], {
        type: 'text/calendar'
      }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Arise-workouts.ics';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      save();
      notify('Calendar snapshot for 4 weeks. Re-export after schedule changes.');
    }
    if (a === 'snooze' && pendingAlert) {
      p.alerts[pendingAlert] = {
        snooze: Date.now() + 5 * 60000
      };
      save();
      close();
    }
  }
  function submit(id, v, data) {
    const p = U();
    if (id === 'watchpermissions') {
      const permissions = data.getAll('perms');
      if (!permissions.length) {
        notify('Select at least one data type.');
        return true;
      }
      p.watch = {
        ...p.watch,
        connected: true,
        permissions
      };
    } else if (id === 'manualactivity') {
      const date = localParts(Date.now(), p.zone || Intl.DateTimeFormat().resolvedOptions().timeZone).date;
      const log = p.logs[date] ??= {};
      log.manualMinutes = Number(v.minutes);
      for (const k of Object.keys(metrics)) log[k] = Math.max(+v[k], k === 'activeCalories' ? 0 : p.watch?.records?.[date]?.[k] || 0);
    } else if (id === 'moveone') {
      if (!fitsWindow(v.oneFrom,v.oneTo,v.oneStart,p.minutes)) {
        notify('Choose a start that fits the full workout.');
        return true;
      }
      if (v.original !== v.date && scheduledSlot(p, v.date)) {
        notify('Another session already uses that date.');
        return true;
      }
      const exceptions = p.exceptions ??= {};
      exceptions[v.original] = null;
      exceptions[v.date] = {
        from:v.oneFrom, to:v.oneTo, start:v.oneStart, notifyTime:v.oneNotify||'',previousDay:v.oneWhen==='Previous day'
      };
      for (const key of Object.keys(p.alerts || {})) if (key.startsWith(v.date + '|') || key.startsWith(v.original + '|')) delete p.alerts[key];
    } else return false;
    save();
    close();
    render();
    return true;
  }
  function tick() {
    const p = U();
    if (!p || document.querySelector('dialog[open]')) return;
    const alert = due(p);
    if (!alert) return;
    pendingAlert = alert.key;
    (p.alerts ??= {})[alert.key] = {
      done: true
    };
    save();
    show('Workout reminder', '<p>Your session starts at ' + alert.start + ' (' + esc(p.zone) + ').</p>' + btn('Snooze 5 minutes', 'snooze') + ' ' + btn('Dismiss', 'close'));
  }
  return {
    reports,
    upload,
    watch,
    act,
    submit,
    tick
  };
}
