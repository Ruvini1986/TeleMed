let session = null;
const $ = (selector) => document.querySelector(selector);
const say = (text) => { $('#message').textContent = text; };

async function api(path, method = 'GET', body) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(session && { authorization: `Bearer ${session.token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

// Every handler goes through this so failures reach the user.
const safely = (work) => async (event) => {
  event?.preventDefault();
  say('');
  try { await work(event); } catch (error) { say(error.message); }
};

function item(text, actions = []) {
  const li = document.createElement('li');
  li.textContent = text;
  for (const [label, work] of actions) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = safely(work);
    li.append(' ', button);
  }
  return li;
}

async function showSlots(doctorId, choose, label) {
  const slots = await api(`/doctors/${doctorId}/slots`);
  $('#slots').replaceChildren(...slots.slice(0, 48).map((slot) => item(`${slot} UTC`, [[label, () => choose(slot)]])));
}

async function showAppointments() {
  if (session.role === 'ADMIN') return;
  const list = await api('/appointments');
  $('#appointments').replaceChildren(...list.map((a) => {
    const actions = [];
    const act = (path, body) => async () => { await api(`/appointments/${a.id}${path}`, 'POST', body); await showAppointments(); };
    if (session.role === 'PATIENT' && a.status === 'BOOKED') {
      actions.push(['Cancel', act('/cancel')]);
      actions.push(['Reschedule', () => showSlots(a.doctorId, async (slotStart) => {
        await act('/reschedule', { slotStart })();
        $('#slots').replaceChildren();
      }, 'Move here')]);
    }
    if (session.role === 'DOCTOR' && a.status === 'BOOKED') actions.push(['Complete', act('/complete')]);
    if (session.role === 'DOCTOR' && a.status === 'COMPLETED') {
      actions.push(['Add note', async () => {
        const body = prompt('Consultation note');
        if (body) await act('/notes', { body })();
      }]);
    }
    if (a.status === 'COMPLETED') {
      actions.push(['View notes', async () => say((await api(`/appointments/${a.id}/notes`)).map((n) => n.body).join(' | ') || 'No notes')]);
    }
    return item(`${a.slotStart} — ${a.status} — fee ${a.fee}`, actions);
  }));
}

async function start(result) {
  session = result;
  $('#signed-out').hidden = true;
  $('#signed-in').hidden = false;
  for (const element of document.querySelectorAll('[data-role]')) element.hidden = element.dataset.role !== session.role;
  if (session.role === 'PATIENT') {
    const profile = await api('/profile');
    for (const [key, value] of Object.entries(profile)) $('#profile').elements[key].value = value;
  }
  await showAppointments();
}

const fields = (form) => Object.fromEntries(new FormData(form));
const onSubmit = (id, work) => { $(id).onsubmit = safely((event) => work(fields(event.target), event.target)); };

onSubmit('#login', async (data, form) => { await start(await api('/login', 'POST', data)); form.reset(); });
onSubmit('#register', async (data, form) => { await start(await api('/register', 'POST', data)); form.reset(); });
onSubmit('#profile', async (data) => { await api('/profile', 'PUT', data); say('Profile saved'); });
onSubmit('#onboard', async (data, form) => {
  await api('/doctors', 'POST', { ...data, startHour: Number(data.startHour), endHour: Number(data.endHour) });
  form.reset();
  say('Doctor added');
});
onSubmit('#search', async (data) => {
  const doctors = await api(`/doctors?${new URLSearchParams(data)}`);
  $('#slots').replaceChildren();
  $('#doctors').replaceChildren(...doctors.map((d) => item(`${d.name} — ${d.specialty} — fee ${d.fee}`, [
    ['Show slots', () => showSlots(d.id, async (slotStart) => {
      await api('/appointments', 'POST', { doctorId: d.id, slotStart });
      $('#slots').replaceChildren();
      say('Appointment booked');
      await showAppointments();
    }, 'Book')],
  ])));
  if (!doctors.length) say('No doctors found');
});
$('#logout').onclick = () => location.reload();
