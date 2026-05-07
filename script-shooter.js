// ==============================
// SKY SHOOTER GAME - FAHMI
// ==============================

// Ambil elemen HTML
const gameStage = document.getElementById("gameStage");
const playerPlane = document.getElementById("playerPlane");

const scoreText = document.getElementById("scoreText");
const livesText = document.getElementById("livesText");
const levelText = document.getElementById("levelText");
const statusText = document.getElementById("statusText");

const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");
const resetButton = document.getElementById("resetButton");

const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");
const shootButton = document.getElementById("shootButton");

const shooterWrapper = document.querySelector(".shooter-wrapper");

const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");

const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");

// Data game
let score = 0;
let lives = 3;
let level = 1;

let playerX = 0;
let playerSpeed = 6;

let bullets = [];
let enemies = [];

let keys = {
  left: false,
  right: false
};

let gameRunning = false;
let gamePaused = false;
let gameOver = false;

let lastTime = 0;
let enemyTimer = 0;
let enemySpawnInterval = 1100;
let shootCooldown = 0;
let animationId = null;

// ==============================
// BASIC SETUP
// ==============================

function getStageSize() {
  return {
    width: gameStage.clientWidth,
    height: gameStage.clientHeight
  };
}

function setInitialPlayerPosition() {
  const stage = getStageSize();
  playerX = stage.width / 2;
  updatePlayerPosition();
}

function updatePlayerPosition() {
  const stage = getStageSize();
  const playerWidth = playerPlane.offsetWidth;

  if (playerX < playerWidth / 2) {
    playerX = playerWidth / 2;
  }

  if (playerX > stage.width - playerWidth / 2) {
    playerX = stage.width - playerWidth / 2;
  }

  playerPlane.style.left = `${playerX}px`;
}

function updateInfo() {
  scoreText.textContent = score;
  livesText.textContent = lives;
  levelText.textContent = level;
}

function showOverlay(title, text) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  gameOverlay.classList.remove("hide");
}

function hideOverlay() {
  gameOverlay.classList.add("hide");
}

// ==============================
// CREATE OBJECTS
// ==============================

function createBullet() {
  if (!gameRunning || gamePaused || gameOver) return;
  if (shootCooldown > 0) return;

  const bullet = document.createElement("div");
  bullet.classList.add("bullet");

  const playerRect = playerPlane.getBoundingClientRect();
  const stageRect = gameStage.getBoundingClientRect();

  const bulletX = playerRect.left - stageRect.left + playerRect.width / 2;
  const bulletY = playerRect.top - stageRect.top - 14;

  bullet.style.left = `${bulletX - 4}px`;
  bullet.style.top = `${bulletY}px`;

  gameStage.appendChild(bullet);

  bullets.push({
    element: bullet,
    x: bulletX - 4,
    y: bulletY,
    width: 8,
    height: 24,
    speed: 9
  });

  shootCooldown = 180;
}

function createEnemy() {
  if (!gameRunning || gamePaused || gameOver) return;

  const stage = getStageSize();

  const enemy = document.createElement("div");
  enemy.classList.add("enemy-plane");

  const enemySize = stage.width <= 420 ? 50 : 58;
  const randomX = Math.random() * (stage.width - enemySize);

  enemy.style.left = `${randomX}px`;
  enemy.style.top = `-70px`;

  gameStage.appendChild(enemy);

  enemies.push({
    element: enemy,
    x: randomX,
    y: -70,
    width: enemySize,
    height: enemySize,
    speed: 2.1 + level * 0.35
  });
}

function createExplosion(x, y) {
  const explosion = document.createElement("div");
  explosion.classList.add("explosion");

  explosion.style.left = `${x}px`;
  explosion.style.top = `${y}px`;

  gameStage.appendChild(explosion);

  setTimeout(() => {
    explosion.remove();
  }, 450);
}

function createScorePopup(x, y, text) {
  const popup = document.createElement("div");
  popup.classList.add("score-popup");
  popup.textContent = text;

  popup.style.left = `${x}px`;
  popup.style.top = `${y}px`;

  gameStage.appendChild(popup);

  setTimeout(() => {
    popup.remove();
  }, 900);
}

// ==============================
// COLLISION
// ==============================

function isColliding(rectA, rectB) {
  return (
    rectA.x < rectB.x + rectB.width &&
    rectA.x + rectA.width > rectB.x &&
    rectA.y < rectB.y + rectB.height &&
    rectA.y + rectA.height > rectB.y
  );
}

