const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const main = $('main');

/* Entrance */

// ?to=Name in the link greets that guest by name.
const guest = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 60);
if (guest) {
  $('dear').textContent = `Dear ${guest},`;
  $('dear').hidden = false;
}

main.inert = true;
$('open').addEventListener('click', () => {
  root.classList.replace('closed', 'opened');
  main.inert = false;
  scrollTo(0, 0);
  main.focus({ preventScroll: true });
  if (CONFIG.music) startMusic();
  setTimeout(() => $('entrance').remove(), 2600);
}, { once: true });

/* Optional details */

$('directions').href = CONFIG.mapsUrl;

if (CONFIG.photo) {
  $('photo').querySelector('img').src = CONFIG.photo;
  $('photo').hidden = false;
}

for (const { name, phone } of CONFIG.contacts) {
  const link = document.createElement('a');
  link.href = `tel:${phone.replace(/[^+\d]/g, '')}`;
  link.textContent = `Call ${name}, ${phone}`;
  const item = document.createElement('li');
  item.append(link);
  $('contacts').append(item);
  $('contacts').hidden = false;
}

function startMusic() {
  const audio = new Audio(CONFIG.music);
  const button = $('music');
  audio.loop = true;
  const sync = () => {
    button.textContent = audio.paused ? 'Play music' : 'Pause music';
    button.setAttribute('aria-pressed', String(!audio.paused));
  };
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
  const play = () => audio.play().catch(sync); // the browser may refuse; the button remains
  button.addEventListener('click', () => (audio.paused ? play() : audio.pause()));
  button.hidden = false;
  play();

  // Go quiet when the guest leaves the page, and carry on when they come back.
  let resume = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resume = !audio.paused;
      audio.pause();
    } else if (resume) {
      play();
    }
  });
}

/* Countdown */

const weddingTime = new Date(CONFIG.weddingTime).getTime();
const indianDate = (time) => new Date(time).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

function tick() {
  const now = Date.now();
  const left = Math.floor((weddingTime - now) / 1000);
  if (left <= 0) {
    clearInterval(timer);
    $('countdown').hidden = true;
    $('countdown-done').textContent = indianDate(now) === indianDate(weddingTime)
      ? 'Today is the day'
      : 'Thank you for celebrating with us';
    $('countdown-done').hidden = false;
    return;
  }
  const parts = {
    days: Math.floor(left / 86400),
    hours: Math.floor(left / 3600) % 24,
    minutes: Math.floor(left / 60) % 60,
    seconds: left % 60,
  };
  for (const [unit, value] of Object.entries(parts)) {
    const number = $('countdown').querySelector(`[data-unit=${unit}]`);
    number.textContent = value;
    number.nextElementSibling.textContent = value === 1 ? unit.slice(0, -1) : unit;
  }
  $('countdown').hidden = false;
}
const timer = setInterval(tick, 1000);
tick();

/* Wishes */

if (CONFIG.wishesDb) {
  const PAGE = 6;
  const endpoint = `${CONFIG.wishesDb.replace(/\/$/, '')}/wishes.json`;
  let wishes = [];
  let shown = PAGE;

  const render = () => {
    $('wish-list').replaceChildren(...wishes.slice(0, shown).map(({ name, message }) => {
      const item = document.createElement('li');
      const text = document.createElement('p');
      const from = document.createElement('b');
      text.textContent = message;
      from.textContent = name;
      item.append(text, from);
      return item;
    }));
    $('wish-more').hidden = shown >= wishes.length;
  };

  const load = async () => {
    const response = await fetch(`${endpoint}?orderBy="$key"&limitToLast=300`);
    if (!response.ok) throw new Error(`Wishes could not be loaded (${response.status})`);
    wishes = Object.values(await response.json() || {}).sort((a, b) => b.at - a.at);
    render();
  };

  $('wish-more').addEventListener('click', () => { shown += PAGE; render(); });

  $('wish-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const button = form.querySelector('button');
    const name = form.elements.name.value.trim();
    const message = form.elements.message.value.trim();
    if (!name || !message) {
      $('wish-status').textContent = 'Please add your name and a wish.';
      return;
    }
    button.disabled = true;
    $('wish-status').textContent = 'Sending…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({ name, message, at: { '.sv': 'timestamp' } }),
      });
      if (!response.ok) throw new Error(`Wish was refused (${response.status})`);
      form.reset();
      $('wish-status').textContent = 'Your wish has been sent. Thank you!';
      load().catch(console.error);
    } catch (error) {
      console.error(error);
      $('wish-status').textContent = 'Your wish was not sent. Check your connection and try again.';
    } finally {
      button.disabled = false;
    }
  });

  $('wishes').hidden = false;
  load().catch(console.error);
}
