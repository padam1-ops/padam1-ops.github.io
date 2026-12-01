document.documentElement.classList.add('js');
const journey = document.querySelector('.journey');
if (journey) {
  const stage = journey.querySelector('.chapter-stage');
  const panels = [...stage.querySelectorAll('.chapter')];
  document.body.classList.add('journey-ready');
  let current = 0;
  function update(index) {
    current = index;
    document.querySelectorAll('.languages a').forEach(link => { link.hash = panels[index].id; });
  }
  function followHash() {
    const index = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (index >= 0) {
      stage.scrollTo({top: panels[index].offsetTop - panels[0].offsetTop, behavior:'instant'});
      update(index);
    }
  }
  let scheduled = false;
  stage.addEventListener('scroll', () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      const top = stage.getBoundingClientRect().top;
      let closest = 0, distance = Infinity;
      panels.forEach((panel, index) => {
        const nextDistance = Math.abs(panel.getBoundingClientRect().top - top);
        if (nextDistance < distance) { closest = index; distance = nextDistance; }
      });
      if (closest !== current) update(closest);
      scheduled = false;
    });
  }, {passive:true});
  window.addEventListener('hashchange', followHash);
  update(0);
  requestAnimationFrame(followHash);
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const value = Number(element.dataset.count);
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / 650, 1);
        element.textContent = String(Math.round(value * progress));
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      observer.unobserve(element);
    });
  });
  document.querySelectorAll('[data-count]').forEach(element => observer.observe(element));
}

const german = document.documentElement.lang === 'de';
const signup = document.querySelector('#newsletter-demo');
if (signup) {
  signup.querySelector('button').disabled = false;
  signup.addEventListener('submit', event => {
    event.preventDefault();
    if (!signup.reportValidity()) return;
    const result = signup.querySelector('#subscribe-result');
    result.textContent = german
      ? 'Vielen Dank für dein Interesse!'
      : 'Thank you for your interest!';
    result.hidden = false;
    signup.reset();
  });
}
const calendar = document.querySelector('.interactive-calendar');
if (calendar) {
  const locale = german ? 'de-DE' : 'en-US';
  const today = new Date();
  let month = new Date(today.getFullYear(), today.getMonth(), 1);
  let selected = '';
  const dayGrid = calendar.querySelector('.calendar-days');
  const title = calendar.querySelector('#calendar-month');
  const weekdays = german ? ['Mo','Di','Mi','Do','Fr','Sa','So'] : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  weekdays.forEach(text => {
    const label = document.createElement('span'); label.textContent = text;
    calendar.querySelector('.calendar-weekdays').append(label);
  });
  function renderMonth() {
    title.textContent = month.toLocaleDateString(locale, {month:'long', year:'numeric'});
    dayGrid.replaceChildren();
    const offset = (month.getDay() + 6) % 7;
    for (let i = 0; i < offset; i++) {
      const blank = document.createElement('span'); blank.setAttribute('aria-hidden','true'); dayGrid.append(blank);
    }
    const count = new Date(month.getFullYear(), month.getMonth()+1, 0).getDate();
    for (let day = 1; day <= count; day++) {
      const date = new Date(month.getFullYear(), month.getMonth(), day);
      const key = `${date.getFullYear()}-${date.getMonth()}-${day}`;
      const button = document.createElement('button'); button.type = 'button'; button.textContent = day;
      button.setAttribute('aria-label', date.toLocaleDateString(locale, {weekday:'long',year:'numeric',month:'long',day:'numeric'}));
      button.setAttribute('aria-pressed', String(selected === key));
      if (date.toDateString() === today.toDateString()) button.setAttribute('aria-current','date');
      button.addEventListener('click', () => {
        selected = key;
        dayGrid.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        calendar.querySelector('#selected-day').textContent = date.toLocaleDateString(locale, {day:'numeric', month:'long', year:'numeric'});
        calendar.querySelector('#availability-message').textContent = german ? 'Leider ist für diesen Tag kein Termin verfügbar.' : 'Unfortunately, no appointments are available on this day.';
      });
      dayGrid.append(button);
    }
  }
  function moveMonth(delta) {
    month = new Date(month.getFullYear(), month.getMonth()+delta, 1);
    selected = '';
    calendar.querySelector('#selected-day').textContent = german ? 'Wähle einen Tag aus.' : 'Choose a day.';
    calendar.querySelector('#availability-message').textContent = german ? 'Aktuell stehen keine Termine zur Onlinebuchung zur Verfügung.' : 'There are currently no appointments available for online booking.';
    renderMonth();
  }
  calendar.querySelector('[data-month-prev]').addEventListener('click', () => moveMonth(-1));
  calendar.querySelector('[data-month-next]').addEventListener('click', () => moveMonth(1));
  renderMonth();
}
