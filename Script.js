let questions = [];
let index = 0;
let score = 0;
let timer;
let timeLeft = 60;
let userAnswers = [];
let reviewIndex = 0;

// ==================
//  CONFETTI ENGINE
// ==================
(function () {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let particles = [];
  let rafId = null;
  let running = false;

  const COLORS = ['#f43f5e','#a855f7','#6366f1','#22d3ee','#4ade80','#facc15','#fb923c','#e879f9'];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.3 - 10,
      r: Math.random() * 8 + 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 4 + 2,
      angle: Math.random() * 360,
      spin: (Math.random() - 0.5) * 10,
      opacity: 1,
      shape: Math.random() > 0.5 ? 'rect' : 'circle'
    };
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate((p.angle * Math.PI) / 180);
      if (p.shape === 'rect') {
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.5);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.angle += p.spin;
      if (p.y > canvas.height * 0.85) p.opacity -= 0.025;
    });
    particles = particles.filter(p => p.opacity > 0);
  }

  function loop() {
    draw();
    if (particles.length > 0) {
      rafId = requestAnimationFrame(loop);
    } else {
      canvas.style.display = 'none';
      running = false;
    }
  }

  window.launchConfetti = function () {
    if (!canvas || !ctx) return;
    resize();
    canvas.style.display = 'block';
    particles = [];
    for (let i = 0; i < 160; i++) {
      particles.push(createParticle());
    }
    // burst from centre-top
    for (let i = 0; i < 80; i++) {
      const p = createParticle();
      p.x = window.innerWidth / 2 + (Math.random() - 0.5) * 200;
      p.y = window.innerHeight * 0.35;
      p.vx = (Math.random() - 0.5) * 14;
      p.vy = -(Math.random() * 10 + 6);
      particles.push(p);
    }
    if (!running) {
      running = true;
      rafId = requestAnimationFrame(loop);
    }
  };

  window.addEventListener('resize', () => { if (running) resize(); });
})();

// ==================
//  START QUIZ
// ==================
async function startQuiz(e) {
  const level   = document.getElementById('level').value;
  const subject = document.getElementById('subject').value;

  if (e && e.currentTarget) {
    e.currentTarget.classList.add('scale-95');
    setTimeout(() => e.currentTarget.classList.remove('scale-95'), 150);
  }

  try {
    const res = await fetch(`/questions?level=${level}&subject=${subject}`);
    questions = await res.json();

    if (questions.length === 0) {
      alert('No questions found! Please try another subject.');
      return;
    }

    index = 0; score = 0; userAnswers = []; reviewIndex = 0;

    const startDiv = document.getElementById('start');
    const quizDiv  = document.getElementById('quiz');

    startDiv.classList.add('opacity-0', 'scale-95');
    setTimeout(() => {
      startDiv.style.display = 'none';
      quizDiv.style.display = 'flex';
      quizDiv.classList.add('animate-fade-in-up');
      showQuestion();
    }, 300);

  } catch (err) {
    console.error(err);
    alert('Error loading quiz. Is the server running?');
  }
}

// ==================
//  SHOW QUESTION
// ==================
function showQuestion() {
  if (index >= questions.length || index >= 10) { endQuiz(); return; }

  const q = questions[index];
  document.getElementById('question-progress').innerText =
    `Question ${index + 1} of ${Math.min(questions.length, 10)}`;

  const qTitle = document.getElementById('question');
  qTitle.classList.remove('question-animate', 'animate-fade-in');
  void qTitle.offsetWidth; // reflow to restart animation
  qTitle.classList.add('question-animate');
  qTitle.innerText = `[${q.subject}] ${q.question}`;

  const optionsDiv = document.getElementById('options');
  optionsDiv.innerHTML = '';

  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.innerText = opt;
    btn.className = 'option-btn';
    // Staggered fade-in for each option
    btn.style.opacity = '0';
    btn.style.transform = 'translateY(10px)';
    btn.style.transition = `opacity 0.3s ease ${i * 0.08}s, transform 0.3s ease ${i * 0.08}s`;
    setTimeout(() => {
      btn.style.opacity = '1';
      btn.style.transform = 'translateY(0)';
    }, 20);
    btn.onclick = (ev) => {
      // Pulse selected button
      btn.style.background = 'rgba(139,92,246,0.5)';
      btn.style.borderColor = 'rgba(168,85,247,1)';
      btn.style.boxShadow = '0 0 20px rgba(168,85,247,0.5)';
      btn.style.transform = 'scale(0.97)';
      setTimeout(() => selectAnswer(i), 200);
    };
    optionsDiv.appendChild(btn);
  });

  startTimer();
}

