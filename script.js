const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// --- KONFIGURASI ISOMETRIC & DUNIA "NYEBRANG" ---
const tileW = 66; 
const tileH = 33; 
const MAP_MIN_X = -5;
const MAP_MAX_X = 5;

// Inisialisasi kamera langsung ke tengah layar agar background menu tidak kosong
let cameraX = window.innerWidth / 2; 
let cameraY = window.innerHeight / 2;
let targetCameraY = cameraY; 

const COLORS = {
    grass:  { top: "#4ade80", left: "#22c55e", right: "#16a34a" },
    road:   { top: "#64748b", left: "#475569", right: "#334155" },
    river:  { top: "#38bdf8", left: "#0ea5e9", right: "#0284c7" },
    player: { top: "#facc15", left: "#eab308", right: "#ca8a04" },
    car1:   { top: "#fb7185", left: "#f43f5e", right: "#e11d48" },
    car2:   { top: "#c084fc", left: "#a855f7", right: "#9333ea" },
    car3:   { top: "#fbbf24", left: "#f59e0b", right: "#d97706" },
    log:    { top: "#b45309", left: "#92400e", right: "#78350f" },
    treeL:  { top: "#10b981", left: "#059669", right: "#047857" },
    treeD:  { top: "#14b8a6", left: "#0d9488", right: "#0f766e" },
    trunk:  { top: "#78350f", left: "#451a03", right: "#451a03" }
};

// --- STATE GAME ---
let player;
let score = 0;
let gameActive = false;
let lanes = [];
let frames = 0;

function lerp(start, end, amt) {
    return (1 - amt) * start + amt * end;
}

function initPlayer() {
    player = {
        logicalX: 0, logicalY: 0,
        visualX: 0,  visualY: 0, visualZ: 0,
        isJumping: false, jumpProgress: 0,
        jumpStartX: 0, jumpStartY: 0,
        targetX: 0, targetY: 0,
        ridingLogSpeed: 0, isDead: false
    };
    // Update kamera instan ke posisi player saat inisialisasi
    targetCameraY = canvas.height / 2 - (player.visualY * (tileH / 2)) + 120;
    cameraY = targetCameraY;
    cameraX = canvas.width / 2 - (-player.visualY * (tileW / 2));
}

// --- GENERATOR PETA ---
function generateLanes() {
    lanes = [];
    for (let i = 8; i >= -200; i--) {
        let type = 'grass';
        if (i < 0) {
            let rand = Math.random();
            if (rand < 0.4) type = 'road';
            else if (rand < 0.75) type = 'river';
        }

        let lastLane = lanes[lanes.length - 1];
        if (lastLane && lastLane.type === type && type !== 'grass') {
            let count = 0;
            for (let j = lanes.length - 1; j >= 0; j--) {
                if (lanes[j].type === type) count++; else break;
            }
            if (count >= 3) type = 'grass';
        }

        let lane = {
            y: i, type: type, obstacles: [], trees: [],
            speed: (Math.random() * 0.05 + 0.03) * (Math.random() > 0.5 ? 1 : -1)
        };

        if (type === 'grass' || type === 'road' || type === 'river') {
            let tType1 = Math.random() > 0.5 ? COLORS.treeL : COLORS.treeD;
            let tType2 = Math.random() > 0.5 ? COLORS.treeL : COLORS.treeD;
            lane.trees.push({ x: MAP_MIN_X - 1 - Math.floor(Math.random()*2), color: tType1 });
            lane.trees.push({ x: MAP_MAX_X + 1 + Math.floor(Math.random()*2), color: tType2 });
        }

        if (type === 'grass') {
            for (let tx = MAP_MIN_X; tx <= MAP_MAX_X; tx++) {
                if (Math.random() < 0.1 && (tx !== 0 || i > -2)) {
                    lane.trees.push({ x: tx, color: COLORS.treeL });
                }
            }
        } 
        else if (type === 'road') {
            let carColors = [COLORS.car1, COLORS.car2, COLORS.car3];
            lane.carColor = carColors[Math.floor(Math.random() * carColors.length)];
            let numCars = Math.floor(Math.random() * 2) + 1;
            for (let c = 0; c < numCars; c++) {
                lane.obstacles.push({ x: MAP_MIN_X + (c * 6) + Math.random() * 2, type: 'car' });
            }
        } 
        else if (type === 'river') {
            let numLogs = Math.floor(Math.random() * 2) + 2;
            for (let l = 0; l < numLogs; l++) {
                lane.obstacles.push({ 
                    x: MAP_MIN_X - 2 + (l * 5), type: 'log',
                    width: Math.floor(Math.random() * 3) + 2
                });
            }
        }
        lanes.push(lane);
    }
}