function getPlayerRect() {
  const playerRect = playerPlane.getBoundingClientRect();
  const stageRect = gameStage.getBoundingClientRect();

  return {
    x: playerRect.left - stageRect.left,
    y: playerRect.top - stageRect.top,
    width: playerRect.width,
    height: playerRect.height
  };
}

// ==============================
// UPDATE OBJECTS
// ==============================

function updatePlayer() {
  if (keys.left) {
    playerX -= playerSpeed;
  }

  if (keys.right) {
    playerX += playerSpeed;
  }

  updatePlayerPosition();
}

function updateBullets(deltaTime) {
  const speedMultiplier = deltaTime / 16.67;

  bullets.forEach((bullet, index) => {
    bullet.y -= bullet.speed * speedMultiplier;
    bullet.element.style.top = `${bullet.y}px`;

    if (bullet.y < -40) {
      bullet.element.remove();
      bullets.splice(index, 1);
    }
  });
}

function updateEnemies(deltaTime) {
  const stage = getStageSize();
  const speedMultiplier = deltaTime / 16.67;

  enemies.forEach((enemy, index) => {
    enemy.y += enemy.speed * speedMultiplier;
    enemy.element.style.top = `${enemy.y}px`;

    // Kalau musuh lolos ke bawah
    if (enemy.y > stage.height + 80) {
      enemy.element.remove();
      enemies.splice(index, 1);

      loseLife();
    }
  });
}

function checkBulletEnemyCollision() {
  bullets.forEach((bullet, bulletIndex) => {
    enemies.forEach((enemy, enemyIndex) => {
      if (isColliding(bullet, enemy)) {
        const explosionX = enemy.x + enemy.width / 2;
        const explosionY = enemy.y + enemy.height / 2;

        createExplosion(explosionX, explosionY);
        createScorePopup(explosionX, explosionY, "+10");

        bullet.element.remove();
        enemy.element.remove();

        bullets.splice(bulletIndex, 1);
        enemies.splice(enemyIndex, 1);

        score += 10;
        updateLevel();
        updateInfo();
      }
    });
  });
}

function checkPlayerEnemyCollision() {
  const playerRect = getPlayerRect();

  enemies.forEach((enemy, enemyIndex) => {
    if (isColliding(playerRect, enemy)) {
      const explosionX = enemy.x + enemy.width / 2;
      const explosionY = enemy.y + enemy.height / 2;

      createExplosion(explosionX, explosionY);

      enemy.element.remove();
      enemies.splice(enemyIndex, 1);

      playerPlane.classList.add("hit");

      setTimeout(() => {
        playerPlane.classList.remove("hit");
      }, 350);

      loseLife();
    }
  });
}

function loseLife() {
  if (!gameRunning || gameOver) return;

  lives--;
  updateInfo();

  resultTitle.textContent = "Enemy Passed!";
  resultText.textContent = `Nyawa berkurang. Sisa lives kamu: ${lives}.`;

  if (lives <= 0) {
    endGame();
  }
}

function updateLevel() {
  level = Math.floor(score / 100) + 1;
  enemySpawnInterval = Math.max(420, 1100 - (level - 1) * 80);
}

// ==============================
// CLEANUP
// ==============================

function clearGameObjects() {
  bullets.forEach(bullet => bullet.element.remove());
  enemies.forEach(enemy => enemy.element.remove());

  bullets = [];
  enemies = [];

  document.querySelectorAll(".explosion").forEach(item => item.remove());
  document.querySelectorAll(".score-popup").forEach(item => item.remove());
}

// ==============================
// GAME LOOP
// ==============================

function updateGame(time = 0) {
  if (!gameRunning || gamePaused || gameOver) return;

  const deltaTime = time - lastTime || 16.67;
  lastTime = time;

  if (shootCooldown > 0) {
    shootCooldown -= deltaTime;
  }

  enemyTimer += deltaTime;

  if (enemyTimer > enemySpawnInterval) {
    createEnemy();
    enemyTimer = 0;
  }

  updatePlayer();
  updateBullets(deltaTime);
  updateEnemies(deltaTime);

  checkBulletEnemyCollision();
  checkPlayerEnemyCollision();

  animationId = requestAnimationFrame(updateGame);
}

// ==============================
// GAME STATE
// ==============================

