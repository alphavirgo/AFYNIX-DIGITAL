/* ==========================================================
   WEEK 3 — DEVQUIZZ INTERACTIVE APPLICATION SCRIPT
   Handles: Question bank rendering, DOM manipulation, progress bar,
   score & streak state, instant answer feedback & quiz restart.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Frontend Engineering Questions JSON Array
  const QUESTIONS = [
    {
      id: 1,
      category: 'HTML5',
      question: 'Which semantic HTML5 element represents self-contained content intended to be independently reusable or distributable?',
      options: ['<section>', '<article>', '<div>', '<aside>'],
      correct: 1,
      explanation: 'The <article> element is intended to encapsulate self-contained compositions like blog posts, news articles, or product cards.'
    },
    {
      id: 2,
      category: 'CSS3',
      question: 'Which CSS Flexbox property aligns flex items along the cross axis (vertical in row direction)?',
      options: ['justify-content', 'align-items', 'flex-direction', 'align-content'],
      correct: 1,
      explanation: 'align-items defines default alignment for items along the cross axis (perpendicular to main axis).'
    },
    {
      id: 3,
      category: 'JavaScript',
      question: 'What is the output of typeof null in JavaScript?',
      options: ['"null"', '"undefined"', '"object"', '"boolean"'],
      correct: 2,
      explanation: 'typeof null returning "object" is a legacy bug in JS since its initial 1995 implementation, preserved for backward compatibility.'
    },
    {
      id: 4,
      category: 'DOM API',
      question: 'Which method creates a new DOM element node in memory before appending to the document?',
      options: ['document.createElement()', 'document.appendChild()', 'document.querySelector()', 'document.innerHTML()'],
      correct: 0,
      explanation: 'document.createElement(tagName) instantiates a new Element node in memory.'
    },
    {
      id: 5,
      category: 'Async JS',
      question: 'What does an async function always return in JavaScript?',
      options: ['A String', 'A Promise', 'Undefined', 'A Callback'],
      correct: 1,
      explanation: 'Async functions always return a Promise, implicitly wrapping non-promise return values into Promise.resolve().'
    }
  ];

  // App State
  let currentIndex = 0;
  let score = 0;
  let streak = 0;
  let selectedOptionIndex = null;

  // DOM Elements
  const quizCard = document.getElementById('quizCard');
  const streakBadge = document.getElementById('streakBadge');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  const categoryBadge = document.getElementById('categoryBadge');
  const questionContainer = document.getElementById('questionContainer');
  const questionText = document.getElementById('questionText');
  const optionsGrid = document.getElementById('optionsGrid');
  const explanationBox = document.getElementById('explanationBox');
  const explanationText = document.getElementById('explanationText');
  const liveScore = document.getElementById('liveScore');
  const nextBtn = document.getElementById('nextBtn');

  // Initialize Quiz immediately
  initQuiz();

  function initQuiz() {
    currentIndex = 0;
    score = 0;
    streak = 0;
    renderQuestion();
  }

  function renderQuestion() {
    selectedOptionIndex = null;
    explanationBox.classList.add('hidden');
    nextBtn.style.display = 'none';

    if (currentIndex >= QUESTIONS.length) {
      renderResults();
      return;
    }

    const currentQ = QUESTIONS[currentIndex];

    // Update Progress Header
    const pct = ((currentIndex + 1) / QUESTIONS.length) * 100;
    progressBar.style.width = `${pct}%`;
    progressText.textContent = `Question ${currentIndex + 1} of ${QUESTIONS.length}`;
    categoryBadge.textContent = currentQ.category;
    streakBadge.textContent = `⚡ Streak: ${streak}`;
    liveScore.textContent = score;

    // Render Question Text
    questionText.textContent = currentQ.question;

    // Render Option Buttons via DOM Manipulation
    optionsGrid.innerHTML = '';
    currentQ.options.forEach((optText, index) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      
      const keySpan = document.createElement('span');
      keySpan.className = 'opt-key';
      keySpan.textContent = String.fromCharCode(65 + index);

      const valSpan = document.createElement('span');
      valSpan.className = 'opt-val';
      valSpan.textContent = optText;

      btn.appendChild(keySpan);
      btn.appendChild(valSpan);
      btn.addEventListener('click', () => handleOptionClick(index));
      optionsGrid.appendChild(btn);
    });
  }

  function handleOptionClick(optionIndex) {
    if (selectedOptionIndex !== null) return; // Prevent multiple choices
    selectedOptionIndex = optionIndex;

    const currentQ = QUESTIONS[currentIndex];
    const isCorrect = optionIndex === currentQ.correct;
    const optionBtns = optionsGrid.querySelectorAll('.option-btn');

    if (isCorrect) {
      score++;
      streak++;
      optionBtns[optionIndex].classList.add('correct');
      const badge = document.createElement('span');
      badge.className = 'badge-icon';
      badge.textContent = ' ✅ Correct';
      optionBtns[optionIndex].appendChild(badge);
    } else {
      streak = 0;
      optionBtns[optionIndex].classList.add('incorrect');
      const badge = document.createElement('span');
      badge.className = 'badge-icon';
      badge.textContent = ' ❌ Incorrect';
      optionBtns[optionIndex].appendChild(badge);

      // Reveal correct option
      optionBtns[currentQ.correct].classList.add('correct');
    }

    // Disable all options
    optionBtns.forEach(btn => btn.disabled = true);

    // Update Live Score & Streak
    liveScore.textContent = score;
    streakBadge.textContent = `⚡ Streak: ${streak}`;

    // Display Explanation
    explanationText.textContent = currentQ.explanation;
    explanationBox.classList.remove('hidden');

    // Show Next Button
    nextBtn.style.display = 'inline-flex';
    if (currentIndex === QUESTIONS.length - 1) {
      nextBtn.textContent = 'See Final Results 🏆';
    } else {
      nextBtn.textContent = 'Next Question →';
    }
  }

  nextBtn.addEventListener('click', () => {
    currentIndex++;
    renderQuestion();
  });

  function renderResults() {
    const pct = Math.round((score / QUESTIONS.length) * 100);
    let gradeMsg = 'Great effort!';
    if (pct === 100) gradeMsg = '🏆 Perfect Score! You are a Frontend Master!';
    else if (pct >= 80) gradeMsg = '🌟 Excellent Job! Strong Web Engineering skills.';
    else if (pct >= 60) gradeMsg = '👍 Good performance! Review HTML/CSS/JS topics.';

    questionContainer.innerHTML = `
      <div class="quiz-results" style="text-align:center; padding: 20px 0;">
        <div style="font-size: 3.5rem; margin-bottom: 12px;">🎉</div>
        <h2 style="font-size:1.8rem; margin-bottom: 8px;">Quiz Completed!</h2>
        <p style="color:var(--text-muted); font-size:1.1rem; margin-bottom: 24px;">${gradeMsg}</p>
        <div style="font-size: 3rem; font-weight: 800; color: var(--color-brand-accent); margin-bottom: 20px;">
          ${score} / ${QUESTIONS.length} <span style="font-size:1.4rem; color:var(--text-muted);">(${pct}%)</span>
        </div>
        <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:24px;">
          <button id="restartBtn" class="btn btn-primary">🔄 Restart Quiz</button>
          <a href="../index.html" class="back-to-hub-btn">Back to Hub</a>
        </div>
      </div>
    `;

    nextBtn.style.display = 'none';

    document.getElementById('restartBtn').addEventListener('click', () => {
      window.location.reload();
    });
  }
});