// --- ENGINE GAMBAR 3D ---
function drawPolygon(points, color, stroke = false) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = "rgba(0,0,0,0.05)";
        ctx.stroke();
    }
}

function drawBlock(lx, ly, zOffset, colorObj, isFloor = false, scale = 1, baseZ = 0) {
    let sW = (tileW / 2) * scale;
    let sH = (tileH / 2) * scale;
    
    let screenX = cameraX + (lx - ly) * (tileW / 2);
    let screenY = cameraY + (lx + ly) * (tileH / 2) - baseZ;

    if (!isFloor && zOffset > 0 && zOffset < 100) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.beginPath();
        ctx.ellipse(screenX, screenY + sH/2, sW * 0.8, sH * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    drawPolygon([
        {x: screenX, y: screenY - zOffset},
        {x: screenX + sW, y: screenY + sH - zOffset},
        {x: screenX, y: screenY + sH*2 - zOffset},
        {x: screenX - sW, y: screenY + sH - zOffset}
    ], colorObj.top, isFloor);

    if (zOffset > 0) {
        drawPolygon([
            {x: screenX - sW, y: screenY + sH - zOffset},
            {x: screenX, y: screenY + sH*2 - zOffset},
            {x: screenX, y: screenY + sH*2},
            {x: screenX - sW, y: screenY + sH}
        ], colorObj.left);
        
        drawPolygon([
            {x: screenX, y: screenY + sH*2 - zOffset},
            {x: screenX + sW, y: screenY + sH - zOffset},
            {x: screenX + sW, y: screenY + sH},
            {x: screenX, y: screenY + sH*2}
        ], colorObj.right);
    }
}

function drawTree(lx, ly, color) {
    drawBlock(lx, ly, 10, COLORS.trunk, false, 0.4); 
    drawBlock(lx, ly, 30, color, false, 0.8);        
    drawBlock(lx, ly, 45, color, false, 0.5);        
}

function drawCar(lx, ly, color) {
    drawBlock(lx, ly, 14, color, false, 0.8); 
    drawBlock(lx, ly, 24, {top: "#94a3b8", left: "#64748b", right: "#475569"}, false, 0.5); 
}

// --- LOGIKA PERGERAKAN ---
function move(dx, dy) {
    if (!gameActive || player.isDead || player.isJumping) return;

    let targetX = Math.round(player.logicalX) + dx;
    let targetY = Math.round(player.logicalY) + dy;

    if (targetX < MAP_MIN_X || targetX > MAP_MAX_X) return;
    
    let targetLane = lanes.find(l => l.y === targetY);
    if (targetLane && targetLane.trees) {
        let hitTree = targetLane.trees.some(t => t.x === targetX);
        if (hitTree) return; 
    }

    player.jumpStartX = player.visualX; 
    player.jumpStartY = player.visualY;
    player.targetX = targetX;
    player.targetY = targetY;
    
    player.logicalX = targetX;
    player.logicalY = targetY;
    
    player.isJumping = true;
    player.jumpProgress = 0;
    player.ridingLogSpeed = 0; 

    if (dy < 0) {
        let currentScore = Math.abs(player.logicalY);
        if (currentScore > score) {
            score = currentScore;
            document.getElementById("score").innerText = score;
        }
    }
}

window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") move(0, -1);
    if (e.key === "ArrowDown" || e.key === "s") move(0, 1);
    if (e.key === "ArrowLeft" || e.key === "a") move(-1, 0);
    if (e.key === "ArrowRight" || e.key === "d") move(1, 0);
});