function startGame() {
  if (gameRunning && !gamePaused) return;

  // Lanjut dari pause
  if (gamePaused) {
    gamePaused = false;
    gameRunning = true;

    statusText.textContent = "Playing";
    resultTitle.textContent = "Game Resumed";
    resultText.textContent = "Game dilanjutkan. Tembak musuh sebanyak mungkin.";

    shooterWrapper.classList.add("playing");
    shooterWrapper.classList.remove("paused");

    hideOverlay();

    lastTime = 0;
    animationId = requestAnimationFrame(updateGame);
    return;
  }

  // Start game baru
  score = 0;
  lives = 3;
  level = 1;

  enemyTimer = 0;
  enemySpawnInterval = 1100;
  shootCooldown = 0;

  gameRunning = true;
  gamePaused = false;
  gameOver = false;

  clearGameObjects();
  setInitialPlayerPosition();
  updateInfo();

  statusText.textContent = "Playing";
  resultTitle.textContent = "Mission Started";
  resultText.textContent = "Gerakkan pesawat dan tembak musuh yang datang dari atas.";

  shooterWrapper.classList.add("playing");
  shooterWrapper.classList.remove("paused");

  hideOverlay();

  lastTime = 0;
  animationId = requestAnimationFrame(updateGame);
}

function pauseGame() {
  if (!gameRunning || gameOver) return;

  gamePaused = !gamePaused;

  if (gamePaused) {
    statusText.textContent = "Paused";
    resultTitle.textContent = "Game Paused";
    resultText.textContent = "Klik Pause lagi atau Start untuk melanjutkan game.";

    shooterWrapper.classList.add("paused");

    showOverlay("PAUSED", "Klik Start atau Pause untuk melanjutkan.");

    cancelAnimationFrame(animationId);
  } else {
    statusText.textContent = "Playing";
    resultTitle.textContent = "Game Resumed";
    resultText.textContent = "Game dilanjutkan. Fokus hindari dan tembak musuh.";

    shooterWrapper.classList.remove("paused");

    hideOverlay();

    lastTime = 0;
    animationId = requestAnimationFrame(updateGame);
  }
}

function resetGame() {
  cancelAnimationFrame(animationId);

  score = 0;
  lives = 3;
  level = 1;

  enemyTimer = 0;
  enemySpawnInterval = 1100;
  shootCooldown = 0;

  gameRunning = false;
  gamePaused = false;
  gameOver = false;

  clearGameObjects();
  setInitialPlayerPosition();
  updateInfo();

  statusText.textContent = "Ready";
  resultTitle.textContent = "Ready to Fly";
  resultText.textContent = "Klik Start, lalu gunakan tombol panah kiri/kanan dan Space untuk menembak.";

  shooterWrapper.classList.remove("playing");
  shooterWrapper.classList.remove("paused");

  showOverlay("SKY SHOOTER", "Klik Start untuk mulai bermain.");
}

function endGame() {
  gameRunning = false;
  gamePaused = false;
  gameOver = true;

  cancelAnimationFrame(animationId);

  statusText.textContent = "Game Over";
  resultTitle.textContent = "Game Over";
  resultText.textContent = `Skor akhir kamu ${score}. Kamu berhasil mencapai level ${level}. Klik Reset untuk bermain lagi.`;

  shooterWrapper.classList.remove("playing");
  shooterWrapper.classList.remove("paused");

  showOverlay("GAME OVER", `Final Score: ${score}`);
}

// ==============================
// KEYBOARD CONTROL
// ==============================

document.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    keys.left = true;
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    keys.right = true;
  }

  if (event.code === "Space") {
    event.preventDefault();
    createBullet();
  }

  if (event.key.toLowerCase() === "p") {
    pauseGame();
  }
});

document.addEventListener("keyup", event => {
  if (event.key === "ArrowLeft") {
    keys.left = false;
  }

  if (event.key === "ArrowRight") {
    keys.right = false;
  }
});

// ==============================
// BUTTON CONTROL
// ==============================

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", pauseGame);
resetButton.addEventListener("click", resetGame);

// Mobile hold controls
leftButton.addEventListener("pointerdown", () => {
  keys.left = true;
});

leftButton.addEventListener("pointerup", () => {
  keys.left = false;
});

leftButton.addEventListener("pointerleave", () => {
  keys.left = false;
});

rightButton.addEventListener("pointerdown", () => {
  keys.right = true;
});

rightButton.addEventListener("pointerup", () => {
  keys.right = false;
});

rightButton.addEventListener("pointerleave", () => {
  keys.right = false;
});

shootButton.addEventListener("click", createBullet);

// ==============================
// INITIAL DISPLAY
// ==============================

window.addEventListener("resize", () => {
  setInitialPlayerPosition();
});

setInitialPlayerPosition();
updateInfo();
showOverlay("SKY SHOOTER", "Klik Start untuk mulai bermain.");