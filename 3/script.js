let score = 0;
let gameActive = false;

const delay = Math.random() * sec + 500;
const circle = document.getElementById('circle')
const scoreEl = document.getElementById('score')
const sec = 2000;

function nextCircle() {
    circle.style.display = "none";
    active = false;
}

function updateScore() {
    scoreEl.textContent = "Очки: " + score;
}

function startGame() {
    score = 0;
    updateScore();
    nextCircle();

        setTimeout(() => {
        const x = Math.random() * (window.innerWidth -80);
        const y = Math.random() * (window.innerWidth -100);
        circle.style.left = x + "px";
        circle.style.top = y + "px";
        circle.style.display = "block";
        active = true; 

        setTimeout(() => {
            if (active) {
                active = false;
                circle.style.display = "none";
                if (score > 0) score--;
                updateScore();
                nextCircle();
            }
        }, sec)
    }, delay);
} 

circle.addEventListener("click", () => {
    if (!active) return;
    score++;
    updateScore();
    circle.style.display = "none";
    active = false;
    nextCircle();
});