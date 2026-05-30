const display = document.getElementById('display');
const numberButtons = document.querySelectorAll('.key--number');
const operationButtons = document.querySelectorAll('.key--operation');
const decimalButton = document.querySelector('.key--decimal');
const clearButton = document.getElementById('clear');
const deleteButton = document.getElementById('delete');
const equalsButton = document.getElementById('equals');
const historyList = document.getElementById('history-list');
const historyClearButton = document.getElementById('history-clear');
const themeToggleButton = document.getElementById('theme-toggle');
const soundToggleButton = document.getElementById('sound-toggle');

let currentExpression = '';
const historyItems = [];
const themeKey = 'calculatorTheme';
const soundKey = 'calculatorSound';
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
let soundEnabled = true;

function updateDisplay() {
  display.textContent = currentExpression || '0';
}

function appendNumber(number) {
  if (currentExpression === '0') {
    currentExpression = number;
  } else {
    currentExpression += number;
  }
}

function appendOperator(operator) {
  if (currentExpression === '' && operator === '-') {
    currentExpression = '-';
    return;
  }

  const lastChar = currentExpression.slice(-1);
  const operators = '+-*/';

  if (operators.includes(lastChar)) {
    currentExpression = currentExpression.slice(0, -1) + operator;
  } else if (currentExpression !== '') {
    currentExpression += operator;
  }
}

function appendDecimal() {
  const segments = currentExpression.split(/[-+*/]/);
  const lastSegment = segments[segments.length - 1];

  if (!lastSegment.includes('.')) {
    if (lastSegment === '') {
      currentExpression += '0.';
    } else {
      currentExpression += '.';
    }
  }
}

function clearCalculator() {
  currentExpression = '';
}

function deleteLastCharacter() {
  currentExpression = currentExpression.slice(0, -1);
}

function renderHistory() {
  if (historyItems.length === 0) {
    historyList.innerHTML = '<li class="history__empty">No recent calculations yet.</li>';
    return;
  }

  historyList.innerHTML = historyItems
    .map(
      (item) => `
      <li class="history__item">
        <p class="history__expression">${item.expression}</p>
        <p class="history__result">= ${item.result}</p>
      </li>`
    )
    .join('');
}

function addHistory(expression, result) {
  historyItems.unshift({ expression, result });
  if (historyItems.length > 10) {
    historyItems.pop();
  }
  renderHistory();
}

function clearHistory() {
  historyItems.length = 0;
  renderHistory();
}

function getSavedTheme() {
  return localStorage.getItem(themeKey) || 'dark';
}

function getSavedSoundSetting() {
  return localStorage.getItem(soundKey) || 'on';
}

function applySoundSetting(setting) {
  soundEnabled = setting === 'on';
  soundToggleButton.textContent = soundEnabled ? 'Sound On' : 'Sound Off';
  localStorage.setItem(soundKey, setting);
}

function resumeAudioContext() {
  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {});
  }
}

function playClickSound() {
  if (!soundEnabled) {
    return;
  }

  resumeAudioContext();

  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.type = 'triangle';
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.12);

  osc.connect(gain);
  gain.connect(audioContext.destination);

  osc.start();
  osc.stop(audioContext.currentTime + 0.12);
}

function applyTheme(theme) {
  document.documentElement.classList.toggle('light-mode', theme === 'light');
  themeToggleButton.textContent = theme === 'light' ? 'Dark' : 'Light';
  localStorage.setItem(themeKey, theme);
}

function toggleTheme() {
  const nextTheme = document.documentElement.classList.contains('light-mode') ? 'dark' : 'light';
  applyTheme(nextTheme);
}

function calculateResult() {
  if (currentExpression === '') {
    return;
  }

  let expression = currentExpression;
  const lastChar = expression.slice(-1);
  const operators = '+-*/';

  if (operators.includes(lastChar)) {
    expression = expression.slice(0, -1);
  }

  try {
    const result = eval(expression);

    if (Number.isFinite(result)) {
      addHistory(expression, String(result));
      currentExpression = String(result);
    } else {
      currentExpression = '';
    }
  } catch (error) {
    currentExpression = '';
  }
}

numberButtons.forEach((button) => {
  button.addEventListener('click', () => {
    appendNumber(button.textContent);
    updateDisplay();
    playClickSound();
  });
});

operationButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    const operatorMap = {
      add: '+',
      subtract: '-',
      multiply: '*',
      divide: '/',
    };

    appendOperator(operatorMap[action]);
    updateDisplay();
    playClickSound();
  });
});

decimalButton.addEventListener('click', () => {
  appendDecimal();
  updateDisplay();
  playClickSound();
});

clearButton.addEventListener('click', () => {
  clearCalculator();
  updateDisplay();
  playClickSound();
});

deleteButton.addEventListener('click', () => {
  deleteLastCharacter();
  updateDisplay();
  playClickSound();
});

equalsButton.addEventListener('click', () => {
  calculateResult();
  updateDisplay();
  playClickSound();
});

historyClearButton.addEventListener('click', () => {
  clearHistory();
  playClickSound();
});

themeToggleButton.addEventListener('click', () => {
  toggleTheme();
  playClickSound();
});

soundToggleButton.addEventListener('click', () => {
  const nextSetting = soundEnabled ? 'off' : 'on';
  applySoundSetting(nextSetting);
  playClickSound();
});

document.addEventListener('keydown', (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    appendNumber(key);
    updateDisplay();
    playClickSound();
    return;
  }

  if (['+', '-', '*', '/'].includes(key)) {
    appendOperator(key);
    updateDisplay();
    playClickSound();
    return;
  }

  if (key === '.') {
    appendDecimal();
    updateDisplay();
    playClickSound();
    return;
  }

  if (key === 'Enter' || key === '=') {
    event.preventDefault();
    calculateResult();
    updateDisplay();
    playClickSound();
    return;
  }

  if (key === 'Backspace') {
    deleteLastCharacter();
    updateDisplay();
    playClickSound();
    return;
  }

  if (key === 'Escape') {
    clearCalculator();
    updateDisplay();
    playClickSound();
    return;
  }
});

renderHistory();
applyTheme(getSavedTheme());
applySoundSetting(getSavedSoundSetting());
updateDisplay();