// ==================
//  TIMER
// ==================
function startTimer() {
  clearInterval(timer);
  timeLeft = 60;
  const td = document.getElementById('timer');
  td.innerText = '01:00';
  td.classList.remove('text-red-400', 'animate-pulse', 'border-red-500/50', 'text-red-300');

  timer = setInterval(() => {
    timeLeft--;
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    td.innerText = `0${m}:${s.toString().padStart(2, '0')}`;
    if (timeLeft <= 10) td.classList.add('text-red-300', 'animate-pulse', 'border-red-500/50');
    if (timeLeft <= 0) {
      clearInterval(timer);
      userAnswers.push(-1);
      index++;
      showQuestion();
    }
  }, 1000);
}

// ==================
//  SELECT ANSWER
// ==================
function selectAnswer(i) {
  clearInterval(timer);
  if (i === questions[index].answer) score++;
  userAnswers.push(i);
  index++;
  showQuestion();
}

// ==================
//  END QUIZ
// ==================
function endQuiz() {
  const quizDiv   = document.getElementById('quiz');
  const resultDiv = document.getElementById('result');

  quizDiv.style.opacity = '0';
  setTimeout(() => {
    quizDiv.style.display = 'none';
    quizDiv.style.opacity = '';
    quizDiv.classList.remove('animate-fade-in-up');

    // Score message
    const pct = (score / index) * 100;
    let emoji = '🏆', msg = '';
    if (pct === 100)      { emoji = '🎯'; msg = 'Perfect Score! You are a genius!'; }
    else if (pct >= 80)   { emoji = '🥇'; msg = 'Outstanding! Almost perfect!'; }
    else if (pct >= 60)   { emoji = '👏'; msg = 'Great job! Keep it up!'; }
    else if (pct >= 40)   { emoji = '🙂'; msg = 'Not bad! A bit more practice!'; }
    else                  { emoji = '📚'; msg = 'Keep studying — you will get there!'; }

    document.getElementById('score-emoji').innerText = emoji;
    document.getElementById('score').innerText = `${score} / ${index}`;
    document.getElementById('score-msg').innerText  = msg;

    resultDiv.style.display = 'flex';
    resultDiv.classList.add('animate-zoom-in');

    // 🎉 Launch confetti!
    setTimeout(() => launchConfetti(), 200);
  }, 300);
}

// ==================
//  REVIEW SYSTEM
// ==================
function startReview(e) {
  if (e && e.currentTarget) {
    e.currentTarget.classList.add('scale-95');
    setTimeout(() => e.currentTarget.classList.remove('scale-95'), 150);
  }
  document.getElementById('result').style.display = 'none';
  const rev = document.getElementById('review-single');
  rev.style.display = 'flex';
  reviewIndex = 0;
  renderReview();
}

function exitReview(e) {
  if (e && e.currentTarget) {
    e.currentTarget.classList.add('scale-95');
    setTimeout(() => e.currentTarget.classList.remove('scale-95'), 150);
  }
  document.getElementById('review-single').style.display = 'none';
  const res = document.getElementById('result');
  res.style.display = 'flex';
  res.classList.add('animate-zoom-in');
}

function nextReview() { if (reviewIndex < userAnswers.length - 1) { reviewIndex++; renderReview(); } }
function prevReview() { if (reviewIndex > 0) { reviewIndex--; renderReview(); } }

