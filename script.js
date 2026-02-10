// Inisialisasi variabel dan konstanta global
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Elemen UI
const menuScreen = document.getElementById('menu');
const gameScreen = document.getElementById('game');
const gameOverScreen = document.getElementById('game-over');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const menuBtn = document.getElementById('menu-btn');

// Elemen skor dan info
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const livesElement = document.getElementById('lives');
const finalScoreElement = document.getElementById('final-score');
const finalLevelElement = document.getElementById('final-level');
const timeSurvivedElement = document.getElementById('time-survived');
const highScoreDisplay = document.getElementById('high-score-display');

// Konstanta game
const PLAYER_WIDTH = 60;
const PLAYER_HEIGHT = 20;
const PLAYER_COLOR = '#00b7ff';
const BLOCK_MIN_WIDTH = 40;
const BLOCK_MAX_WIDTH = 100;
const BLOCK_HEIGHT = 25;
const BLOCK_COLORS = ['#ff3366', '#ff9900', '#00ffcc', '#cc33ff', '#ffcc00'];
const GAME_WIDTH = 800;
const GAME_HEIGHT = 500;
const INITIAL_BLOCK_SPEED = 2;
const SPEED_INCREMENT = 0.2;
const LEVEL_UP_SCORE = 500;

// Variabel game state
let player = {
    x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2,
    y: GAME_HEIGHT - 40,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    speed: 8
};

let blocks = [];
let score = 0;
let level = 1;
let lives = 3;
let gameSpeed = INITIAL_BLOCK_SPEED;
let gameRunning = false;
let gameTime = 0;
let lastTime = 0;
let animationId = null;
let highScore = localStorage.getItem('dodgeBlocksHighScore') || 0;
let keys = {};

// Inisialisasi canvas
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Tampilkan high score saat load
highScoreDisplay.textContent = highScore;

// Fungsi untuk menggambar pemain
function drawPlayer() {
    ctx.fillStyle = PLAYER_COLOR;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Tambahkan efek cahaya
    ctx.shadowColor = PLAYER_COLOR;
    ctx.shadowBlur = 15;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.shadowBlur = 0;
    
    // Tambahkan detail pemain
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(player.x + 5, player.y + 5, player.width - 10, 5);
}

// Fungsi untuk membuat blok baru
function createBlock() {
    const width = Math.floor(Math.random() * (BLOCK_MAX_WIDTH - BLOCK_MIN_WIDTH)) + BLOCK_MIN_WIDTH;
    const x = Math.floor(Math.random() * (GAME_WIDTH - width));
    const color = BLOCK_COLORS[Math.floor(Math.random() * BLOCK_COLORS.length)];
    
    blocks.push({
        x: x,
        y: 0 - BLOCK_HEIGHT,
        width: width,
        height: BLOCK_HEIGHT,
        color: color,
        speed: gameSpeed
    });
}

// Fungsi untuk menggambar semua blok
function drawBlocks() {
    blocks.forEach(block => {
        ctx.fillStyle = block.color;
        ctx.fillRect(block.x, block.y, block.width, block.height);
        
        // Tambahkan efek 3D pada blok
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(block.x, block.y, 5, block.height);
        ctx.fillRect(block.x, block.y, block.width, 5);
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(block.x + block.width - 5, block.y, 5, block.height);
        ctx.fillRect(block.x, block.y + block.height - 5, block.width, 5);
    });
}

// Fungsi untuk memperbarui posisi blok
function updateBlocks() {
    for (let i = blocks.length - 1; i >= 0; i--) {
        const block = blocks[i];
        block.y += block.speed;
        
        // Hapus blok yang sudah keluar dari layar
        if (block.y > GAME_HEIGHT) {
            blocks.splice(i, 1);
            // Tambah skor jika berhasil menghindari blok
            score += 10;
            scoreElement.textContent = score;
        }
    }
}

// Fungsi untuk deteksi tabrakan
function checkCollision(block) {
    return player.x < block.x + block.width &&
           player.x + player.width > block.x &&
           player.y < block.y + block.height &&
           player.y + player.height > block.y;
}

