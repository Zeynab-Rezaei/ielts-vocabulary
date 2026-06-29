const CARDS_PER_PAGE = 3;
let units = window.wordsData || [];
let currentUnit = null;
let currentPage = 0;
let currentWords = [];

// ===== DOM Elements =====
const unitsView = document.getElementById('unitsView');
const cardsView = document.getElementById('cardsView');
const unitsGrid = document.getElementById('unitsGrid');
const cardsGrid = document.getElementById('cardsGrid');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const pageInfo = document.getElementById('pageInfo');
const backBtn = document.getElementById('backBtn');
const currentUnitTitle = document.getElementById('currentUnitTitle');
const currentUnitInfo = document.getElementById('currentUnitInfo');
const headerSubtitle = document.getElementById('headerSubtitle');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');

// Toolbar
const searchBtn = document.getElementById('searchBtn');
const statsBtn = document.getElementById('statsBtn');
const hardListBtn = document.getElementById('hardListBtn');
const themeBtn = document.getElementById('themeBtn');
const themeIcon = document.getElementById('themeIcon');
const themeText = document.getElementById('themeText');

// Modals
const searchModal = document.getElementById('searchModal');
const statsModal = document.getElementById('statsModal');
const hardListModal = document.getElementById('hardListModal');
const closeSearch = document.getElementById('closeSearch');
const closeStats = document.getElementById('closeStats');
const closeHardList = document.getElementById('closeHardList');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const statsGrid = document.getElementById('statsGrid');
const statsTotal = document.getElementById('statsTotal');
const hardListContent = document.getElementById('hardListContent');

// ===== Colors =====
const unitColors = [
  ['#ffb6d5', '#ff9ec7'], ['#c8a8e8', '#b06ab3'], ['#a8d8ea', '#87ceeb'],
  ['#ffd6a5', '#ffb347'], ['#caffbf', '#98fb98'], ['#fdffb6', '#fff176'],
  ['#ffc6ff', '#ff9ec7'], ['#9bf6ff', '#a0e7e5'], ['#ffc8dd', '#ffafcc'],
  ['#bde0fe', '#a2d2ff'], ['#d0bfff', '#c8b6ff'], ['#ffd6e0', '#ffccd5'],
  ['#c1fba4', '#b5e48c'], ['#f8c8dc', '#f4acb7'], ['#98f5e1', '#84dcc6'],
  ['#ffcb77', '#feca57'], ['#a0c4ff', '#7fb3ff'], ['#bdb2ff', '#a594f9'],
  ['#ffc2d1', '#ff8fab'], ['#fdffb6', '#ffd6a5']
];

// ===== LocalStorage Helpers =====
function getLearnedWords() {
  return JSON.parse(localStorage.getItem('learnedWords') || '[]');
}

function saveLearnedWords(words) {
  localStorage.setItem('learnedWords', JSON.stringify(words));
}

function getHardWords() {
  return JSON.parse(localStorage.getItem('hardWords') || '[]');
}

function saveHardWords(words) {
  localStorage.setItem('hardWords', JSON.stringify(words));
}

function getTheme() {
  return localStorage.getItem('theme') || 'light';
}

function saveTheme(theme) {
  localStorage.setItem('theme', theme);
}

function getWordId(unitNum, wordIndex) {
  return `${unitNum}-${wordIndex}`;
}

// ===== Theme =====
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    themeIcon.textContent = '☀️';
    themeText.textContent = 'روشن';
  } else {
    themeIcon.textContent = '🌙';
    themeText.textContent = 'تاریک';
  }
}

themeBtn.addEventListener('click', () => {
  const currentTheme = getTheme();
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  saveTheme(newTheme);
  applyTheme(newTheme);
});

// ===== Progress =====
function updateProgress() {
  if (!currentUnit) return;
  const learned = getLearnedWords();
  const unitLearned = currentUnit.words.filter((_, idx) => 
    learned.includes(getWordId(currentUnit.num, idx))
  ).length;
  const total = currentUnit.words.length;
  const percent = Math.round((unitLearned / total) * 100);
  
  progressBar.style.width = percent + '%';
  progressText.textContent = `${percent}% (${toPersianNum(unitLearned)}/${toPersianNum(total)})`;
}

// ===== Toggle Learned/Hard =====
function toggleLearned(wordId) {
  const learned = getLearnedWords();
  const hard = getHardWords();
  
  if (learned.includes(wordId)) {
    const idx = learned.indexOf(wordId);
    learned.splice(idx, 1);
  } else {
    learned.push(wordId);
    const hardIdx = hard.indexOf(wordId);
    if (hardIdx > -1) hard.splice(hardIdx, 1);
  }
  
  saveLearnedWords(learned);
  saveHardWords(hard);
  updateCardButtons();
  updateProgress();
}

