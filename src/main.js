import './style.css';
import './sketch.js';
import { updateSketch } from './sketch.js';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';


// ---- DOM ELEMENTS ----
const settingsBtn = document.querySelector('#settingsBtn');
const settingsPanel = document.querySelector('#settingsPanel');
const closeSettingsBtn = document.querySelector('#closeSettingsBtn');
const saveSettingsBtn = document.querySelector('#saveSettingsBtn');

const minutesInput = document.querySelector('#minutesInput');
const minutesVal = document.querySelector('#minutesVal');
const nightModeInput = document.querySelector('#nightModeInput');

const timerText = document.querySelector('#timerText');
const timerLabel = document.querySelector('#timerLabel');
const startBtn = document.querySelector('#startBtn');
const resetBtn = document.querySelector('#resetBtn');
const ringFill = document.querySelector('#ringFill');

const sessionsToday = document.querySelector('#sessionsToday');
const totalMinutes = document.querySelector('#totalMinutes');
const currentStreak = document.querySelector('#currentStreak');

const quoteBtn = document.querySelector('#quoteBtn');
const quoteText = document.querySelector('#quoteText');
const quoteAuthor = document.querySelector('#quoteAuthor');
const quoteLoading = document.querySelector('#quoteLoading');
const quoteContent = document.querySelector('#quoteContent');
const apiStatus = document.querySelector('#apiStatus');
const topicPills = document.querySelector('#topicPills');


// ---- STATE ----
let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let intervalId = null;
let isRunning = false;
let selectedTopic = 'motivation';

let settings = {
  minutes: 25,
  visualSize: 80,
  nightMode: true,
};

let stats = {
  sessionsToday: 0,
  totalMinutes: 0,
  currentStreak: 1,
  lastSessionDate: null,
};

// Ring circumference: 2π × 148 ≈ 930
const RING_CIRCUMFERENCE = 930;


// ---- FALLBACK QUOTES ----
const fallbackQuotes = [
  { q: 'Cada moment de concentració és una llavor plantada al teu jardí interior.', a: 'Focus Garden' },
  { q: 'La paciència és el jardiner de totes les virtuts.', a: 'Francis Bacon' },
  { q: 'Concentrar-se és retornar, una vegada i una altra, al que vertaderament importa.', a: 'Focus Garden' },
  { q: 'Un pas petit però constant supera sempre l\'espera del moment perfecte.', a: 'Focus Garden' },
  { q: 'El silenci és el jardí de la reflexió.', a: 'Proverbi persa' },
];


// ---- HAPTICS ----
async function vibrate(style = ImpactStyle.Light) {
  try { await Haptics.impact({ style }); } catch (_) {}
}


