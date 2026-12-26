import { WEB3FORMS_KEY, WHATSAPP_NUMBER } from './config.js';

export function track(name, data) {
  try { if (window.va) window.va('event', { name, data }); } catch (_) {}
}

const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const TITLES = {
  'early-access': "I'd like early access",
  'progress-notes': "I'd like to hear about your progress",
  'business-pilot': "I'd like to talk about a pilot",
  'company-contact': "I'd like to get in touch",
  'careers-apply': "I'm applying for the founding System Architecture Engineer role",
  'quest-meter': 'puzzle level 2 (the Meter)',
  'quest-hiring': 'the next step (hiring side quest)',
};
const LABELS = { email: 'Email', name: 'Name', role: 'Interested as', note: 'Note', company: 'Company', size: 'Team size', need: 'What we want it to do', org: 'Organisation', topic: 'Topic', message: 'Message', link: 'Work', word: 'Word', why: 'How', source: 'From' };
const label = k => LABELS[k] || k;
const light = () => window.MOTION;

/** Send a lead. Uses Web3Forms when a key is configured; otherwise opens WhatsApp. */
async function send(type, fields) {
  const clean = Object.fromEntries(Object.entries(fields).filter(([k, v]) => v && k !== 'botcheck'));
  if (WEB3FORMS_KEY) {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: `Elah: ${type}${clean.role ? ' (' + clean.role + ')' : ''}`, from_name: 'elah.one', ...(clean.email ? { replyto: clean.email } : {}), type, page: location.pathname, ...clean }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.success === false) throw new Error(j.message || 'Send failed');
    return { via: 'email' };
  }
  const lines = [`Hi Elah, ${TITLES[type] || type}.`, ''].concat(Object.entries(clean).filter(([k]) => k !== 'source').map(([k, v]) => `${label(k)}: ${v}`));
  return { via: 'whatsapp', url: 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n')) };
}

