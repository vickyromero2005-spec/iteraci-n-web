const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const puntosHud = document.getElementById("puntosHud");
const listaEventos = document.getElementById("listaEventos");
const serverUrlInput = document.getElementById("serverUrl");
const playerIdInput = document.getElementById("playerId");
const btnEnviar = document.getElementById("btnEnviar");
const btnReiniciarAcum = document.getElementById("btnReiniciarAcum");
const logServidor = document.getElementById("logServidor");

const W = canvas.width;
const H = canvas.height;
const GROUND_Y = H - 48;
const GRAVITY = 0.55;
const JUMP_VEL = -11.5;

const player = {
  x: 72,
  y: GROUND_Y - 36,
  w: 32,
  h: 36,
  vy: 0,
  grounded: true,
};

let obstacles = [];
let score = 0;
let frame = 0;
let speed = 4.2;
let gameOver = false;
let idPartida = crypto.randomUUID();
let eventos = {};
let lastObstacleFrame = 0;

function registrarEvento(tipo) {
  eventos[tipo] = (eventos[tipo] || 0) + 1;
  actualizarListaEventos();
}

function actualizarListaEventos() {
  const entries = Object.entries(eventos);
  listaEventos.innerHTML = "";
  if (entries.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Aún no hay eventos en esta partida.";
    listaEventos.appendChild(li);
    return;
  }
  for (const [tipo, cantidad] of entries) {
    const li = document.createElement("li");
    li.textContent = `${tipo}: ${cantidad}`;
    listaEventos.appendChild(li);
  }
}

function resetGame() {
  player.y = GROUND_Y - player.h;
  player.vy = 0;
  player.grounded = true;
  obstacles = [];
  score = 0;
  frame = 0;
  speed = 4.2;
  gameOver = false;
  idPartida = crypto.randomUUID();
  eventos = {};
  lastObstacleFrame = 0;
  puntosHud.textContent = "0";
  actualizarListaEventos();
  registrarEvento("partida_iniciada");
}

function jump() {
  if (gameOver) {
    resetGame();
    return;
  }
  if (player.grounded) {
    player.vy = JUMP_VEL;
    player.grounded = false;
    registrarEvento("salto");
  }
}

function spawnObstacle() {
  const minGap = Math.max(90, 160 - score * 0.8);
  if (frame - lastObstacleFrame < minGap) return;

  const tall = Math.random() < 0.35;
  const h = tall ? 52 : 28;
  const w = tall ? 22 : 34 + Math.random() * 18;

  obstacles.push({
    x: W + 10,
    y: GROUND_Y - h,
    w,
    h,
    passed: false,
  });
  lastObstacleFrame = frame;
}

function update() {
  if (gameOver) return;

  frame++;
  speed = Math.min(9, 4.2 + score * 0.012);

  player.vy += GRAVITY;
  player.y += player.vy;

  if (player.y + player.h >= GROUND_Y) {
    player.y = GROUND_Y - player.h;
    player.vy = 0;
    player.grounded = true;
  }

  spawnObstacle();

  for (const obs of obstacles) {
    obs.x -= speed;

    if (
      !obs.passed &&
      obs.x + obs.w < player.x
    ) {
      obs.passed = true;
      score += 10;
      puntosHud.textContent = String(score);
      registrarEvento("obstaculo_superado");
    }

    if (collides(player, obs)) {
      gameOver = true;
      registrarEvento("colision");
      registrarEvento("partida_terminada");
      return;
    }
  }

  obstacles = obstacles.filter((o) => o.x + o.w > -20);

  if (frame % 30 === 0) {
    score += 1;
    puntosHud.textContent = String(score);
  }
}

function collides(a, b) {
  const pad = 4;
  return (
    a.x + pad < b.x + b.w - pad &&
    a.x + a.w - pad > b.x + pad &&
    a.y + pad < b.y + b.h - pad &&
    a.y + a.h - pad > b.y + pad
  );
}

function drawGround() {
  ctx.fillStyle = "#5d4037";
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = "#66bb6a";
  ctx.fillRect(0, GROUND_Y - 6, W, 6);
}

function drawClouds() {
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  const offset = (frame * speed * 0.15) % (W + 120);
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 180 - offset + W + 120) % (W + 120)) - 40;
    const cy = 40 + i * 18;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 4, 14, 0, Math.PI * 2);
    ctx.arc(cx + 40, cy, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayer() {
  ctx.fillStyle = "#f97316";
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = "#fff";
  ctx.fillRect(player.x + 20, player.y + 8, 6, 6);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(player.x + 22, player.y + 10, 2, 2);
}

function drawObstacles() {
  ctx.fillStyle = "#dc2626";
  for (const obs of obstacles) {
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(obs.x + 2, obs.y + 2, obs.w - 4, 4);
    ctx.fillStyle = "#dc2626";
  }
}

function drawOverlay() {
  if (!gameOver) {
    if (frame < 120) {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 18px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("¡Espacio o clic para saltar!", W / 2, H / 2 - 10);
      ctx.font = "14px Segoe UI, sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillText("Evita los obstáculos rojos", W / 2, H / 2 + 16);
    }
    return;
  }

  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 22px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("¡Game Over!", W / 2, H / 2 - 24);
  ctx.font = "16px Segoe UI, sans-serif";
  ctx.fillText(`Puntuación: ${score}`, W / 2, H / 2 + 4);
  ctx.font = "14px Segoe UI, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillText("Espacio o clic — nueva partida", W / 2, H / 2 + 32);
}

function draw() {
  ctx.fillStyle = "#87ceeb";
  ctx.fillRect(0, 0, W, H);
  drawClouds();
  drawGround();
  drawObstacles();
  drawPlayer();
  drawOverlay();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

async function enviarEventos() {
  if (!navigator.onLine) {
    logServidor.textContent = "Sin conexión. El juego funciona offline; el envío requiere red.";
    logServidor.className = "log-area err";
    return;
  }

  const url = serverUrlInput.value.trim();
  if (!url) {
    logServidor.textContent = "Indica una URL del servidor.";
    logServidor.className = "log-area err";
    return;
  }

  const payload = {
    idPartida,
    playerId: playerIdInput.value.trim() || "anonimo",
    timestamp: new Date().toISOString(),
    eventos: { ...eventos },
    meta: { puntuacionFinal: score, gameOver },
  };

  logServidor.textContent = "Enviando…";
  logServidor.className = "log-area";

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    logServidor.textContent = `Enviado correctamente (${res.status}).`;
    logServidor.className = "log-area ok";
    registrarEvento("eventos_enviados");
  } catch (err) {
    logServidor.textContent = `Error al enviar: ${err.message}`;
    logServidor.className = "log-area err";
  }
}

canvas.addEventListener("click", jump);
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    jump();
  }
});

btnEnviar.addEventListener("click", enviarEventos);
btnReiniciarAcum.addEventListener("click", () => {
  eventos = {};
  actualizarListaEventos();
  logServidor.textContent = "Acumulador vaciado.";
  logServidor.className = "log-area";
});

resetGame();
loop();
