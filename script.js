const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startMenu = document.getElementById("startMenu");
const startBtn = document.getElementById("startBtn");

let started = false;

let player = {
  x: 100,
  y: 300,
  w: 30,
  h: 30,
  dy: 0,
  gravity: 0.55,
  jumpPower: -11.5,
  grounded: false
};

let obstacles = [];
let speed = 4;
let score = 0;
let frame = 0;
let gameOver = false;
let highScore = localStorage.getItem("neonRunnerHighScore") || 0;

const menuButton = {
  x: 320,
  y: 270,
  w: 160,
  h: 40,
  text: "MENU"
};

// === 📱 Responsive canvas ===
function resizeCanvas() {
  const scale = Math.min(window.innerWidth / 800, window.innerHeight / 400);
  canvas.width = 800 * scale;
  canvas.height = 400 * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function drawPlayer() {
  ctx.fillStyle = "cyan";
  ctx.shadowColor = "cyan";
  ctx.shadowBlur = 15;
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.shadowBlur = 0;
}

function drawObstacles() {
  ctx.fillStyle = "magenta";
  obstacles.forEach(obs => {
    ctx.shadowColor = "magenta";
    ctx.shadowBlur = 10;
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
  });
  ctx.shadowBlur = 0;
}

function spawnObstacle() {
  const height = Math.random() * 50 + 30;
  obstacles.push({
    x: 800,
    y: 400 - height - 20,
    w: 20,
    h: height
  });
}

function update() {
  if (gameOver || !started) return;

  frame++;
  if (frame % 90 === 0) spawnObstacle();

  // Gradually increase speed
  if (frame % 300 === 0 && speed < 10) {
    speed += 0.3;
  }

  player.dy += player.gravity;
  player.y += player.dy;

  // ground
  if (player.y + player.h >= 400 - 20) {
    player.y = 400 - 20 - player.h;
    player.dy = 0;
    player.grounded = true;
  } else {
    player.grounded = false;
  }

  // move obstacles
  obstacles.forEach(obs => (obs.x -= speed));

  // collision detection
  obstacles.forEach(obs => {
    if (
      player.x < obs.x + obs.w &&
      player.x + player.w > obs.x &&
      player.y < obs.y + obs.h &&
      player.y + player.h > obs.y
    ) {
      gameOver = true;
      if (score > highScore) {
        highScore = score;
        localStorage.setItem("neonRunnerHighScore", highScore);
      }
    }
  });

  // score
  obstacles.forEach(obs => {
    if (!obs.passed && obs.x + obs.w < player.x) {
      score++;
      obs.passed = true;
    }
  });

  obstacles = obstacles.filter(obs => obs.x + obs.w > 0);
}

function drawGround() {
  ctx.fillStyle = "#0ff3";
  ctx.fillRect(0, 400 - 20, 800, 20);
}

function drawScore() {
  ctx.fillStyle = "white";
  ctx.font = "24px Orbitron, sans-serif";
  ctx.fillText("Score: " + score, 10, 30);
  ctx.fillText("Best: " + highScore, 10, 60);
  ctx.fillText("Speed: " + speed.toFixed(1), 680, 30);
}

function drawGameOver() {
  ctx.fillStyle = "white";
  ctx.font = "30px Orbitron, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", 400, 150);

  ctx.font = "22px Orbitron, sans-serif";
  ctx.fillText("Score: " + score, 400, 190);
  ctx.fillText("Best: " + highScore, 400, 220);

  // Draw Menu button
  ctx.shadowColor = "cyan";
  ctx.shadowBlur = 15;
  ctx.fillStyle = "cyan";
  ctx.fillRect(menuButton.x, menuButton.y, menuButton.w, menuButton.h);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "black";
  ctx.font = "20px Orbitron, sans-serif";
  ctx.fillText(menuButton.text, 400, menuButton.y + 27);
  ctx.textAlign = "left";
}

function draw() {
  if (!started) return;
  ctx.clearRect(0, 0, 800, 400);
  drawGround();
  drawPlayer();
  drawObstacles();
  drawScore();
  if (gameOver) drawGameOver();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

function jump() {
  if (!started || gameOver) return;
  if (player.grounded) {
    player.dy = player.jumpPower;
    player.grounded = false;
  }
}

function restartGame() {
  player.y = 300;
  player.dy = 0;
  obstacles = [];
  score = 0;
  frame = 0;
  speed = 4;
  gameOver = false;
}

function backToMenu() {
  // Fade out canvas
  canvas.classList.remove("visible");
  startMenu.classList.remove("fadeOut");
  startMenu.classList.add("fadeIn");

  setTimeout(() => {
    started = false;
    startMenu.classList.remove("hidden");
    canvas.classList.add("hidden");
    restartGame();
  }, 600);
}

startBtn.addEventListener("click", () => {
  // Fade out menu, fade in game
  startMenu.classList.add("fadeOut");
  setTimeout(() => {
    startMenu.classList.add("hidden");
    canvas.classList.remove("hidden");
    canvas.classList.add("visible");
    started = true;
    resizeCanvas();
  }, 600);
});

// 🖱️ + 📱 Controls
document.addEventListener("keydown", e => {
  if (e.code === "Space") jump();
});
document.addEventListener("mousedown", e => {
  if (gameOver) handleClick(e);
  else jump();
});
canvas.addEventListener("touchstart", e => {
  if (gameOver) handleClick(e.touches[0]);
  else jump();
});

function handleClick(input) {
  const rect = canvas.getBoundingClientRect();
  const x = (input.clientX - rect.left) * (800 / canvas.width);
  const y = (input.clientY - rect.top) * (400 / canvas.height);

  if (
    x > menuButton.x &&
    x < menuButton.x + menuButton.w &&
    y > menuButton.y &&
    y < menuButton.y + menuButton.h
  ) {
    backToMenu();
  }
}

loop();