function toggleHard(wordId) {
  const hard = getHardWords();
  const learned = getLearnedWords();
  
  if (hard.includes(wordId)) {
    const idx = hard.indexOf(wordId);
    hard.splice(idx, 1);
  } else {
    hard.push(wordId);
    const learnedIdx = learned.indexOf(wordId);
    if (learnedIdx > -1) learned.splice(learnedIdx, 1);
  }
  
  saveHardWords(hard);
  saveLearnedWords(learned);
  updateCardButtons();
  updateProgress();
}

function updateCardButtons() {
  const learned = getLearnedWords();
  const hard = getHardWords();
  
  document.querySelectorAll('.card').forEach(card => {
    const wordId = card.dataset.wordId;
    const learnedBtn = card.querySelector('.learned-btn');
    const hardBtn = card.querySelector('.hard-btn');
    
    if (learned.includes(wordId)) {
      learnedBtn.classList.add('active');
      learnedBtn.innerHTML = '✅ یاد گرفتم';
    } else {
      learnedBtn.classList.remove('active');
      learnedBtn.innerHTML = '✅ یاد گرفتم';
    }
    
    if (hard.includes(wordId)) {
      hardBtn.classList.add('active');
      hardBtn.innerHTML = '⭐ سخته';
    } else {
      hardBtn.classList.remove('active');
      hardBtn.innerHTML = '⭐ سخته';
    }
  });
}

// ===== Helpers =====
function toPersianNum(n) {
  const p = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
  return n.toString().replace(/\d/g, d => p[d]);
}

function speak(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.85;
    u.pitch = 1.1;
    window.speechSynthesis.speak(u);
  }
}

// ===== Render Units =====
function renderUnits() {
  unitsGrid.innerHTML = '';
  units.forEach((u, idx) => {
    const [c1, c2] = unitColors[idx % unitColors.length];
    const card = document.createElement('div');
    card.className = 'unit-card';
    card.style.setProperty('--c1', c1);
    card.style.setProperty('--c2', c2);
    card.innerHTML = `
      <div class="unit-number">Unit ${u.num}</div>
      <div class="unit-title">${u.title}</div>
      <div class="unit-emoji">${u.emoji}</div>
    `;
    card.addEventListener('click', () => openUnit(u));
    unitsGrid.appendChild(card);
  });
}

