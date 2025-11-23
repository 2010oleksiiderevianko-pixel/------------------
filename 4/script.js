// Canvas setup
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
// HUD elements
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const levelEl = document.getElementById('level');
const startBtn = document.getElementById('startBtn');
// Game state
let keys = {};
let bullets = [];
let invaders = [];
let invaderBullets = [];
let player;
let score = 0;
let lives = 3;
let level = 1;
let gameOver = false;
let paused = true;
// Config (легко змінювати для навчання)
const cfg = {
  playerSpeed: 3.5,
  bulletSpeed: 6,
  invaderSpeedBase: 0.4,
  invaderDrop: 20,
  invaderFireRate: 0.0025, // шанс вистрілити кожен кадр на ворога
  rows: 4,
  cols: 8,
  invaderPadding: 18
};
// Utility
function rand(a,b){ return Math.random()*(b-a)+a; }
// Player
function createPlayer(){
  return {
    x: W/2,
    y: H - 40,
    w: 48,
    h: 12,
    cooldown: 0
  };
}
// Invader
function createInvaders(rows, cols){
  const list = [];
  const startX = 60;
  const startY = 50;
  const spacingX = (W - 120) / cols;
  for(let r=0;r<rows;r++){
    for(let c=0;c<cols;c++){
      list.push({
        x: startX + c*spacingX,
        y: startY + r*(cfg.invaderPadding+20),
        w: 34,
        h: 14,
        row: r,
        col: c,
        alive: true
      });
    }
  }
  return list;
}
// Reset / Start
function startGame(){
  bullets = [];
  invaderBullets = [];
  invaders = createInvaders(cfg.rows + Math.floor(level/2), cfg.cols);
  player = createPlayer();
  score = 0;
  lives = 3;
  level = 1;
  gameOver = false;
  paused = false;
  invaderDir = 1;
  invaderSpeed = cfg.invaderSpeedBase;
  updateHUD();
}
function restartGame(){
  bullets = [];
  invaderBullets = [];
  invaders = createInvaders(cfg.rows + Math.floor(level/2), cfg.cols);
  player = createPlayer();
  gameOver = false;
  paused = false;
  invaderDir = 1;
  invaderSpeed = cfg.invaderSpeedBase + (level-1)*0.08;
  updateHUD();
}
// HUD
function updateHUD(){
  scoreEl.textContent = 'Score: ' + score;
  livesEl.textContent = 'Lives: ' + lives;
  levelEl.textContent = 'Level: ' + level;
}
// Input
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if(e.key === ' '){ e.preventDefault(); } // prevent page scroll
  if(e.key.toLowerCase() === 'r') {
    level = 1;
    restartGame();
  }
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
// Shooting
function playerShoot(){
  if(player.cooldown <= 0){
    bullets.push({x: player.x, y: player.y - player.h/2 - 4, r: 3, dy: -cfg.bulletSpeed});
    player.cooldown = 14; // кадри між пострілами
  }
}
function invaderShoot(inv){
  invaderBullets.push({x: inv.x, y: inv.y + inv.h/2 + 6, r: 4, dy: 3.2});
}
// Collisions
function rectPointCollision(rx,ry,rw,rh, px,py){
  return px >= rx - rw/2 && px <= rx + rw/2 && py >= ry - rh/2 && py <= ry + rh/2;
}
// Game loop variables for invader movement
let invaderDir = 1;
let invaderSpeed = cfg.invaderSpeedBase;
let invaderMoveCooldown = 0;
function update(){
  if(paused || gameOver) return;
  // Player movement
  if(keys['arrowleft'] || keys['a']) player.x -= cfg.playerSpeed;
  if(keys['arrowright'] || keys['d']) player.x += cfg.playerSpeed;
  player.x = Math.max(player.w/2, Math.min(W - player.w/2, player.x));
  // Player shooting
  if((keys[' '] || keys['space']) || keys['spacebar']) playerShoot();
  if(player.cooldown > 0) player.cooldown--;
  // Update bullets
  bullets.forEach(b => b.y += b.dy);
  bullets = bullets.filter(b => b.y > -10);
  // Invader bullets
  invaderBullets.forEach(b => b.y += b.dy);
  invaderBullets = invaderBullets.filter(b => b.y < H + 10);
  // Move invaders: group movement
  let leftMost = Infinity, rightMost = -Infinity;
  invaders.forEach(inv => { if(inv.alive){ leftMost = Math.min(leftMost, inv.x - inv.w/2); rightMost = Math.max(rightMost, inv.x + inv.w/2); }});
  // check bounds
  let hitEdge = (rightMost + invaderSpeed * invaderDir > W - 10) || (leftMost + invaderSpeed * invaderDir < 10);
  if(hitEdge){
    // move down and reverse
    invaders.forEach(inv => { inv.y += cfg.invaderDrop; });
    invaderDir *= -1;
    invaderSpeed += 0.02; // трохи прискорюємо при зміні ряду
  } else {
    invaders.forEach(inv => { inv.x += invaderSpeed * invaderDir; });
  }
  // Random invader shooting
  invaders.forEach(inv => {
    if(!inv.alive) return;
    if(Math.random() < cfg.invaderFireRate + (level-1)*0.0009){
      invaderShoot(inv);
    }
  });
  // Bullet vs invader
  bullets.forEach((b, bi) => {
    invaders.forEach(inv => {
      if(inv.alive && rectPointCollision(inv.x, inv.y, inv.w, inv.h, b.x, b.y)){
        inv.alive = false;
        score += 10 + (cfg.rows - inv.row)*2;
        b._dead = true;
      }
    });
  });
  bullets = bullets.filter(b => !b._dead);
  // Invader bullet vs player
  invaderBullets.forEach(b => {
    if(rectPointCollision(player.x, player.y, player.w+8, player.h+8, b.x, b.y)){
      b._dead = true;
      lives--;
      // knockback visual: move player up slightly
      player.y = Math.max(H - 80, player.y - 6);
      if(lives <= 0) endGame();
    }
  });
  invaderBullets = invaderBullets.filter(b => !b._dead);
  // Check invader reach bottom
  const reached = invaders.some(inv => inv.alive && (inv.y + inv.h/2 >= player.y - 20));
  if(reached) endGame();
  // Level cleared?
  const anyAlive = invaders.some(inv => inv.alive);
  if(!anyAlive){
    // next level
    level++;
    invaders = createInvaders(cfg.rows + Math.floor(level/2), cfg.cols);
    invaderSpeed = cfg.invaderSpeedBase + (level-1)*0.08;
    bullets = [];
    invaderBullets = [];
    // restore a life as reward up to a max of 5
    lives = Math.min(5, lives + 1);
  }
  updateHUD();
}
function endGame(){
  gameOver = true;
  paused = true;
  // show simple overlay
  // (We'll still draw the final frame)
}
// Drawing
function draw(){
  // background
  ctx.clearRect(0,0,W,H);
  // stars
  for(let i=0;i<40;i++){
    // simple procedural tiny stars for charm
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect((i*53+ (level*7))%W, (i*31+level*3)%H, 1,1);
  }
  // Draw player (triangle-ish)
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.beginPath();
  ctx.moveTo(-player.w/2, player.h/2);
  ctx.lineTo(0, -player.h);
  ctx.lineTo(player.w/2, player.h/2);
  ctx.closePath();
  ctx.fillStyle = '#7be2ff';
  ctx.fill();
  ctx.restore();
  // Draw bullets
  bullets.forEach(b => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
    ctx.fillStyle = '#d8faff';
    ctx.fill();
  });
  // Draw invaders
  invaders.forEach(inv => {
    if(!inv.alive) return;
    ctx.save();
    ctx.translate(inv.x, inv.y);
    // body
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(-inv.w/2, -inv.h/2, inv.w, inv.h);
    // eyes
    ctx.fillStyle = '#00121a';
    ctx.fillRect(-inv.w/4, -inv.h/4, 4,4);
    ctx.fillRect(inv.w/8, -inv.h/4, 4,4);
    ctx.restore();
  });
  // Draw invader bullets
  invaderBullets.forEach(b => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
    ctx.fillStyle = '#ffb3b3';
    ctx.fill();
  });
  // Draw HUD in canvas corner (optional)
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(8,8,120,36);
  ctx.fillStyle = '#dff7ff';
  ctx.font = '12px monospace';
  ctx.fillText('Score: ' + score, 14, 26);
  // Game over overlay
  if(gameOver){
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0,0,W,H);
    ctx.fillStyle = '#fff';
    ctx.font = '36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', W/2, H/2 - 10);
    ctx.font = '18px sans-serif';
    ctx.fillText('Натисни Start / Restart або R', W/2, H/2 + 24);
    ctx.textAlign = 'start';
  }
}
// Main loop
function loop(){
  update();
  draw();
  requestAnimationFrame(loop);
}
// Start UI
startBtn.addEventListener('click', () => {
  level = 1;
  restartGame();
});
// Initialize minimal game so we have a player before start
player = createPlayer();
invaders = createInvaders(cfg.rows, cfg.cols);
updateHUD();
loop();
// Helpful tip: expose some state for debugging in console
window.__game = {
  restart: restartGame,
  start: () => { paused = false; },
  pause: () => { paused = true; },
  getState: () => ({score, lives, level, invaders: invaders.length})
};