// Fungsi untuk memeriksa semua tabrakan
function checkAllCollisions() {
    for (let i = blocks.length - 1; i >= 0; i--) {
        if (checkCollision(blocks[i])) {
            // Hapus blok yang menabrak pemain
            blocks.splice(i, 1);
            return true;
        }
    }
    return false;
}

// Fungsi untuk memperbarui level
function updateLevel() {
    const newLevel = Math.floor(score / LEVEL_UP_SCORE) + 1;
    
    if (newLevel > level) {
        level = newLevel;
        levelElement.textContent = level;
        
        // Tingkatkan kecepatan blok setiap naik level
        gameSpeed = INITIAL_BLOCK_SPEED + (level - 1) * SPEED_INCREMENT;
        
        // Beri feedback visual saat naik level
        document.getElementById('level').style.color = '#00ffcc';
        document.getElementById('level').style.transform = 'scale(1.2)';
        setTimeout(() => {
            document.getElementById('level').style.color = '';
            document.getElementById('level').style.transform = '';
        }, 300);
    }
}

// Fungsi untuk memperbarui game state
function updateGame(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    
    // Update waktu game
    gameTime += deltaTime / 1000; // konversi ke detik
    
    // Bersihkan canvas
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    
    // Gambar background
    ctx.fillStyle = '#0d1422';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    
    // Gambar grid untuk efek visual
    drawGrid();
    
    // Gerakkan pemain berdasarkan input keyboard
    if (keys['ArrowLeft'] || keys['KeyA']) {
        player.x = Math.max(0, player.x - player.speed);
    }
    if (keys['ArrowRight'] || keys['KeyD']) {
        player.x = Math.min(GAME_WIDTH - player.width, player.x + player.speed);
    }
    
    // Buat blok baru secara acak
    if (Math.random() < 0.03 + level * 0.005) {
        createBlock();
    }
    
    // Update dan gambar blok
    updateBlocks();
    drawBlocks();
    
    // Gambar pemain
    drawPlayer();
    
    // Cek tabrakan
    if (checkAllCollisions()) {
        lives--;
        livesElement.textContent = lives;
        
        // Feedback visual saat kehilangan nyawa
        document.getElementById('lives').style.color = '#ff3366';
        document.getElementById('lives').style.transform = 'scale(1.2)';
        setTimeout(() => {
            document.getElementById('lives').style.color = '';
            document.getElementById('lives').style.transform = '';
        }, 300);
        
        // Game over jika nyawa habis
        if (lives <= 0) {
            gameOver();
            return;
        }
    }
    
    // Update level
    updateLevel();
    
    // Lanjutkan game loop jika game masih berjalan
    if (gameRunning) {
        animationId = requestAnimationFrame(updateGame);
    }
}

// Fungsi untuk menggambar grid background
function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    // Garis vertikal
    for (let x = 0; x <= GAME_WIDTH; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, GAME_HEIGHT);
        ctx.stroke();
    }
    
    // Garis horizontal
    for (let y = 0; y <= GAME_HEIGHT; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(GAME_WIDTH, y);
        ctx.stroke();
    }
}

// Fungsi untuk memulai game
function startGame() {
    // Reset semua variabel game
    player.x = GAME_WIDTH / 2 - PLAYER_WIDTH / 2;
    blocks = [];
    score = 0;
    level = 1;
    lives = 3;
    gameSpeed = INITIAL_BLOCK_SPEED;
    gameTime = 0;
    lastTime = 0;
    
    // Update UI
    scoreElement.textContent = score;
    levelElement.textContent = level;
    livesElement.textContent = lives;
    
    // Sembunyikan menu, tampilkan game
    menuScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    
    // Mulai game loop
    gameRunning = true;
    animationId = requestAnimationFrame(updateGame);
}

// Fungsi untuk game over
function gameOver() {
    gameRunning = false;
    
    // Batalkan animasi frame
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Update skor akhir
    finalScoreElement.textContent = score;
    finalLevelElement.textContent = level;
    timeSurvivedElement.textContent = Math.floor(gameTime);
    
    // Update high score jika diperlukan
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('dodgeBlocksHighScore', highScore);
        highScoreDisplay.textContent = highScore;
        
        // Tampilkan pesan high score baru
        const gameOverTitle = document.querySelector('#game-over h1');
        gameOverTitle.innerHTML = '<i class="fas fa-crown"></i> NEW HIGH SCORE!';
        gameOverTitle.style.color = '#ffcc00';
    }
    
    // Tampilkan game over screen
    gameScreen.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
}