function openUnit(unit, targetWordId = null) {
  currentUnit = unit;
  currentWords = unit.words.map((w, idx) => ({
    ...w,
    wordId: getWordId(unit.num, idx)
  }));
  
  // ✅ اگه کلمه خاصی مد نظر بود، صفحه درست رو محاسبه کن
  if (targetWordId) {
    const targetIndex = currentWords.findIndex(w => w.wordId === targetWordId);
    if (targetIndex !== -1) {
      currentPage = Math.floor(targetIndex / CARDS_PER_PAGE);
    } else {
      currentPage = 0;
    }
  } else {
    currentPage = 0;
  }
  
  unitsView.classList.add('hidden');
  cardsView.classList.remove('hidden');
  currentUnitTitle.textContent = `Unit ${unit.num}: ${unit.title} ${unit.emoji}`;
  currentUnitInfo.textContent = `${toPersianNum(unit.words.length)} کلمه در این یونیت`;
  headerSubtitle.textContent = `✨ در حال یادگیری ${unit.title} ✨`;
  renderPage();
  updateProgress();
  
  // ✅ اگه کلمه خاصی مد نظر بود، highlight کن
  if (targetWordId) {
    setTimeout(() => {
      const targetCard = document.querySelector(`.card[data-word-id="${targetWordId}"]`);
      if (targetCard) {
        // اسکرول به کارت
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // اضافه کردن افکت highlight
        targetCard.classList.add('card-highlight');
        // بعد از ۲ ثانیه افکت رو حذف کن
        setTimeout(() => {
          targetCard.classList.remove('card-highlight');
        }, 2000);
      }
    }, 300);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

backBtn.addEventListener('click', () => {
  cardsView.classList.add('hidden');
  unitsView.classList.remove('hidden');
  currentUnit = null;
  headerSubtitle.textContent = '✨ یه یونیت انتخاب کن تا شروع کنیم ✨';
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== Render Cards =====
function renderPage() {
  cardsGrid.innerHTML = '';
  const totalPages = Math.ceil(currentWords.length / CARDS_PER_PAGE);
  const start = currentPage * CARDS_PER_PAGE;
  const pageWords = currentWords.slice(start, start + CARDS_PER_PAGE);
  const learned = getLearnedWords();
  const hard = getHardWords();

  pageWords.forEach((w) => {
    // FIX: از wordId که قبلاً ذخیره شده استفاده می‌کنیم
    const wordId = w.wordId;
    const isLearned = learned.includes(wordId);
    const isHard = hard.includes(wordId);
    
    const wrapper = document.createElement('div');
    wrapper.className = 'card-wrapper';
    wrapper.innerHTML = `
      <div class="card" data-word-id="${wordId}">
        <div class="card-face card-front">
          <div class="english-word">${w.en}</div>
          <div class="pronunciation">${w.pron}</div>
          <button class="sound-btn" title="شنیدن تلفظ">🔊</button>
          <div class="flip-hint">💕 برای دیدن معنی کلیک کن</div>
        </div>
        <div class="card-face card-back">
          <div class="persian-meaning">${w.fa}</div>
          <div class="english-def">📖 ${w.def}</div>
          <div class="example">
            <span class="en">"${w.exEn}"</span>
            ${w.exFa}
          </div>
          <div class="card-actions">
            <button class="action-btn learned-btn ${isLearned ? 'active' : ''}">
              ✅ یاد گرفتم
            </button>
            <button class="action-btn hard-btn ${isHard ? 'active' : ''}">
              ⭐ سخته
            </button>
          </div>
        </div>
      </div>
    `;
    cardsGrid.appendChild(wrapper);

    const card = wrapper.querySelector('.card');
    const soundBtn = wrapper.querySelector('.sound-btn');
    const learnedBtn = wrapper.querySelector('.learned-btn');
    const hardBtn = wrapper.querySelector('.hard-btn');

    card.addEventListener('click', (e) => {
      if (e.target === soundBtn || soundBtn.contains(e.target) ||
          e.target === learnedBtn || learnedBtn.contains(e.target) ||
          e.target === hardBtn || hardBtn.contains(e.target)) return;
      card.classList.toggle('flipped');
    });

    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      speak(w.en);
    });

    learnedBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLearned(wordId);
    });

    hardBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleHard(wordId);
    });
  });

  pageInfo.textContent = `صفحه ${toPersianNum(currentPage + 1)} از ${toPersianNum(totalPages)}`;
  prevBtn.disabled = currentPage === 0;
  nextBtn.disabled = currentPage === totalPages - 1;
}

prevBtn.addEventListener('click', () => {
  if (currentPage > 0) { currentPage--; renderPage(); }
});

nextBtn.addEventListener('click', () => {
  const totalPages = Math.ceil(currentWords.length / CARDS_PER_PAGE);
  if (currentPage < totalPages - 1) { currentPage++; renderPage(); }
});

shuffleBtn.addEventListener('click', () => {
  // FIX: حالا currentWords شامل wordId هست، پس shuffle درست کار می‌کنه
  for (let i = currentWords.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [currentWords[i], currentWords[j]] = [currentWords[j], currentWords[i]];
  }
  currentPage = 0;
  renderPage();
});

// ===== SEARCH =====
searchBtn.addEventListener('click', () => {
  searchModal.classList.remove('hidden');
  searchInput.value = '';
  searchResults.innerHTML = '<div class="no-results">🔍 برای جستجو تایپ کنید...</div>';
  setTimeout(() => searchInput.focus(), 100);
});

closeSearch.addEventListener('click', () => {
  searchModal.classList.add('hidden');
});

searchInput.addEventListener('input', (e) => {
  const query = e.target.value.trim().toLowerCase();
  if (!query) {
    searchResults.innerHTML = '<div class="no-results">🔍 برای جستجو تایپ کنید...</div>';
    return;
  }
  
  const results = [];
  units.forEach(unit => {
    unit.words.forEach((word, idx) => {
      if (word.en.toLowerCase().includes(query) || 
          word.fa.includes(query) ||
          word.def.toLowerCase().includes(query)) {
        results.push({ ...word, unitNum: unit.num, unitTitle: unit.title, wordIndex: idx });
      }
    });
  });
  
  if (results.length === 0) {
    searchResults.innerHTML = '<div class="no-results">😢 کلمه‌ای پیدا نشد</div>';
    return;
  }
  
  searchResults.innerHTML = results.map(r => {
  const wordId = getWordId(r.unitNum, r.wordIndex);
  return `
    <div class="search-result-item" data-unit="${r.unitNum}" data-word-id="${wordId}">
      <span class="en">${r.en}</span>
      <span class="fa">${r.fa}</span>
      <div class="unit-info">Unit ${r.unitNum}: ${r.unitTitle}</div>
    </div>
  `;
}).join('');

searchResults.querySelectorAll('.search-result-item').forEach(item => {
  item.addEventListener('click', () => {
    const unitNum = parseInt(item.dataset.unit);
    const wordId = item.dataset.wordId;
    const unit = units.find(u => u.num === unitNum);
    searchModal.classList.add('hidden');
    openUnit(unit, wordId);  // ✅ حالا wordId هم پاس می‌دیم
  });
});
});