function renderReview() {
  if (reviewIndex >= userAnswers.length) return;
  const q    = questions[reviewIndex];
  const uAns = userAnswers[reviewIndex];

  document.getElementById('review-progress').innerText = `Review: ${reviewIndex + 1} of ${userAnswers.length}`;

  const statusEl = document.getElementById('review-status');
  if (uAns === -1) {
    statusEl.innerText   = 'Time Out ⏰';
    statusEl.className   = 'text-sm font-bold bg-yellow-500/20 text-yellow-300 py-1 px-3 rounded-full border border-yellow-500/30 shadow-[0_0_10px_rgba(250,204,21,0.3)]';
  } else if (uAns === q.answer) {
    statusEl.innerText   = 'Correct ✅';
    statusEl.className   = 'text-sm font-bold bg-emerald-500/20 text-emerald-300 py-1 px-3 rounded-full border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.3)]';
  } else {
    statusEl.innerText   = 'Wrong ❌';
    statusEl.className   = 'text-sm font-bold bg-red-500/20 text-red-300 py-1 px-3 rounded-full border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)]';
  }

  const qTitle = document.getElementById('review-question');
  qTitle.innerText = `[${q.subject}] ${q.question}`;
  qTitle.classList.remove('animate-fade-in'); void qTitle.offsetWidth; qTitle.classList.add('animate-fade-in');

  const optDiv = document.getElementById('review-options');
  optDiv.innerHTML = '';
  optDiv.classList.remove('animate-slide-up'); void optDiv.offsetWidth; optDiv.classList.add('animate-slide-up');

  let html = '';
  q.options.forEach((opt, i) => {
    let bg   = 'bg-gray-800/60 border-gray-600';
    let text = 'text-gray-200';
    let icon = '';

    if (i === q.answer) {
      bg   = 'bg-emerald-500/20 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]';
      text = 'text-emerald-300 font-bold';
      icon = uAns === i ? '✅ (Your Correct Answer)' : '✨ (Correct Answer)';
    } else if (i === uAns) {
      bg   = 'bg-red-500/20 border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]';
      text = 'text-red-300 font-bold line-through';
      icon = '❌ (Your Wrong Answer)';
    }

    html += `
      <div class="w-full ${bg} border p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-2 animate-fade-in">
        <span class="${text} text-base font-medium">${opt}</span>
        <span class="${text} text-xs text-right whitespace-nowrap">${icon}</span>
      </div>`;
  });
  optDiv.innerHTML = html;

  const prev = document.getElementById('review-prev');
  const next = document.getElementById('review-next');
  prev.disabled = reviewIndex === 0;
  next.disabled = reviewIndex === userAnswers.length - 1;
  prev.classList.toggle('opacity-50',   reviewIndex === 0);
  prev.classList.toggle('cursor-not-allowed', reviewIndex === 0);
  next.classList.toggle('opacity-50',   reviewIndex === userAnswers.length - 1);
  next.classList.toggle('cursor-not-allowed', reviewIndex === userAnswers.length - 1);
}

// ==================
//  SUBMIT SCORE
// ==================
async function submitScore(e) {
  if (e && e.currentTarget) {
    e.currentTarget.classList.add('scale-95');
    setTimeout(() => e.currentTarget.classList.remove('scale-95'), 150);
  }
  const name = document.getElementById('name').value.trim() || 'Anonymous';
  const res  = await fetch('/leaderboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, score })
  });
  const data = await res.json();

  const board = document.getElementById('leaderboard');
  board.style.display = 'block';
  board.classList.add('animate-slide-up');
  board.innerHTML = '<p style="font-size:1rem;font-weight:700;margin-bottom:16px;text-align:center;color:#c084fc;text-transform:uppercase;letter-spacing:0.1em;">🏅 Top Players</p>';
  data.forEach((p, i) => {
    const medal = ['🥇', '🥈', '🥉'][i] || '✨';
    board.innerHTML += `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 8px;border-bottom:1px solid rgba(255,255,255,0.08);" class="animate-fade-in">
        <span style="font-weight:600;font-size:0.95rem;">${medal} ${p.name}</span>
        <span style="font-weight:700;color:#6ee7b7;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);padding:3px 12px;border-radius:999px;font-size:0.85rem;">${p.score} pts</span>
      </div>`;
  });
}

// ==================
//  RESTART QUIZ
// ==================
function restartQuiz(e) {
  if (e && e.currentTarget) {
    const icon = e.currentTarget.querySelector('.retest-icon');
    if (icon) icon.classList.add('rotate-180');
    e.currentTarget.classList.add('scale-95');
    setTimeout(() => {
      if (icon) icon.classList.remove('rotate-180');
      e.currentTarget.classList.remove('scale-95');
    }, 300);
  }

  const resultDiv = document.getElementById('result');
  resultDiv.style.opacity = '0';
  setTimeout(() => {
    resultDiv.style.display = 'none';
    resultDiv.style.opacity = '';
    resultDiv.classList.remove('animate-zoom-in');

    const startDiv = document.getElementById('start');
    startDiv.style.display = 'flex';
    startDiv.classList.add('animate-fade-in');

    const board = document.getElementById('leaderboard');
    board.innerHTML = '';
    board.style.display = 'none';
    document.getElementById('review-single').style.display = 'none';
    document.getElementById('timer').innerText = '';
    document.getElementById('name').value = '';
    document.getElementById('subject').value = 'all';
    document.getElementById('level').value   = 'easy';
  }, 300);
}