document.getElementById("btn-up").addEventListener("pointerdown", () => move(0, -1));
document.getElementById("btn-down").addEventListener("pointerdown", () => move(0, 1));
document.getElementById("btn-left").addEventListener("pointerdown", () => move(-1, 0));
document.getElementById("btn-right").addEventListener("pointerdown", () => move(1, 0));

// --- LOOP UTAMA (UPDATE & DRAW) ---
function gameLoop() {
    frames++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameActive && !player.isDead) {
        if (player.isJumping) {
            player.jumpProgress += 0.15; 
            if (player.jumpProgress >= 1) {
                player.isJumping = false;
                player.jumpProgress = 1;
                player.visualX = player.targetX;
                player.visualY = player.targetY;
                player.visualZ = 0;
            } else {
                player.visualX = lerp(player.jumpStartX, player.targetX, player.jumpProgress);
                player.visualY = lerp(player.jumpStartY, player.targetY, player.jumpProgress);
                player.visualZ = Math.sin(player.jumpProgress * Math.PI) * 20; 
            }
        } else {
            player.visualX += player.ridingLogSpeed;
            player.logicalX = player.visualX;
        }
    }

    // Kamera Halus (Sekarang diseimbangkan dengan canvas.height / 2)
    // Berlaku terus menerus agar background menu awal tertata rapi di tengah
    targetCameraY = canvas.height / 2 - (player.visualY * (tileH / 2)) + 120;
    cameraY += (targetCameraY - cameraY) * 0.1;
    cameraX = canvas.width / 2 - (-player.visualY * (tileW / 2));

    let renderQueue = [];
    let inRiver = false;
    let onLog = false;
    let currentLaneSpeed = 0;

    lanes.forEach(lane => {
        if (Math.abs(lane.y - player.visualY) > 18) return; 

        let floorColor = COLORS.grass;
        if (lane.type === 'road') floorColor = COLORS.road;
        if (lane.type === 'river') floorColor = COLORS.river;

        for (let x = MAP_MIN_X - 2; x <= MAP_MAX_X + 2; x++) {
            let baseElevation = 0;
            if (lane.type === 'river') {
                baseElevation = Math.sin(frames * 0.05 + x + lane.y) * 3 - 5; 
            }
            renderQueue.push({ 
                x: x, y: lane.y, z: 0, baseZ: baseElevation,
                color: floorColor, type: 'floor', isFloor: true
            });
        }

        lane.trees.forEach(t => {
            renderQueue.push({ x: t.x, y: lane.y, color: t.color, type: 'tree', isFloor: false });
        });

        if (lane.type === 'road' || lane.type === 'river') {
            lane.obstacles.forEach(obs => {
                // Rintangan tetap jalan walau player belum main (background menu dinamis)
                if (!player.isDead) obs.x += lane.speed;

                if (lane.speed > 0 && obs.x > MAP_MAX_X + 3) obs.x = MAP_MIN_X - 4;
                if (lane.speed < 0 && obs.x < MAP_MIN_X - 4) obs.x = MAP_MAX_X + 3;

                if (obs.type === 'car') {
                    renderQueue.push({ x: obs.x, y: lane.y, color: lane.carColor, type: 'car', isFloor: false });
                    
                    if (gameActive && !player.isJumping && !player.isDead && Math.round(player.visualY) === lane.y) {
                        if (Math.abs(player.visualX - obs.x) < 0.6) gameOver();
                    }
                } 
                else if (obs.type === 'log') {
                    for (let w = 0; w < obs.width; w++) {
                        let waveOffset = Math.sin(frames * 0.05 + (obs.x+w) + lane.y) * 3 - 5;
                        renderQueue.push({ 
                            x: obs.x + w, y: lane.y, z: 8, baseZ: waveOffset, 
                            color: COLORS.log, type: 'log', isFloor: false 
                        });
                    }

                    if (gameActive && !player.isJumping && !player.isDead && Math.round(player.visualY) === lane.y) {
                        if (player.visualX >= obs.x - 0.4 && player.visualX <= obs.x + obs.width - 0.5) {
                            onLog = true;
                            currentLaneSpeed = lane.speed;
                        }
                    }
                }
            });
        }

        if (gameActive && !player.isJumping && Math.round(player.visualY) === lane.y && lane.type === 'river') {
            inRiver = true;
        }
    });

    if (gameActive && !player.isDead && !player.isJumping) {
        if (inRiver) {
            if (onLog) {
                player.ridingLogSpeed = currentLaneSpeed;
                if (player.visualX < MAP_MIN_X - 1 || player.visualX > MAP_MAX_X + 1) gameOver();
            } else {
                player.visualZ -= 2;
                if (player.visualZ < -20) gameOver();
            }
        } else {
            player.ridingLogSpeed = 0; 
        }
    }

    if (!player.isDead || player.visualZ > -20) {
        let pWave = inRiver ? (Math.sin(frames * 0.05 + player.visualX + player.visualY) * 3 - 5) : 0;
        renderQueue.push({ 
            x: player.visualX, y: player.visualY, z: 18 + player.visualZ, baseZ: pWave,
            color: COLORS.player, type: 'player', isFloor: false 
        });
    }

    renderQueue.sort((a, b) => {
        let depthA = a.x + a.y + (a.isFloor ? 0 : 0.1);
        let depthB = b.x + b.y + (b.isFloor ? 0 : 0.1);
        return depthA - depthB;
    });

    renderQueue.forEach(obj => {
        let bz = obj.baseZ || 0;
        if (obj.type === 'floor') drawBlock(obj.x, obj.y, 0, obj.color, true, 1, bz);
        else if (obj.type === 'tree') drawTree(obj.x, obj.y, obj.color);
        else if (obj.type === 'car') drawCar(obj.x, obj.y, obj.color);
        else if (obj.type === 'log') drawBlock(obj.x, obj.y, obj.z, obj.color, false, 0.9, bz);
        else if (obj.type === 'player') drawBlock(obj.x, obj.y, obj.z, obj.color, false, 0.7, bz);
    });

    requestAnimationFrame(gameLoop);
}

// --- FUNGSI KONTROL GAME ---
function gameOver() {
    player.isDead = true;
    setTimeout(() => {
        gameActive = false;
        document.getElementById("ui-layer").style.display = "none";
        document.getElementById("final-score").innerText = score;
        document.getElementById("game-over-screen").classList.add("active");
        if (window.innerWidth <= 768) document.getElementById("dpad").classList.remove("active");
    }, 500); 
}

function startGame() {
    initPlayer();
    score = 0;
    document.getElementById("score").innerText = score;
    document.getElementById("start-screen").classList.remove("active");
    document.getElementById("game-over-screen").classList.remove("active");
    document.getElementById("ui-layer").style.display = "block";
    
    if (window.innerWidth <= 768) document.getElementById("dpad").classList.add("active");
    
    generateLanes();
    // Memaksa kamera berada di posisi pemain secara instan tanpa efek lerp di awal
    cameraY = canvas.height / 2 - (player.visualY * (tileH / 2)) + 120;
    cameraX = canvas.width / 2 - (-player.visualY * (tileW / 2));
    
    gameActive = true;
}

document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("retry-btn").addEventListener("click", startGame);

// Menjalankan game untuk layar menu utama (Background dinamis)
initPlayer();
generateLanes();
gameLoop();