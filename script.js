const modal = document.getElementById("gameModal");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const status = document.getElementById("gameStatus");
const startButton = document.getElementById("startGame");
const modalTitle = document.getElementById("modalTitle");

let animationId;
let gameActive = false;
let frame = 0;
let score = 0;
let keys = {};
let player = { x: 300, y: 300, w: 38, h: 24 };
let obstacles = [];
let currentGame = "neon";

function openGame(name, title) {
  currentGame = name;
  modalTitle.textContent = title;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  resetGame();
}

function resetGame() {
  cancelAnimationFrame(animationId);
  gameActive = false;
  frame = 0;
  score = 0;
  player = { x: 300, y: 300, w: 38, h: 24 };
  obstacles = [];
  drawBackground();
  status.textContent = "Press Start to play";
  startButton.textContent = "Start Game";
}

function drawBackground() {
  ctx.fillStyle = "#090916";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(139,92,246,.18)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
  ctx.fillStyle = "#35d8ff";
  ctx.font = "700 14px Inter";
  ctx.fillText("SCORE " + String(score).padStart(5, "0"), 20, 30);
  drawPlayer();
}

function drawPlayer() {
  ctx.save();
  ctx.shadowBlur = 18;
  ctx.shadowColor = currentGame === "blocks" ? "#ff4ecd" : "#35d8ff";
  ctx.fillStyle = currentGame === "blocks" ? "#ff4ecd" : "#35d8ff";
  ctx.beginPath();
  ctx.moveTo(player.x + player.w / 2, player.y);
  ctx.lineTo(player.x + player.w, player.y + player.h);
  ctx.lineTo(player.x, player.y + player.h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function spawnObstacle() {
  obstacles.push({
    x: Math.random() * (canvas.width - 50),
    y: -30,
    w: 24 + Math.random() * 36,
    h: 24 + Math.random() * 36,
    speed: 3 + Math.random() * 3
  });
}

function loop() {
  if (!gameActive) return;
  frame++;
  if (keys.ArrowLeft) player.x -= 6;
  if (keys.ArrowRight) player.x += 6;
  if (keys.ArrowUp) player.y -= 6;
  if (keys.ArrowDown) player.y += 6;
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.h, player.y));

  if (frame % 45 === 0) spawnObstacle();
  score++;
  drawBackground();

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obstacle = obstacles[i];
    obstacle.y += obstacle.speed;
    ctx.shadowBlur = 14;
    ctx.shadowColor = "#ff4ecd";
    ctx.fillStyle = "#8b5cf6";
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
    ctx.strokeStyle = "#ff7bdc";
    ctx.strokeRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);

    if (player.x < obstacle.x + obstacle.w &&
        player.x + player.w > obstacle.x &&
        player.y < obstacle.y + obstacle.h &&
        player.y + player.h > obstacle.y) {
      gameOver();
      return;
    }
    if (obstacle.y > canvas.height) obstacles.splice(i, 1);
  }
  animationId = requestAnimationFrame(loop);
}

function gameOver() {
  gameActive = false;
  status.textContent = "Game Over · Score: " + score;
  startButton.textContent = "Try Again";
  cancelAnimationFrame(animationId);
}

startButton.addEventListener("click", () => {
  cancelAnimationFrame(animationId);
  gameActive = true;
  frame = 0;
  score = 0;
  obstacles = [];
  player = { x: 300, y: 300, w: 38, h: 24 };
  status.textContent = "Move with arrow keys";
  startButton.textContent = "Restart";
  loop();
});

document.getElementById("closeModal").addEventListener("click", () => {
  cancelAnimationFrame(animationId);
  gameActive = false;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
});

document.querySelectorAll(".play-icon").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".game-card");
    openGame(card.dataset.game, card.querySelector("h3").textContent);
  });
});
document.getElementById("playNow").addEventListener("click", () => openGame("neon", "Neon Rush"));

document.querySelectorAll(".filter").forEach((filter) => {
  filter.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
    filter.classList.add("active");
    document.querySelectorAll(".game-card").forEach((card) => {
      card.classList.toggle("hidden", filter.dataset.category !== "All" && card.dataset.category !== filter.dataset.category);
    });
  });
});

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
    event.preventDefault();
    keys[event.key] = true;
  }
});
window.addEventListener("keyup", (event) => { keys[event.key] = false; });

resetGame();