// ---- TOAST ----
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="toast-icon">✦</span> ${message}`;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}


// ---- SETTINGS ----
async function loadSettings() {
  try {
    const savedSettings = await Preferences.get({ key: 'focusGardenSettings' });
    const savedStats = await Preferences.get({ key: 'focusGardenStats' });

    if (savedSettings.value) {
      settings = { ...settings, ...JSON.parse(savedSettings.value) };
    }
    if (savedStats.value) {
      stats = { ...stats, ...JSON.parse(savedStats.value) };
    }
  } catch (_) {}

  minutesInput.value = settings.minutes;
  nightModeInput.checked = settings.nightMode;

  updateSliderLabels();
  applySettings();
  updateStatsDisplay();
}

async function saveSettings() {
  settings.minutes = Number(minutesInput.value);
  settings.nightMode = nightModeInput.checked;

  try {
    await Preferences.set({
      key: 'focusGardenSettings',
      value: JSON.stringify(settings),
    });
  } catch (_) {}

  applySettings();
  settingsPanel.classList.add('hidden');
  await vibrate(ImpactStyle.Medium);
  showToast('Configuració desada');
}

function applySettings() {
  document.body.classList.toggle('light-mode', !settings.nightMode);

  if (!isRunning) {
    totalSeconds = settings.minutes * 60;
    remainingSeconds = totalSeconds;
    updateTimerText();
    updateRing(0);
    updateCanvas();
  }
}

function updateSliderLabels() {
  minutesVal.textContent = `${minutesInput.value} min`;

}


// ---- TIMER ----
function updateTimerText() {
  const m = Math.floor(remainingSeconds / 60);
  const s = remainingSeconds % 60;
  timerText.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateRing(progressVal) {
  const offset = RING_CIRCUMFERENCE * (1 - progressVal);
  ringFill.style.strokeDashoffset = offset;
}

function updateCanvas() {
  const progress = 1 - remainingSeconds / totalSeconds;
  updateSketch(progress, settings.visualSize, settings.nightMode);
}

function updateTimerLabel() {
  const progress = 1 - remainingSeconds / totalSeconds;
  if (progress === 0) {
    timerLabel.textContent = 'Preparat per florir';
  } else if (progress < 0.25) {
    timerLabel.textContent = 'Germinant...';
  } else if (progress < 0.5) {
    timerLabel.textContent = 'Creixent amb calma';
  } else if (progress < 0.75) {
    timerLabel.textContent = 'Florint amb força';
  } else if (progress < 1) {
    timerLabel.textContent = 'Gairebé en plena flor';
  } else {
    timerLabel.textContent = 'Sessió completada ✦';
  }
}

async function startTimer() {
  if (isRunning) {
    // Pause
    clearInterval(intervalId);
    isRunning = false;
    startBtn.textContent = 'Reprendre sessió';
    startBtn.classList.remove('running');
    await vibrate(ImpactStyle.Light);
    return;
  }

  if (remainingSeconds <= 0) return;

  isRunning = true;
  startBtn.textContent = 'Pausar sessió';
  startBtn.classList.add('running');
  await vibrate(ImpactStyle.Light);

  intervalId = setInterval(async () => {
    remainingSeconds--;
    updateTimerText();
    updateRing(1 - remainingSeconds / totalSeconds);
    updateCanvas();
    updateTimerLabel();

    if (remainingSeconds <= 0) {
      clearInterval(intervalId);
      isRunning = false;
      startBtn.textContent = 'Comença la sessió';
      startBtn.classList.remove('running');

      // Update stats
      stats.sessionsToday++;
      stats.totalMinutes += settings.minutes;
      stats.lastSessionDate = new Date().toDateString();
      updateStatsDisplay();
      saveStats();

      try { await Haptics.vibrate(); } catch (_) {}
      showToast('✦ Sessió completada! El teu jardí ha florit');

      const canvasWrapper = document.querySelector('.canvas-wrapper');
      canvasWrapper.classList.add('session-complete');
      setTimeout(() => canvasWrapper.classList.remove('session-complete'), 4000);
    }
  }, 1000);
}

async function resetTimer() {
  clearInterval(intervalId);
  isRunning = false;
  remainingSeconds = totalSeconds;
  startBtn.textContent = 'Comença la sessió';
  startBtn.classList.remove('running');

  updateTimerText();
  updateRing(0);
  updateCanvas();
  timerLabel.textContent = 'Preparat per florir';

  await vibrate(ImpactStyle.Medium);
}


// ---- STATS ----
function updateStatsDisplay() {
  sessionsToday.textContent = stats.sessionsToday;
  totalMinutes.textContent = stats.totalMinutes;
  currentStreak.textContent = stats.currentStreak;
}

async function saveStats() {
  try {
    await Preferences.set({
      key: 'focusGardenStats',
      value: JSON.stringify(stats),
    });
  } catch (_) {}
}


// ---- QUOTES — ZenQuotes API ----

const TOPIC_KEYWORDS = {
  motivation: ['motivation', 'action', 'work', 'effort'],
  success: ['success', 'achievement', 'goal', 'victory'],
  mindfulness: ['peace', 'calm', 'present', 'mindful', 'stillness'],
  wisdom: ['wisdom', 'knowledge', 'truth', 'life', 'learning'],
};

async function loadQuote() {
  quoteBtn.disabled = true;
  quoteContent.style.opacity = '0';
  quoteLoading.classList.remove('hidden');
  apiStatus.textContent = 'Connectant...';

  try {
    const response = await fetch('https://zenquotes.io/api/random', {
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const quote = Array.isArray(data) ? data[0] : data;

    if (!quote || !quote.q) throw new Error('Invalid response');

    quoteText.textContent = `"${quote.q}"`;
    quoteAuthor.textContent = quote.a && quote.a !== 'Unknown' ? `— ${quote.a}` : '';
    apiStatus.textContent = 'ZenQuotes API';

    await vibrate(ImpactStyle.Light);
  } catch (err) {
    const keywords = TOPIC_KEYWORDS[selectedTopic] || [];
    const relevant = fallbackQuotes.filter(q =>
      keywords.some(k => q.q.toLowerCase().includes(k)) || q.a === 'Focus Garden'
    );
    const pool = relevant.length > 0 ? relevant : fallbackQuotes;
    const quote = pool[Math.floor(Math.random() * pool.length)];

    quoteText.textContent = `"${quote.q}"`;
    quoteAuthor.textContent = `— ${quote.a}`;
    apiStatus.textContent = 'Mode sense connexió';
  } finally {
    quoteLoading.classList.add('hidden');
    quoteContent.style.opacity = '1';
    quoteContent.style.transition = 'opacity 0.4s ease';
    quoteBtn.disabled = false;
  }
}


// ---- EVENT LISTENERS ----
settingsBtn.addEventListener('click', () => {
  settingsPanel.classList.remove('hidden');
});

closeSettingsBtn.addEventListener('click', () => {
  settingsPanel.classList.add('hidden');
});

settingsPanel.addEventListener('click', (e) => {
  if (e.target === settingsPanel) settingsPanel.classList.add('hidden');
});

saveSettingsBtn.addEventListener('click', saveSettings);
startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);
quoteBtn.addEventListener('click', loadQuote);

minutesInput.addEventListener('input', () => {
  minutesVal.textContent = `${minutesInput.value} min`;
});


topicPills.addEventListener('click', (e) => {
  const pill = e.target.closest('.pill');
  if (!pill) return;
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  pill.classList.add('active');
  selectedTopic = pill.dataset.topic;
});


loadSettings();