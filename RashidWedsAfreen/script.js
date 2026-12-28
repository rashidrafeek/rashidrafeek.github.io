const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const main = $('main');
const cfg = typeof CONFIG === 'object' && CONFIG ? CONFIG : {};

const VENUE_ADDRESS = 'Khadeeja Castle, Pokkarathara, Edappal, Malappuram';
const COOLDOWN_MS = 30000;
const COOLDOWN_KEY = 'rwa_last_wish_at';

/* Entrance */

// ?to=Name in the link greets that guest by name.
const guest = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 60);
if (guest) {
  const greeting = `Dear ${guest},`;
  $('dear').textContent = greeting;
  $('dear').hidden = false;
  document.querySelector('.plaque')?.classList.add('has-dear');
  const dearInside = $('dear-inside');
  if (dearInside) {
    dearInside.textContent = greeting;
    dearInside.hidden = false;
  }
}

main.inert = true;
const entrance = $('entrance');
let entranceRemoved = false;
const removeEntrance = () => {
  if (entranceRemoved) return;
  entranceRemoved = true;
  entrance?.remove();
};

$('open').addEventListener('click', () => {
  root.classList.replace('closed', 'opened');
  main.inert = false;
  scrollTo(0, 0);
  main.focus({ preventScroll: true });
  if (cfg.music) startMusic();

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const leaf = entrance?.querySelector('.leaf-left');
  if (leaf) {
    const onEnd = (event) => {
      if (event.target === leaf && (event.propertyName === 'transform' || event.propertyName === 'opacity')) {
        leaf.removeEventListener('transitionend', onEnd);
        removeEntrance();
      }
    };
    leaf.addEventListener('transitionend', onEnd);
  }
  setTimeout(removeEntrance, reduced ? 900 : 2800);
}, { once: true });

window.__INVITE_READY = true;

/* Scroll cue */

const scrollCue = $('scroll-cue');
if (scrollCue) {
  const onScroll = () => {
    if (window.scrollY > 40) {
      scrollCue.classList.add('scrolled');
      window.removeEventListener('scroll', onScroll);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* Optional details */

const directions = $('directions');
if (directions) {
  if (cfg.mapsUrl) {
    directions.href = cfg.mapsUrl;
  } else {
    directions.hidden = true;
  }
}

if (cfg.eventTimeLabel) {
  const eventTime = $('event-time');
  if (eventTime) {
    eventTime.textContent = cfg.eventTimeLabel;
    eventTime.hidden = false;
  }
}

const fullAddress = cfg.landmark ? `${VENUE_ADDRESS}, ${cfg.landmark}` : VENUE_ADDRESS;
if (cfg.landmark) {
  const landmark = $('landmark');
  if (landmark) {
    landmark.textContent = cfg.landmark;
    landmark.hidden = false;
  }
}

if (cfg.photo) {
  const photo = $('photo');
  const img = photo.querySelector('img');
  if (cfg.photoPosition) {
    img.style.setProperty('--photo-pos', cfg.photoPosition);
  }
  img.src = cfg.photo;
  photo.hidden = false;
}

if (Array.isArray(cfg.contacts)) {
  for (const { name, phone } of cfg.contacts) {
    if (!name || !phone) continue;
    const link = document.createElement('a');
    link.href = `tel:${String(phone).replace(/[^+\d]/g, '')}`;
    link.textContent = `Call ${name}, ${phone}`;
    const item = document.createElement('li');
    item.append(link);
    $('contacts').append(item);
    $('contacts').hidden = false;
  }
}

/* Copy address */

const copyBtn = $('copy-address');
const copyStatus = $('copy-status');
if (copyBtn) {
  const originalLabel = copyBtn.textContent;
  let copyResetTimer;

  const fallbackCopy = (text) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } finally {
      area.remove();
    }
    if (!ok) throw new Error('Copy command failed');
  };

  copyBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullAddress);
      } else {
        fallbackCopy(fullAddress);
      }
      copyBtn.textContent = 'Address copied';
      if (copyStatus) copyStatus.textContent = 'Venue address copied to clipboard.';
    } catch (error) {
      console.error(error);
      copyBtn.textContent = 'Copy failed';
      if (copyStatus) copyStatus.textContent = 'Could not copy address automatically.';
    }
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      copyBtn.textContent = originalLabel;
    }, 2200);
  });
}

/* Background music */

