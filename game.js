const rounds = [
  {
    events: [
      'GET /api/status · 200 · 18 req/min · 10.0.4.12',
      'POST /login · 401 · 142 req/min · 185.22.91.7',
      'GET /assets/logo.svg · 200 · 7 req/min · 10.0.4.18'
    ],
    answer: 1,
    explain: 'A burst of failed logins from one external address is the strongest signal here.'
  },
  {
    events: [
      'DNS query · 2.1 KB · 10.0.3.9 · 09:14:02',
      'HTTPS upload · 8.4 MB · 10.0.3.21 · 09:14:08',
      'DNS query · 2.4 KB · 10.0.3.9 · 09:14:09'
    ],
    answer: 1,
    explain: 'The unusually large upload stands out against the small routine events.'
  },
  {
    events: [
      'SSH login · accepted · known host · 08:30',
      'HTTPS request · 200 · 23 req/min · 10.0.1.16',
      'Port scan · 38 ports · 1.8 sec · 203.0.113.44'
    ],
    answer: 2,
    explain: 'A rapid sweep across many ports can indicate reconnaissance.'
  }
];

const list = document.querySelector('#event-list');
const feedback = document.querySelector('#game-feedback');
const progress = document.querySelector('#lab-progress');
const next = document.querySelector('#game-next');
const restart = document.querySelector('#game-restart');
let roundIndex = 0;

function renderRound() {
  const round = rounds[roundIndex];
  progress.textContent = `Round ${roundIndex + 1} of ${rounds.length}`;
  feedback.textContent = 'Select one event to make your call.';
  next.hidden = true;
  restart.hidden = true;
  list.replaceChildren(...round.events.map((event, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'event-choice';
    button.innerHTML = `<span>${event}</span><span class="event-mark" aria-hidden="true">↗</span>`;
    button.addEventListener('click', () => choose(index));
    return button;
  }));
}

function choose(selected) {
  const round = rounds[roundIndex];
  const correct = selected === round.answer;
  [...list.children].forEach((button, index) => {
    button.disabled = true;
    if (index === round.answer) button.classList.add('is-correct');
    else if (index === selected) button.classList.add('is-wrong');
  });
  feedback.textContent = `${correct ? 'Good catch.' : 'Not quite.'} ${round.explain}`;
  if (roundIndex < rounds.length - 1) next.hidden = false;
  else {
    progress.textContent = 'Challenge complete';
    restart.hidden = false;
  }
}

next.addEventListener('click', () => { roundIndex += 1; renderRound(); });
restart.addEventListener('click', () => { roundIndex = 0; renderRound(); });
renderRound();
