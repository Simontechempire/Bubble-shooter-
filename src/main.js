import './style.css';
import { BubbleShooter } from './game.js';

const $ = selector => document.querySelector(selector);
const gameCanvas = $('#game');
const nextCanvas = $('#nextBubble');
const scoreEl = $('#score');
const levelEl = $('#level');
const bestEl = $('#best');
const overlay = $('#overlay');
const overlayTitle = $('#overlayTitle');
const overlayText = $('#overlayText');
const startBtn = $('#startBtn');
const pauseBtn = $('#pauseBtn');
const soundBtn = $('#soundBtn');

let game;
let soundOn = true;
let primaryAction = () => {
  hideOverlay();
  game.start();
};

function showOverlay(title, message, buttonText, action) {
  overlayTitle.textContent = title;
  overlayText.textContent = message;
  startBtn.innerHTML = buttonText + ' <span>➜</span>';
  primaryAction = action;
  overlay.classList.remove('hidden');
}
function hideOverlay() {
  overlay.classList.add('hidden');
}

game = new BubbleShooter(gameCanvas, nextCanvas, {
  onUpdate(data) {
    scoreEl.textContent = data.score.toLocaleString();
    levelEl.textContent = data.level;
    bestEl.textContent = data.best.toLocaleString();
  },
  onGameOver(data) {
    showOverlay(
      'Game over!',
      `You scored ${data.score.toLocaleString()} points. Try again and beat your best!`,
      'TRY AGAIN',
      () => { hideOverlay(); game.start(); }
    );
  },
  onLevelComplete(data) {
    showOverlay(
      'Level cleared!',
      `Amazing! You scored ${data.score.toLocaleString()} points. Ready for the next level?`,
      'NEXT LEVEL',
      () => { hideOverlay(); game.nextLevel(); }
    );
  }
});

startBtn.addEventListener('click', () => primaryAction());

pauseBtn.addEventListener('click', () => {
  if (!game.isRunning()) return;
  game.pause();
  showOverlay(
    'Game paused',
    'Take a break. Your current round is safe.',
    'RESUME',
    () => { hideOverlay(); game.resume(); }
  );
});

soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  game.setSound(soundOn);
  soundBtn.textContent = soundOn ? '♫' : '♪';
  soundBtn.style.opacity = soundOn ? '1' : '.5';
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.isRunning()) {
    game.pause();
    showOverlay(
      'Game paused',
      'The game paused while you left the app.',
      'RESUME',
      () => { hideOverlay(); game.resume(); }
    );
  }
});

game.resize();
window.addEventListener('resize', () => game.resize());