// ===== STATS =====
statsBtn.addEventListener('click', () => {
  const learned = getLearnedWords();
  const hard = getHardWords();
  const totalWords = units.reduce((sum, u) => sum + u.words.length, 0);
  const learnedCount = learned.length;
  const hardCount = hard.length;
  const percent = totalWords > 0 ? Math.round((learnedCount / totalWords) * 100) : 0;
  
  statsGrid.innerHTML = `
    <div class="stat-item">
      <span class="stat-number">${toPersianNum(totalWords)}</span>
      <div class="stat-label">کل کلمات 📚</div>
    </div>
    <div class="stat-item">
      <span class="stat-number">${toPersianNum(learnedCount)}</span>
      <div class="stat-label">یاد گرفته شده ✅</div>
    </div>
    <div class="stat-item">
      <span class="stat-number">${toPersianNum(hardCount)}</span>
      <div class="stat-label">کلمات سخت ⭐</div>
    </div>
    <div class="stat-item">
      <span class="stat-number">${toPersianNum(units.length)}</span>
      <div class="stat-label">تعداد یونیت‌ها 📖</div>
    </div>
  `;
  
  statsTotal.innerHTML = `🎯 پیشرفت کلی: ${toPersianNum(percent)}%`;
  statsModal.classList.remove('hidden');
});

closeStats.addEventListener('click', () => {
  statsModal.classList.add('hidden');
});

// ===== HARD LIST =====
hardListBtn.addEventListener('click', () => {
  const hard = getHardWords();
  
  if (hard.length === 0) {
    hardListContent.innerHTML = '<div class="empty-list">💭 هنوز کلمه‌ای به لیست سخت‌ها اضافه نکردی!<br><small>با کلیک روی ⭐ سخته می‌تونی کلمات سخت رو ذخیره کنی</small></div>';
  } else {
    const hardWordsList = [];
    hard.forEach(wordId => {
      const [unitNum, wordIndex] = wordId.split('-').map(Number);
      const unit = units.find(u => u.num === unitNum);
      if (unit && unit.words[wordIndex]) {
        hardWordsList.push({ 
            ...unit.words[wordIndex], 
            unitNum, 
            unitTitle: unit.title,
            wordId: wordId  // ✅ wordId رو هم اضافه می‌کنیم
        });
        }
    });
    
    hardListContent.innerHTML = hardWordsList.map(w => `
  <div class="hard-item" data-unit="${w.unitNum}" data-word-id="${w.wordId}">
    <span class="en">${w.en}</span>
    <span class="fa">${w.fa}</span>
    <div class="unit-info">Unit ${w.unitNum}: ${w.unitTitle}</div>
  </div>
`).join('');

hardListContent.querySelectorAll('.hard-item').forEach(item => {
  item.addEventListener('click', () => {
    const unitNum = parseInt(item.dataset.unit);
    const wordId = item.dataset.wordId;
    const unit = units.find(u => u.num === unitNum);
    hardListModal.classList.add('hidden');
    openUnit(unit, wordId);  // ✅ حالا wordId هم پاس می‌دیم
  });
});
}
  
  hardListModal.classList.remove('hidden');
});

closeHardList.addEventListener('click', () => {
  hardListModal.classList.add('hidden');
});

// ===== Close modals with ESC =====
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    searchModal.classList.add('hidden');
    statsModal.classList.add('hidden');
    hardListModal.classList.add('hidden');
  }
});

// ===== Close modal on background click =====
[searchModal, statsModal, hardListModal].forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
    }
  });
});

// ===== Initialize =====
applyTheme(getTheme());
renderUnits();

// ===== DEBUG: نمایش تعداد یونیت‌ها در console =====
console.log(`🌸 تعداد یونیت‌های لود شده: ${units.length}`);
if (units.length > 0) {
  console.log(`🌸 اولین یونیت: ${units[0].title}`);
  console.log(`🌸 آخرین یونیت: ${units[units.length - 1].title}`);
}