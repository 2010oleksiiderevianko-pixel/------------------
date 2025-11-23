    const canvas = document.getElementById('pong');
    const ctx = canvas.getContext('2d');

    const paddleWidth = 10, paddleHeight = 100;
    const player = { x: 20, y: canvas.height / 2 - paddleHeight / 2, dy: 0 };
    const ai = { x: canvas.width - 30, y: canvas.height / 2 - paddleHeight / 2, dy: 6 };
    const ball = { x: canvas.width / 2, y: canvas.height / 2, size: 10, dx: 10, dy: 5 };


    let playerScore = 0, aiScore = 0, running = false, paused = false;

    function drawRect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }

    function drawCircle(x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawText(text, x, y, color) {
      ctx.fillStyle = color;
      ctx.font = '20px monospace';
      ctx.fillText(text, x, y);
    }

    function resetBall() {
      ball.x = canvas.width / 2;
      ball.y = canvas.height / 2;
      ball.dx = (Math.random() > 0.5 ? 1 : -1) * 10;
      ball.dy = 5 * (Math.random() > 0.5 ? 1 : -1);
    }

    // Передбачення точки удару для AI
    function predictBallY() {
      let tempX = ball.x;
      let tempY = ball.y;
      let tempDX = ball.dx;
      let tempDY = ball.dy;

      while (tempX < ai.x && tempDX > 0) {
        tempX += tempDX;
        tempY += tempDY;
        if (tempY <= 0 || tempY >= canvas.height) tempDY *= -1;
      }
      return tempY;
    }

    function update() {
      if (!running || paused) return;

      // Player movement
      player.y += player.dy;
      if (player.y < 0) player.y = 0;
      if (player.y + paddleHeight > canvas.height) player.y = canvas.height - paddleHeight;

      // AI movement
      const targetY = predictBallY() - paddleHeight / 2;
      if (ai.y + paddleHeight / 2 < targetY) ai.y += ai.dy;
      else if (ai.y + paddleHeight / 2 > targetY) ai.y -= ai.dy;

      ai.y += (Math.random() - 0.5) * 0.8; // невелика похибка
      if (ai.y < 0) ai.y = 0;
      if (ai.y + paddleHeight > canvas.height) ai.y = canvas.height - paddleHeight;

      // Ball movement
      ball.x += ball.dx;
      ball.y += ball.dy;

      // Wall collision
      if (ball.y < 0 || ball.y > canvas.height) ball.dy *= -1;

      // Player paddle collision
      if (ball.x < player.x + paddleWidth && ball.y > player.y && ball.y < player.y + paddleHeight) {
        ball.dx = Math.abs(ball.dx) + 1; // прискорення після удару
        let impact = (ball.y - (player.y + paddleHeight / 2)) / (paddleHeight / 2);
        ball.dy = impact * 7;
      }

      // AI paddle collision
      if (ball.x > ai.x - paddleWidth && ball.y > ai.y && ball.y < ai.y + paddleHeight) {
        ball.dx = -Math.abs(ball.dx) - 1;
        let impact = (ball.y - (ai.y + paddleHeight / 2)) / (paddleHeight / 2);
        ball.dy = impact * 7;
      }

      // Scoring
      if (ball.x < 0) {
        aiScore++;
        resetBall();
      }
      if (ball.x > canvas.width) {
        playerScore++;
        resetBall();
      }
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Middle line
      ctx.strokeStyle = '#0f0';
      ctx.beginPath();
      ctx.setLineDash([5, 5]);
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.stroke();

      drawRect(player.x, player.y, paddleWidth, paddleHeight, '#0f0');
      drawRect(ai.x, ai.y, paddleWidth, paddleHeight, '#0f0');
      drawCircle(ball.x, ball.y, ball.size, '#0f0');

      drawText(playerScore, canvas.width / 4, 50, '#0f0');
      drawText(aiScore, (3 * canvas.width) / 4, 50, '#0f0');
    }

    function loop() {
      update();
      draw();
      requestAnimationFrame(loop);
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'w' || e.key === 'W') player.dy = -8;
      if (e.key === 's' || e.key === 'S') player.dy = 8;
    });

    document.addEventListener('keyup', e => {
      if (e.key === 'w' || e.key === 'W' || e.key === 's' || e.key === 'S') player.dy = 0;
    });

    document.getElementById('startBtn').onclick = () => { running = true; paused = false; };
    document.getElementById('pauseBtn').onclick = () => { paused = !paused; };
    document.getElementById('resetBtn').onclick = () => {
      playerScore = 0; aiScore = 0; running = false; paused = false; resetBall();
    };

    loop();