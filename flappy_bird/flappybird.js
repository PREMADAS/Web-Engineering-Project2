//board
let board;
let boardWidth = 360;
let boardHeight = 570; 
let context;

//bird
let birdWidth = 34; 
let birdHeight = 24;
let birdX = boardWidth / 8;
let birdY = boardHeight / 2;

let birdFrames = [];
let currentFrame = 0;

let animationTimer = 0;
let animationSpeed = 90; 

let bird = {
    x: birdX,
    y: birdY,
    width: birdWidth,
    height: birdHeight
}

//pipes
let pipeArray = [];
let pipeWidth = 64; 
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;

let topPipeImg;
let bottomPipeImg;

//physics
let velocityX = -2;
let velocityY = 0; 
let gravity = 0.4;

//game state
let gameStarted = false;
let gameOver = false;
let score = 0;

let highScoreKey = "flappyBirdHighScore";
let highScore = Number(localStorage.getItem(highScoreKey)) || 0;

//settings
let soundOn = true;
let musicOn = true;

let wingSound;
let pointSound;
let hitSound;
let dieSound;
let swooshSound;
let bgm;

let paused = false;
let resumeBtn;
let countdown = 0;

//DOM 
let startScreen, gameOverScreen;
let startBtn, restartBtn, soundToggleBtn, musicToggleBtn;
let finalScoreEl, bestScoreEl;

window.onload = function () {
    resumeBtn = document.getElementById("resume-btn");

    resumeBtn.addEventListener("click", resumeGame);

    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d"); 

    //menu elements
    startScreen = document.getElementById("start-screen");
    gameOverScreen = document.getElementById("gameover-screen");
    startBtn = document.getElementById("start-btn");
    restartBtn = document.getElementById("restart-btn");
    soundToggleBtn = document.getElementById("sound-toggle");
    musicToggleBtn = document.getElementById("music-toggle");
    finalScoreEl = document.getElementById("final-score");
    bestScoreEl = document.getElementById("best-score");

    //load images
    const frameFiles = [
        "./images/flappybird.png",
        "./images/flappybird0.png",
        "./images/flappybird1.png",
        "./images/flappybird2.png",
        "./images/flappybird3.png",
    ];

    for (let file of frameFiles) {
        let img = new Image();
        img.src = file;
        birdFrames.push(img);
    }

    wingSound = new Audio("./sounds/sfx_wing.wav");
    wingSound.volume = 0.4;
    pointSound = new Audio("./sounds/sfx_point.wav");
    pointSound.volume = 0.4;
    hitSound = new Audio("./sounds/sfx_hit.wav");
    hitSound.volume = 0.4;
    dieSound = new Audio("./sounds/sfx_die.wav");
    dieSound.volume = 0.4;
    swooshSound = new Audio("./sounds/sfx_swooshing.wav");
    swooshSound.volume = 0.4;

    //bgm
    bgm = new Audio("./sounds/bgm_mario.mp3");
    bgm.loop = true;
    bgm.volume = 0.3;

    topPipeImg = new Image();
    topPipeImg.src = "./images/toppipe.png";

    bottomPipeImg = new Image();
    bottomPipeImg.src = "./images/bottompipe.png";

    //menu button
    startBtn.addEventListener("click", startCountdown);
    restartBtn.addEventListener("click", restartGame);
    soundToggleBtn.addEventListener("click", toggleSound);
    musicToggleBtn.addEventListener("click", toggleMusic);

    requestAnimationFrame(update);
    setInterval(placePipes, 1500); //every 1.5 seconds
    document.addEventListener("keydown", handleKeydown);
}

function playSfx(sound) {
    if (!soundOn) return;
    sound.currentTime = 0;
    sound.play();
}

function updateBgmPlayback() {
    if (musicOn && gameStarted && !gameOver) {
        bgm.play();
    } else {
        bgm.pause();
    }
}

function toggleSound() {
    soundOn = !soundOn;
    soundToggleBtn.textContent = soundOn ? "Sound: ON" : "Sound: OFF";
    soundToggleBtn.classList.toggle("off", !soundOn);
}

function toggleMusic() {
    musicOn = !musicOn;
    musicToggleBtn.textContent = musicOn ? "Music: ON" : "Music: OFF";
    musicToggleBtn.classList.toggle("off", !musicOn);
    updateBgmPlayback();
}

function startCountdown() {
    startScreen.classList.add("hidden");
    countdown = 3;

    let timer = setInterval(() => {
        if (countdown > 1) {
            countdown--;
        } 
        else {
            clearInterval(timer);
            countdown = 0;
            gameStarted = true;
            playSfx(swooshSound);
            updateBgmPlayback();
        }
    }, 1000);

}

