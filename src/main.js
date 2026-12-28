import './style.css';
import { BubbleShooter } from './game.js';

const gameCanvas = document.querySelector('#game');
const nextCanvas = document.querySelector('#nextBubble');
const scoreEl = document.querySelector('#score');
const levelEl = document.querySelector('#level');
const bestEl = document.querySelector('#best');
const overlay = document.querySelector('#overlay');
const overlayTitle = document.querySelector('#overlayTitle');
const overlayText = document.querySelector('#overlayText');
const startBtn = document.querySelector('#startBtn');
const pauseBtn = document.querySelector('#pauseBtn');
const soundBtn = document.querySelector('#soundBtn');

let game;
let soundOn = true;

function showOverlay(title, message, buttonText = 'PLAY NOW') {
  overlayTitle.textContent = title;
  overlayText.textContent = message;
  startBtn.innerHTML = buttonText + ' <span>➜</span>';
  overlay.classList.remove('hidden');
}
function hideOverlay() { overlay.classList.add('hidden'); }

game = new BubbleShooter(gameCanvas, nextCanvas, {
  onUpdate(data) {
    scoreEl.textContent = data.score.toLocaleString();
    levelEl.textContent = data.level;
    bestEl.textContent = data.best.toLocaleString();
  },
  onGameOver(data) {
    showOverlay('Game over!', `You scored ${data.score.toLocaleString()} points. Try again and beat your best!`, 'TRY AGAIN');
    startBtn.onclick = () => { startBtn.onclick = null; hideOverlay(); game.start(); };
  },
  onLevelComplete(data) {
    showOverlay('Level cleared!', `Amazing! You scored ${data.score.toLocaleString()} points. Ready for the next level?`, 'NEXT LEVEL');
    startBtn.onclick = () => { startBtn.onclick = null; hideOverlay(); game.nextLevel(); };
  }
});

startBtn.addEventListener('click', () => {
  startBtn.onclick = null;
  hideOverlay();
  game.start();
});
pauseBtn.addEventListener('click', () => {
  if (!game.isRunning()) return;
  game.pause();
  showOverlay('Game paused', 'Take a break. Your progress in this round is safe.', 'RESUME');
  startBtn.onclick = () => { startBtn.onclick = null; hideOverlay(); game.resume(); };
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
    showOverlay('Game paused', 'The game paused while you left the app.', 'RESUME');
    startBtn.onclick = () => { startBtn.onclick = null; hideOverlay(); game.resume(); };
  }
});
game.resize();
window.addEventListener('resize', () => game.resize());