function startMusic() {
  const audio = new Audio(cfg.music);
  const button = $('music');
  let wasPlayingBeforeHide = false;
  audio.loop = true;
  audio.volume = 0.5;
  const sync = () => {
    button.textContent = audio.paused ? 'Play music' : 'Pause music';
    button.setAttribute('aria-pressed', String(!audio.paused));
  };
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
  audio.addEventListener('error', () => {
    button.hidden = true;
  });
  const play = () => audio.play().catch(sync); // the browser may refuse; the button remains
  button.addEventListener('click', () => (audio.paused ? play() : audio.pause()));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      wasPlayingBeforeHide = !audio.paused;
      if (wasPlayingBeforeHide) audio.pause();
    } else if (wasPlayingBeforeHide) {
      wasPlayingBeforeHide = false;
      play();
    }
  });
  button.hidden = false;
  play();
}

/* Countdown */

const weddingTime = new Date(cfg.weddingTime).getTime();
const hasValidWeddingTime = !Number.isNaN(weddingTime);
const indianDate = (time) => new Date(time).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

if (hasValidWeddingTime) {
  let timer;
  let countdownDone = false;

  const tick = () => {
    const now = Date.now();
    const left = Math.floor((weddingTime - now) / 1000);
    if (left <= 0) {
      countdownDone = true;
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
      number.textContent = unit === 'days' ? String(value) : String(value).padStart(2, '0');
      number.nextElementSibling.textContent = value === 1 ? unit.slice(0, -1) : unit;
    }
    $('countdown').hidden = false;
  };

  timer = setInterval(() => {
    if (!document.hidden) tick();
  }, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !countdownDone) tick();
  });
  tick();
}

/* Add to calendar */

const calendarMenu = $('calendar-menu');
const gcalLink = $('gcal-link');
const icsDownload = $('ics-download');

if (calendarMenu && gcalLink && icsDownload) {
  const title = 'Wedding of Rashid & Afreen';
  const detailsParts = [
    'Wedding lunch of Rashid and Afreen at Khadeeja Castle, Pokkarathara, Edappal, Malappuram.',
  ];
  if (cfg.eventTimeLabel) detailsParts.push(`Time: ${cfg.eventTimeLabel}`);
  if (cfg.mapsUrl) detailsParts.push(`Directions: ${cfg.mapsUrl}`);
  const details = detailsParts.join('\n');

  const isTimed = Boolean((cfg.eventTimeLabel || cfg.weddingEndTime) && hasValidWeddingTime);
  const parsedEnd = cfg.weddingEndTime ? new Date(cfg.weddingEndTime).getTime() : NaN;
  const endTime = !Number.isNaN(parsedEnd) && parsedEnd > weddingTime
    ? parsedEnd
    : weddingTime + 3 * 3600 * 1000;

  const toCalUtc = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const toCalDate = (dateStr) => dateStr.replace(/-/g, '');
  const nextDateStr = (dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + 1));
    return dt.toISOString().slice(0, 10);
  };
  const escapeIcs = (value) => String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');

  const eventDate = hasValidWeddingTime ? indianDate(weddingTime) : '2027-07-26';
  const gcalDates = isTimed
    ? `${toCalUtc(weddingTime)}/${toCalUtc(endTime)}`
    : `${toCalDate(eventDate)}/${toCalDate(nextDateStr(eventDate))}`;

  const gcalParams = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: gcalDates,
    details,
    location: fullAddress,
  });
  if (isTimed) gcalParams.set('ctz', 'Asia/Kolkata');
  gcalLink.href = `https://calendar.google.com/calendar/render?${gcalParams.toString()}`;

  icsDownload.addEventListener('click', () => {
    const dtLines = isTimed
      ? [`DTSTART:${toCalUtc(weddingTime)}`, `DTEND:${toCalUtc(endTime)}`]
      : [`DTSTART;VALUE=DATE:${toCalDate(eventDate)}`, `DTEND;VALUE=DATE:${toCalDate(nextDateStr(eventDate))}`];

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Rashid and Afreen//Wedding Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:rashid-weds-afreen-${toCalDate(eventDate)}@rashidrafeek.github.io`,
      `DTSTAMP:${toCalUtc(Date.now())}`,
      ...dtLines,
      `SUMMARY:${escapeIcs(title)}`,
      `LOCATION:${escapeIcs(fullAddress)}`,
      `DESCRIPTION:${escapeIcs(details)}`,
      ...(cfg.mapsUrl ? [`URL:${escapeIcs(cfg.mapsUrl)}`] : []),
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Rashid-and-Afreen-Wedding.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    calendarMenu.open = false;
  });

  document.addEventListener('click', (event) => {
    if (calendarMenu.open && !calendarMenu.contains(event.target)) {
      calendarMenu.open = false;
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && calendarMenu.open) {
      calendarMenu.open = false;
      calendarMenu.querySelector('summary')?.focus();
    }
  });
}

