const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

let players = [];

wss.on('connection', ws => {
  if (players.length >= 2) {
    ws.send(JSON.stringify({ type: 'full', message: 'Гравців вже двоє!' }));
    ws.close();
    return;
  }

  players.push(ws);
  const playerId = players.indexOf(ws) + 1;
  ws.send(JSON.stringify({ type: 'id', playerId }));

  console.log(`Гравець ${playerId} підключився`);

  ws.on('message', message => {
    // Розсилаємо всім іншим гравцям повідомлення
    players.forEach(p => {
      if (p !== ws && p.readyState === WebSocket.OPEN) {
        p.send(message);
      }
    });
  });

  ws.on('close', () => {
    console.log(`Гравець ${playerId} відключився`);
    players = players.filter(p => p !== ws);
  });
});

server.listen(3000, () => {
  console.log('Сервер запущено на http://localhost:3000');
});