function say(el, text, kind = '') { if (!el) return; el.className = 'msg' + (kind ? ' ' + kind : ''); el.textContent = text; }
function openWa(el, url) {
  el.className = 'msg ok';
  el.innerHTML = 'WhatsApp opens with your message written. Press send there to finish. <a target="_blank" rel="noopener"></a>';
  const a = el.querySelector('a'); a.href = url; a.textContent = 'Open it again';
  // A new tab keeps this page open. If the browser blocks it, go there in this one.
  if (!window.open(url, '_blank')) window.location.href = url;
}
function fields(form) {
  const out = {};
  new FormData(form).forEach((v, k) => { out[k] = typeof v === 'string' ? v.trim() : v; });
  return out;
}
const wrongEmail = v => !v ? 'Please add your email.' : !/@/.test(v) ? 'An email needs an @ in the middle, like name@example.com.' : emailOk(v) ? '' : 'The part after the @ looks unfinished, like name@example.com.';
const wrong = el => {
  const v = (el.value || '').trim();
  if (el.type === 'email') return el.required || v ? wrongEmail(v) : '';
  if (el.required && !v) return `Please add ${el.dataset.need || 'this'}.`;
  if (el.dataset.minlen && v.length < +el.dataset.minlen) return `Please add a little more on ${el.dataset.need || 'this'}.`;
  return '';
};
const mark = (el, text) => { el.setAttribute('aria-invalid', String(!!text)); const e = el.parentElement.querySelector('.err'); if (e) e.textContent = text; };
/** Each message sits under its own field, and clears as soon as the field is right. */
function watch(form) {
  form.querySelectorAll('input:not([type=radio],[type=checkbox]), textarea').forEach(el => {
    el.addEventListener('blur', () => { if ((el.value || '').trim()) mark(el, wrong(el)); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') mark(el, wrong(el)); light()?.ripple(); });
  });
}
function valid(form) {
  let bad = null;
  form.querySelectorAll('input:not([type=radio],[type=checkbox]), textarea').forEach(el => { const t = wrong(el); mark(el, t); if (t && !bad) bad = el; });
  if (bad) { bad.focus(); light()?.shake(form); }
  return !bad;
}

/* ---------- early access: one field, then one optional question ---------- */
document.querySelectorAll('form.join').forEach(form => {
  const first = form.querySelector('.ask1'), then = form.querySelector('.joined'), field = first.querySelector('input[type=email]'), btn = first.querySelector('button'), msg = then.querySelector('.msg'), done = then.querySelector('[data-finish]'), source = form.dataset.source, type = form.dataset.kind;
  let started = false; watch(form);
  field.addEventListener('focus', () => { if (!started) { started = true; track('signup_start', { source }); } });
  const next = () => { first.hidden = true; then.hidden = false; then.focus({ preventScroll: true }); };
  const finish = async skip => {
    const d = fields(form); if (d.botcheck) return; if (d.role) track('signup_role', { role: d.role });
    if (!WEB3FORMS_KEY) { const r = await send(type, { email: d.email, role: d.role, note: d.note, source }); openWa(msg, r.url); return; }
    if (skip || (!d.role && !d.note)) { say(msg, 'We’ll be in touch.', 'ok'); return; }
    done.disabled = true; say(msg, 'Sending…');
    try { await send(type + '-details', { email: d.email, role: d.role, note: d.note }); say(msg, 'Thank you. We’ll be in touch.', 'ok'); then.querySelectorAll('fieldset,.f,.acts2').forEach(e => { e.hidden = true; }); }
    catch (_) { say(msg, 'That didn’t send. Try again, or skip it. You’re already on the list.', 'err'); done.disabled = false; }
  };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (btn.disabled) return; if (first.hidden) return finish(false); if (!valid(form)) return;
    const d = fields(form); if (d.botcheck) return; track('signup_submit', { source }); light()?.gather();
    if (!WEB3FORMS_KEY) { setTimeout(next, light()?.on ? 700 : 0); return; }
    const was = btn.textContent; if (btn.offsetWidth) btn.style.width = btn.offsetWidth + 'px'; btn.disabled = true; btn.textContent = 'Adding you…';
    try { await send(type, { email: d.email, source }); next(); } catch (_) { mark(field, 'That didn’t send. Check your connection and try again.'); }
    btn.disabled = false; btn.textContent = was; btn.style.width = '';
  });
  done.addEventListener('click', () => finish(false));
  then.querySelector('[data-skip]').addEventListener('click', () => finish(true));
  // Without an email service the message goes by WhatsApp, and the page says so before it opens.
  if (!WEB3FORMS_KEY) { then.querySelector('[data-title]').textContent = 'One more step.'; then.querySelector('[data-how]').textContent = 'Your email reaches us in a WhatsApp message. We write it for you, and you press send there.'; done.textContent = 'Finish on WhatsApp'; then.querySelector('[data-skip]').hidden = true; }
});

/* ---------- full forms: pilots, company, careers, puzzles ---------- */
document.querySelectorAll('form[data-lead]').forEach(form => {
  const msg = form.querySelector('.msg'), btn = form.querySelector('button[type=submit]'), type = form.dataset.lead; watch(form);
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (btn.disabled || !valid(form)) return;
    const data = fields(form); if (data.botcheck) return;
    track(type.startsWith('quest') ? 'quest_submit' : 'form_submit', { type, role: data.role || '' });
    btn.disabled = true; say(msg, 'Sending…'); light()?.gather();
    try {
      const r = await send(type, data);
      if (r.via === 'whatsapp') openWa(msg, r.url); else { form.reset(); say(msg, form.dataset.done || 'Sent. We’ll reply soon.', 'ok'); }
    } catch (_) { say(msg, 'That didn’t send. Check your connection and try again.', 'err'); }
    finally { btn.disabled = false; }
  });
});
if (!WEB3FORMS_KEY) document.querySelectorAll('[data-via]').forEach(e => { e.textContent = 'This opens WhatsApp with your message written. You press send there.'; });

/* ---------- pick a role from ?role= on the early access page ---------- */
const role = new URLSearchParams(location.search).get('role');
if (role) { const r = document.querySelector(`form.join input[name=role][value="${CSS.escape(role)}"]`); if (r) r.checked = true; }