/* Optional WhatsApp wishes button */

if (cfg.whatsappWishes) {
  const digits = String(cfg.whatsappWishes).replace(/\D/g, '');
  if (digits) {
    const message = guest
      ? `Assalamu alaikum! Warmest wedding wishes to Rashid and Afreen from ${guest}.`
      : 'Assalamu alaikum! Warmest wedding wishes to Rashid and Afreen.';
    $('whatsapp-link').href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    $('whatsapp-cta').hidden = false;
  }
}

/* Wishes */

if (cfg.wishesDb) {
  const PAGE = 6;
  const endpoint = `${cfg.wishesDb.replace(/\/$/, '')}/wishes.json`;
  const wishesState = $('wishes-state');
  let wishes = [];
  let shown = PAGE;
  let lastWishAt = 0;

  const getLastWishAt = () => {
    try {
      const saved = Number(localStorage.getItem(COOLDOWN_KEY));
      return Math.max(lastWishAt, Number.isFinite(saved) ? saved : 0);
    } catch {
      return lastWishAt;
    }
  };
  const setLastWishAt = (ts) => {
    lastWishAt = ts;
    try {
      localStorage.setItem(COOLDOWN_KEY, String(ts));
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  };

  const setWishesState = (text) => {
    if (!wishesState) return;
    wishesState.textContent = text;
    wishesState.hidden = !text;
  };

  const formatWishDate = (ts) => {
    if (!ts || !Number.isFinite(Number(ts))) return '';
    return new Date(Number(ts)).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const render = () => {
    $('wish-list').replaceChildren(...wishes.slice(0, shown).map(({ name, message, at }) => {
      const item = document.createElement('li');
      const text = document.createElement('p');
      const meta = document.createElement('div');
      const from = document.createElement('b');
      meta.className = 'wish-meta';
      text.textContent = message;
      from.textContent = name;
      meta.append(from);
      const dateText = formatWishDate(at);
      if (dateText) {
        const time = document.createElement('time');
        time.dateTime = new Date(Number(at)).toISOString();
        time.textContent = dateText;
        meta.append(time);
      }
      item.append(text, meta);
      return item;
    }));
    $('wish-more').hidden = shown >= wishes.length;
    setWishesState(wishes.length === 0 ? 'Be the first to leave a wish.' : '');
  };

  const load = async () => {
    if (wishes.length === 0) setWishesState('Loading wishes…');
    try {
      const response = await fetch(`${endpoint}?orderBy="$key"&limitToLast=300`);
      if (!response.ok) throw new Error(`Wishes could not be loaded (${response.status})`);
      wishes = Object.values(await response.json() || {}).sort((a, b) => (b.at || 0) - (a.at || 0));
      render();
    } catch (error) {
      console.error(error);
      if (wishes.length === 0) {
        setWishesState('Wishes could not be loaded right now. Please try again later.');
      }
    }
  };

  $('wish-more').addEventListener('click', () => { shown += PAGE; render(); });

  $('wish-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    if (form.elements.website && form.elements.website.value) {
      form.reset();
      $('wish-status').textContent = 'Your wish has been sent. Thank you!';
      return;
    }
    const button = form.querySelector('button');
    const name = form.elements.name.value.trim();
    const message = form.elements.message.value.trim();
    if (!name || !message) {
      $('wish-status').textContent = 'Please add your name and a wish.';
      return;
    }
    const remainingMs = COOLDOWN_MS - (Date.now() - getLastWishAt());
    if (remainingMs > 0) {
      const seconds = Math.ceil(remainingMs / 1000);
      $('wish-status').textContent = `Please wait ${seconds} second${seconds === 1 ? '' : 's'} before sending another wish.`;
      return;
    }
    button.disabled = true;
    $('wish-status').textContent = 'Sending…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message, at: { '.sv': 'timestamp' } }),
      });
      if (!response.ok) throw new Error(`Wish was refused (${response.status})`);
      setLastWishAt(Date.now());
      form.reset();
      $('wish-status').textContent = 'Your wish has been sent. Thank you!';
      load();
    } catch (error) {
      console.error(error);
      $('wish-status').textContent = 'Your wish was not sent. Check your connection and try again.';
    } finally {
      button.disabled = false;
    }
  });

  $('wishes').hidden = false;
  load();
}
