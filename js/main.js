import "../css/style.css";
import { BubbleGame } from "./game.js";

const $ = (selector) => document.querySelector(selector);
const overlay = $("#overlay");
const title = $("#overlayTitle");
const msg = $("#overlayText");
const btn = $("#startBtn");

let game;
let action = () => startGame(1);

function hide() {
  overlay.classList.add("hidden");
}

function show(heading, message, buttonText, callback) {
  title.textContent = heading;
  msg.textContent = message;
  btn.textContent = buttonText;
  action = callback;
  overlay.classList.remove("hidden");
}

function startGame(level) {
  // Hide the blocking start/result overlay before enabling gameplay.
  hide();
  game.start(level);
}

game = new BubbleGame($("#game"), $("#nextBubble"), {
  onHud(data) {
    $("#score").textContent = data.score.toLocaleString();
    $("#best").textContent = data.best.toLocaleString();
    $("#level").textContent = data.level;
    $("#shots").textContent = data.shots;
  },

  onFinish(data) {
    show(
      data.won ? "LEVEL CLEARED!" : "GAME OVER",
      data.message + " Score: " + data.score.toLocaleString(),
      data.won ? "NEXT LEVEL" : "TRY AGAIN",
      () => startGame(data.won ? data.next : 1)
    );
  },

  onPause() {
    show("GAME PAUSED", "Your progress is safe.", "RESUME", () => {
      hide();
      game.resume();
    });
  },

  onPower(armed, charges) {
    $("#bombBtn").innerHTML = armed
      ? "✹ <span>AIM BOMB</span>"
      : "✹ <span>BOMB " + charges + "</span>";
    $("#bombBtn").style.opacity = charges ? "1" : ".45";
  }
});

btn.addEventListener("click", () => action());
$("#pauseBtn").addEventListener("click", () => game.pause());
$("#swapBtn").addEventListener("click", () => game.swap());
$("#bombBtn").addEventListener("click", () => game.activateBomb());

$("#soundBtn").addEventListener("click", (event) => {
  const enabled = event.currentTarget.dataset.on !== "true";
  event.currentTarget.dataset.on = String(enabled);
  event.currentTarget.textContent = enabled ? "♫" : "♪";
  game.setSound(enabled);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && game.running && !game.paused) game.pause();
});

game.resize();
