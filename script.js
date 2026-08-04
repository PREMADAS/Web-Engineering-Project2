// Canvas setup
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("gameOverOverlay");
const finalScoreEl = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");

const box = 20;

const START_SPEED = 250;
const MIN_SPEED = 55;
const SPEED_STEP = 13;

let score = 0;
let snake = [];
let food = {};
let direction = "RIGHT";
let game = null;
let currentSpeed = START_SPEED;
let hueShift = 0;
let hueSpeed = 2;

function resetGame() {
    score = 0;
    document.getElementById("score").innerText = score;
    snake = [{ x: 9 * box, y: 9 * box }];
    direction = "RIGHT";
    currentSpeed = START_SPEED;
    hueShift = 0;
    hueSpeed = 2;
    spawnFood();
    overlay.classList.remove("show");
    startLoop();
}

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * 20) * box,
        y: Math.floor(Math.random() * 20) * box
    };
}

function startLoop() {
    if (game) clearInterval(game);
    game = setInterval(draw, currentSpeed);
}

// Keyboard direction
document.addEventListener("keydown", changeDirection);

function changeDirection(event) {
    if (event.key === "ArrowLeft" && direction !== "RIGHT") {
        direction = "LEFT";
    } else if (event.key === "ArrowUp" && direction !== "DOWN") {
        direction = "UP";
    } else if (event.key === "ArrowRight" && direction !== "LEFT") {
        direction = "RIGHT";
    } else if (event.key === "ArrowDown" && direction !== "UP") {
        direction = "DOWN";
    }
}

// Game draw
function draw() {
    // Background clear
    ctx.fillStyle = "#0f0a24";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // subtle grid for a game-arena feel
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    for (let i = 0; i < canvas.width; i += box) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += box) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
    }


    hueShift = (hueShift + hueSpeed) % 360;

    // Snake draw
    for (let i = 0; i < snake.length; i++) {
        const segHue = (hueShift + i * 12) % 360;
        if (i === 0) {
            ctx.fillStyle = "#ec4899";
            ctx.shadowColor = "#ec4899";
            ctx.shadowBlur = 14;
        } else {
            ctx.fillStyle = `hsl(${segHue}, 85%, 60%)`;
            ctx.shadowColor = `hsl(${segHue}, 85%, 60%)`;
            ctx.shadowBlur = 5;
        }
        roundRect(ctx, snake[i].x + 1, snake[i].y + 1, box - 2, box - 2, 6);
        ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Food draw
    ctx.fillStyle = "#ffd23f";
    ctx.shadowColor = "#ffd23f";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(food.x + box / 2, food.y + box / 2, box / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // New snake head position
    let headX = snake[0].x;
    let headY = snake[0].y;

    if (direction === "LEFT") headX -= box;
    if (direction === "UP") headY -= box;
    if (direction === "RIGHT") headX += box;
    if (direction === "DOWN") headY += box;

    let ateFood = (headX === food.x && headY === food.y);

    if (ateFood) {
        score++;
        document.getElementById("score").innerText = score;
        spawnFood();


        currentSpeed = Math.max(MIN_SPEED, currentSpeed - SPEED_STEP);
        hueSpeed = Math.min(18, 2 + score * 0.6);
        startLoop();
    } else {

        snake.pop();
    }

    let newHead = { x: headX, y: headY };

    // Wall or self touch -> game over
    if (
        headX < 0 || headX >= canvas.width ||
        headY < 0 || headY >= canvas.height ||
        collision(newHead, snake)
    ) {
        clearInterval(game);
        finalScoreEl.innerText = score;
        overlay.classList.add("show");
        return;
    }

    snake.unshift(newHead);
}

// helper to draw rounded-corner snake segments
function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
}

function collision(head, array) {
    for (let i = 0; i < array.length; i++) {
        if (head.x === array[i].x && head.y === array[i].y) {
            return true;
        }
    }
    return false;
}

restartBtn.addEventListener("click", resetGame);


resetGame();