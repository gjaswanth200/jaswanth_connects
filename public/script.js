const $ = (id) => document.getElementById(id);

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

async function loadContent() {
  try {
    const c = await (await fetch('/api/content')).json();
    document.title = `${c.brand} | DSA tutor and digital marketer`;
    $('brand').textContent = c.brand;
    $('headline').textContent = c.headline;
    $('about').textContent = c.about;
    $('tTitle').textContent = c.tutoring.title;
    $('tText').textContent = c.tutoring.text;
    c.tutoring.topics.forEach((t) => $('topics').append(el('li', t)));
    c.services.forEach((s) => {
      const d = el('div');
      d.append(el('h3', s.title), el('p', s.text));
      $('serviceList').append(d);
    });
    $('mail').textContent = c.email;
    $('mail').href = 'mailto:' + c.email;
    c.links.forEach((l) => {
      const a = el('a', l.label);
      a.href = l.url; a.target = '_blank'; a.rel = 'noopener';
      $('links').append(a);
    });
    $('foot').textContent = `© ${new Date().getFullYear()} ${c.brand}`;
  } catch {
    $('headline').textContent = 'Content could not load. Start the server with npm start.';
  }
}

// Binary search demo
const arr = Array.from({ length: 15 }, (_, i) => i * 2 + 1); // 1,3,5,...,29
const cells = $('cells');
arr.forEach((v) => cells.append(el('div', v, 'cell in')));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let running = false;

$('searchForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (running) return;
  running = true;
  const target = Number($('target').value);
  const kids = [...cells.children];
  let lo = 0, hi = arr.length - 1, steps = 0, found = false;
  kids.forEach((k, i) => (k.className = 'cell in'));
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    steps++;
    kids.forEach((k, i) => (k.className = 'cell' + (i >= lo && i <= hi ? ' in' : '')));
    kids[mid].classList.add('mid');
    $('searchNote').textContent = `Step ${steps}: checking ${arr[mid]}, ${arr.length ? hi - lo + 1 : 0} numbers left.`;
    await wait(700);
    if (arr[mid] === target) { kids[mid].className = 'cell hit'; found = true; break; }
    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  $('searchNote').textContent = found
    ? `Found ${target} in ${steps} steps. Linear search could take up to ${arr.length}.`
    : `${target} isn't in the list (odd numbers 1 to 29 only). Checked in ${steps} steps.`;
  running = false;
});

$('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const body = Object.fromEntries(new FormData(f));
  try {
    const r = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!r.ok) throw new Error();
    f.reset();
    $('formNote').textContent = 'Message sent. I will reply by email.';
  } catch {
    $('formNote').textContent = 'Message failed. Please email me directly.';
  }
});

loadContent();