// Event listener untuk tombol start
startBtn.addEventListener('click', startGame);

// Event listener untuk tombol restart
restartBtn.addEventListener('click', startGame);

// Event listener untuk tombol menu
menuBtn.addEventListener('click', () => {
    gameOverScreen.classList.add('hidden');
    menuScreen.classList.remove('hidden');
});

// Event listener untuk keyboard
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    
    // Tombol Space untuk restart dari game over screen
    if (e.code === 'Space' && !gameRunning && gameOverScreen.classList.contains('hidden') === false) {
        startGame();
    }
    
    // Tombol Enter untuk start dari menu
    if (e.code === 'Enter' && menuScreen.classList.contains('hidden') === false) {
        startGame();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// Tambahkan event listener untuk kontrol touch pada perangkat mobile
let touchStartX = 0;

canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    e.preventDefault();
});

canvas.addEventListener('touchmove', (e) => {
    if (!gameRunning) return;
    
    const touchX = e.touches[0].clientX;
    const deltaX = touchX - touchStartX;
    
    // Gerakkan pemain berdasarkan arah swipe
    if (deltaX > 10) {
        // Swipe ke kanan
        player.x = Math.min(GAME_WIDTH - player.width, player.x + player.speed * 2);
        touchStartX = touchX;
    } else if (deltaX < -10) {
        // Swipe ke kiri
        player.x = Math.max(0, player.x - player.speed * 2);
        touchStartX = touchX;
    }
    
    e.preventDefault();
});

// Tambahkan instruksi kontrol touch untuk perangkat mobile
if ('ontouchstart' in window) {
    const instructions = document.querySelector('.instructions ul');
    const touchInstruction = document.createElement('li');
    touchInstruction.innerHTML = '<i class="fas fa-hand-point-up"></i> <span>Kontrol Sentuh:</span> Geser kiri/kanan untuk menggerakkan pemain';
    instructions.appendChild(touchInstruction);
}

// Inisialisasi game saat halaman dimuat
window.addEventListener('load', () => {
    // Gambar preview pada menu
    drawMenuPreview();
});

// Fungsi untuk menggambar preview game di menu
function drawMenuPreview() {
    const previewCanvas = document.createElement('canvas');
    const previewCtx = previewCanvas.getContext('2d');
    
    previewCanvas.width = 300;
    previewCanvas.height = 200;
    
    // Tambahkan preview canvas ke menu
    const menuContent = document.querySelector('.menu-content');
    previewCanvas.style.width = '100%';
    previewCanvas.style.maxWidth = '300px';
    previewCanvas.style.borderRadius = '10px';
    previewCanvas.style.border = '2px solid #0f3460';
    previewCanvas.style.margin = '20px auto';
    previewCanvas.style.display = 'block';
    menuContent.insertBefore(previewCanvas, document.querySelector('.high-score-container'));
    
    // Gambar preview animasi sederhana
    function drawPreview() {
        previewCtx.fillStyle = '#0d1422';
        previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
        
        // Gambar pemain
        previewCtx.fillStyle = PLAYER_COLOR;
        previewCtx.fillRect(previewCanvas.width/2 - 30, previewCanvas.height - 30, 60, 15);
        
        // Gambar beberapa blok
        const time = Date.now() / 1000;
        
        for (let i = 0; i < 5; i++) {
            const x = (Math.sin(time + i) * 0.5 + 0.5) * (previewCanvas.width - 60);
            const y = (time * 20 + i * 40) % (previewCanvas.height + 40) - 20;
            const color = BLOCK_COLORS[i % BLOCK_COLORS.length];
            
            previewCtx.fillStyle = color;
            previewCtx.fillRect(x, y, 40 + i * 5, 15);
        }
        
        requestAnimationFrame(drawPreview);
    }
    
    drawPreview();
}

console.log("Game 'Dodge The Blocks' siap dimainkan!");
console.log("Kontrol: Panah kiri/kanan atau A/D untuk bergerak");
console.log("Tekan Enter untuk mulai dari menu atau Space untuk restart dari game over");