function restartGame() {
    bird.y = birdY;
    pipeArray = [];
    velocityY = 0;
    currentFrame = 0;
    animationTimer = performance.now();
    score = 0;
    gameOver = false;
    gameStarted = true;

    gameOverScreen.classList.add("hidden");
    playSfx(swooshSound);
    updateBgmPlayback();
}

function showGameOver() {
    gameOver = true;
    updateBgmPlayback();

    if (score > highScore) {
        highScore = score;
        localStorage.setItem(highScoreKey, highScore);
    }

    finalScoreEl.textContent = score;
    bestScoreEl.textContent = highScore;
    gameOverScreen.classList.remove("hidden");
}

function pauseGame() {
    if (!gameStarted || gameOver) return;
    paused = true;
    updateBgmPlayback();
    startScreen.classList.remove("hidden");
    resumeBtn.classList.remove("hidden");
    startBtn.classList.add("hidden");
}

function resumeGame() {
    paused = false;
    startScreen.classList.add("hidden");
    resumeBtn.classList.add("hidden");
    startBtn.classList.remove("hidden");
    updateBgmPlayback();
}

function update(timestamp) {
    requestAnimationFrame(update);

    if (gameOver) {
        return;
    }

    if (paused) {
        return;
    }

    context.clearRect(0, 0, board.width, board.height);

    if (timestamp - animationTimer > animationSpeed) {
        currentFrame++;
        
        if (currentFrame >= birdFrames.length) {
            currentFrame = 0;
        }

        animationTimer = timestamp;
    }

    if (!gameStarted) {
        if (countdown > 0) {
            context.font = "60px Silkscreen";
            context.fillStyle = "white";
            context.strokeStyle = "black";
            context.lineWidth = 5;
            context.strokeText(countdown, 160, 260);
            context.fillText(countdown, 160, 260);
        }
        return;
    }

    //bird
    velocityY += gravity;
    // bird.y += velocityY;
    bird.y = Math.max(bird.y + velocityY, 0); //apply gravity to current bird.y, limit the bird.y to top of the canvas
    context.drawImage(
        birdFrames[currentFrame],
        bird.x,
        bird.y,
        bird.width,
        bird.height
    );

    if (bird.y > board.height) {
        playSfx(dieSound);
        showGameOver();
    }



    //pipes
    for (let i = 0; i < pipeArray.length; i++) {
        let pipe = pipeArray[i];
        pipe.x += velocityX;
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if (!pipe.passed && bird.x > pipe.x + pipe.width - 35) {
            score += 0.5; //0.5 because there are 2 pipes! so 0.5*2 = 1, 1 for each set of pipes
            pipe.passed = true;

            playSfx(pointSound);
        }

        if (!gameOver && detectCollision(bird, pipe)) {
            playSfx(hitSound);
            showGameOver();
        }
    }

    //clear pipes
    while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
        pipeArray.shift(); //removes first element from the array
    }

    //score
    context.font = "700 50px 'Silkscreen'";
    context.lineWidth = 5;

    context.strokeStyle = "black";
    context.fillStyle = "white";

    context.textAlign = "center";

    context.strokeText(score, boardWidth / 2, 50);
    context.fillText(score, boardWidth / 2, 50);

    context.textAlign = "left";
}

function placePipes() {
    if (!gameStarted || gameOver) {
        return;
    }

    if (paused) {
        return;
    }

    let randomPipeY = pipeY - pipeHeight / 4 - Math.random() * (pipeHeight / 2);
    let openingSpace = board.height / 5.5;

    let topPipe = {
        img: topPipeImg,
        x: pipeX,
        y: randomPipeY,
        width: pipeWidth,
        height: pipeHeight,
        passed: false
    }
    pipeArray.push(topPipe);

    let bottomPipe = {
        img: bottomPipeImg,
        x: pipeX,
        y: randomPipeY + pipeHeight + openingSpace,
        width: pipeWidth,
        height: pipeHeight,
        passed: false
    }
    pipeArray.push(bottomPipe);
}

function handleKeydown(e) {

    if (e.code === "Escape") {
        if (!gameStarted || gameOver){
            return;
        } 

        if (paused) {
            resumeGame();
        } 
        else {
            pauseGame();
        }

        return;
    }

    if (e.code !== "Space" && e.code !== "ArrowUp" && e.code !== "KeyX"){
        return;
    }

    if (!gameStarted) {
        startCountdown();
        velocityY = -6;
        playSfx(wingSound);
        return;
    }

    if (gameOver || paused){
        return;
    } 

    velocityY = -6;

    playSfx(wingSound);
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&   //a's top left corner doesn't reach b's top right corner
        a.x + a.width > b.x &&   //a's top right corner passes b's top left corner
        a.y < b.y + b.height &&  //a's top left corner doesn't reach b's bottom left corner
        a.y + a.height > b.y;    //a's bottom left corner passes b's top left corner
}
