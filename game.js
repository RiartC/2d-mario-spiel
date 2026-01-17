const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Canvas-Größe
canvas.width = 1200;
canvas.height = 700;

// Spielvariablen
let score = 0;
let lives = 3;
let gameRunning = true;
let keys = {};
let animationFrame = 0;
let cloudOffset = 0;
let particles = [];
let camera = { x: 0, y: 0 };
let gameStarted = false;
let introComplete = false;

// Intro Story
const introStory = [
    { text: '<span class="location">Wülflingen...</span>', delay: 1000 },
    { text: 'Du bist Ajay.', delay: 2000 },
    { text: '<span class="warning">Leute jagen dich!</span>', delay: 1500 },
    { text: 'Sie sind überall...', delay: 1500 },
    { text: 'Du musst fliehen!', delay: 1500 },
    { text: '<span class="destination">Schnell nach TÖSS!</span>', delay: 2000 },
    { text: 'Dort bist du sicher...', delay: 1500 }
];

let currentIntroIndex = 0;
let introTextElement = document.getElementById('introText');
let introScreen = document.getElementById('intro');

// Intro Animation
function showIntroText() {
    if (currentIntroIndex < introStory.length) {
        const story = introStory[currentIntroIndex];
        introTextElement.innerHTML = story.text;
        currentIntroIndex++;
        
        setTimeout(showIntroText, story.delay);
    } else {
        // Intro fertig
        setTimeout(() => {
            introComplete = true;
        }, 1000);
    }
}

// Start Intro when page loads
window.addEventListener('load', () => {
    setTimeout(showIntroText, 500);
});

function startGame() {
    if (gameStarted) return;
    gameStarted = true;
    
    if (introScreen) {
        introScreen.classList.add('hidden');
        setTimeout(() => {
            introScreen.style.display = 'none';
        }, 500);
    }
    
    gameLoop();
}

// Level-Größe
const LEVEL_WIDTH = 5000;
const LEVEL_END = 4600;

// Spieler (Mario)
const player = {
    x: 100,
    y: 550,
    width: 50,
    height: 60,
    velocityX: 0,
    velocityY: 0,
    speed: 6,
    jumpPower: 16,
    gravity: 0.7,
    onGround: false,
    color: '#e74c3c',
    hatColor: '#c0392b',
    overallColor: '#3498db',
    direction: 1,
    acceleration: 0.8,
    friction: 0.85,
    walkCycle: 0,
    isJumping: false,
    isFalling: false
};

// Plattformen
const platforms = [
    // Boden (in Abschnitten für Gruben)
    { x: 0, y: 650, width: 800, height: 50, color: '#2ecc71', type: 'ground' },
    { x: 1000, y: 650, width: 600, height: 50, color: '#2ecc71', type: 'ground' },
    { x: 1800, y: 650, width: 500, height: 50, color: '#2ecc71', type: 'ground' },
    { x: 2500, y: 650, width: 700, height: 50, color: '#2ecc71', type: 'ground' },
    { x: 3400, y: 650, width: 600, height: 50, color: '#2ecc71', type: 'ground' },
    { x: 4200, y: 650, width: 800, height: 50, color: '#2ecc71', type: 'ground' },
    
    // Startbereich
    { x: 300, y: 550, width: 150, height: 25, color: '#27ae60', type: 'platform' },
    { x: 500, y: 480, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 650, y: 420, width: 100, height: 25, color: '#27ae60', type: 'platform' },
    
    // Über erste Grube
    { x: 850, y: 550, width: 100, height: 25, color: '#27ae60', type: 'platform' },
    { x: 900, y: 450, width: 80, height: 25, color: '#27ae60', type: 'platform' },
    
    // Mittlerer Bereich - Treppe aufwärts
    { x: 1100, y: 580, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 1250, y: 520, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 1400, y: 460, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 1550, y: 400, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    
    // Über zweite Grube
    { x: 1700, y: 400, width: 80, height: 25, color: '#27ae60', type: 'platform' },
    
    // Hohe Plattformen
    { x: 1900, y: 500, width: 150, height: 25, color: '#27ae60', type: 'platform' },
    { x: 2100, y: 380, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 2280, y: 500, width: 100, height: 25, color: '#27ae60', type: 'platform' },
    
    // Schwieriger Bereich
    { x: 2550, y: 580, width: 100, height: 25, color: '#27ae60', type: 'platform' },
    { x: 2700, y: 500, width: 80, height: 25, color: '#27ae60', type: 'platform' },
    { x: 2850, y: 420, width: 80, height: 25, color: '#27ae60', type: 'platform' },
    { x: 3000, y: 350, width: 100, height: 25, color: '#27ae60', type: 'platform' },
    { x: 3150, y: 420, width: 80, height: 25, color: '#27ae60', type: 'platform' },
    { x: 3280, y: 500, width: 100, height: 25, color: '#27ae60', type: 'platform' },
    
    // Endbereich - Treppe zum Haus
    { x: 3500, y: 580, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 3650, y: 520, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 3800, y: 460, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 3950, y: 400, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    
    // Vor dem Haus
    { x: 4100, y: 580, width: 700, height: 25, color: '#27ae60', type: 'platform' },
    
    // Bonusbereich oben
    { x: 1200, y: 250, width: 100, height: 25, color: '#27ae60', type: 'platform' },
    { x: 2000, y: 200, width: 120, height: 25, color: '#27ae60', type: 'platform' },
    { x: 3100, y: 180, width: 100, height: 25, color: '#27ae60', type: 'platform' }
];

// Münzen
let coins = [
    // Startbereich
    { x: 350, y: 500, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 400, y: 500, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 550, y: 430, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 680, y: 370, width: 30, height: 30, collected: false, rotation: 0 },
    
    // Über Grube 1
    { x: 870, y: 500, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 920, y: 400, width: 30, height: 30, collected: false, rotation: 0 },
    
    // Treppe
    { x: 1150, y: 530, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 1300, y: 470, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 1450, y: 410, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 1600, y: 350, width: 30, height: 30, collected: false, rotation: 0 },
    
    // Bonusmünzen oben
    { x: 1230, y: 200, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 1270, y: 200, width: 30, height: 30, collected: false, rotation: 0 },
    
    // Mittelteil
    { x: 1720, y: 350, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 1950, y: 450, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 2000, y: 450, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 2130, y: 330, width: 30, height: 30, collected: false, rotation: 0 },
    
    // Bonus oben
    { x: 2030, y: 150, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 2070, y: 150, width: 30, height: 30, collected: false, rotation: 0 },
    
    // Schwieriger Bereich
    { x: 2580, y: 530, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 2720, y: 450, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 2870, y: 370, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 3030, y: 300, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 3170, y: 370, width: 30, height: 30, collected: false, rotation: 0 },
    
    // Bonus oben
    { x: 3130, y: 130, width: 30, height: 30, collected: false, rotation: 0 },
    
    // Endbereich
    { x: 3550, y: 530, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 3700, y: 470, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 3850, y: 410, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 4000, y: 350, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 4200, y: 530, width: 30, height: 30, collected: false, rotation: 0 },
    { x: 4250, y: 530, width: 30, height: 30, collected: false, rotation: 0 }
];

// Hindernisse (Röhren)
const obstacles = [
    { x: 1300, y: 570, width: 60, height: 80, color: '#16a085' },
    { x: 2200, y: 550, width: 60, height: 100, color: '#16a085' },
    { x: 3300, y: 570, width: 60, height: 80, color: '#16a085' }
];

// Gegner
let enemies = [
    // Messergegner von links (Wülflingen) - kommen von außerhalb des Bildschirms
    { x: -100, y: 610, width: 45, height: 55, velocityX: 1.5, color: '#2c3e50', type: 'knife', hasKnife: true, initialX: -100, initialY: 610 },
    { x: -250, y: 610, width: 45, height: 55, velocityX: 1.5, color: '#2c3e50', type: 'knife', hasKnife: true, initialX: -250, initialY: 610 },
    
    // Normale Goombas
    { x: 1400, y: 610, width: 40, height: 40, velocityX: 2, color: '#e67e22', type: 'goomba', hasKnife: false },
    { x: 1600, y: 610, width: 40, height: 40, velocityX: -2, color: '#d35400', type: 'goomba', hasKnife: false },
    { x: 2100, y: 610, width: 40, height: 40, velocityX: 2, color: '#e67e22', type: 'goomba', hasKnife: false },
    { x: 2300, y: 610, width: 40, height: 40, velocityX: -2, color: '#c0392b', type: 'goomba', hasKnife: false },
    { x: 2950, y: 610, width: 40, height: 40, velocityX: 2, color: '#d35400', type: 'goomba', hasKnife: false },
    { x: 3150, y: 610, width: 40, height: 40, velocityX: -2, color: '#e67e22', type: 'goomba', hasKnife: false },
    { x: 3700, y: 610, width: 40, height: 40, velocityX: 2, color: '#c0392b', type: 'goomba', hasKnife: false },
    { x: 3900, y: 610, width: 40, height: 40, velocityX: -2, color: '#d35400', type: 'goomba', hasKnife: false },
    { x: 4500, y: 610, width: 40, height: 40, velocityX: 2, color: '#e67e22', type: 'goomba', hasKnife: false },
    { x: 4700, y: 610, width: 40, height: 40, velocityX: -2, color: '#d35400', type: 'goomba', hasKnife: false },
    
    // Gegner auf Plattformen
    { x: 1250, y: 480, width: 40, height: 40, velocityX: 1.5, color: '#e67e22', type: 'goomba', hasKnife: false },
    { x: 2100, y: 340, width: 40, height: 40, velocityX: 1.5, color: '#c0392b', type: 'goomba', hasKnife: false },
    { x: 3000, y: 310, width: 40, height: 40, velocityX: 1.5, color: '#d35400', type: 'goomba', hasKnife: false }
];

// Wülflingen Gebäude
const wuelflingenBuildings = {
    bahnhof: { x: 200, y: 400, width: 200, height: 250 },
    wohnblock: { x: 500, y: 280, width: 180, height: 370 },
    tankstelle1: { x: 850, y: 500, width: 120, height: 150 },
    tankstelle2: { x: 1050, y: 500, width: 120, height: 150 }
};

// Töss Gebäude (großes graues Gebäude)
const toessBuilding = {
    x: 4300,
    y: 280,
    width: 220,
    height: 370
};

// Haus am Ende
const goalHouse = {
    x: LEVEL_END,
    y: 380,
    width: 150,
    height: 200,
    color: '#8B4513',
    roofColor: '#c0392b',
    doorColor: '#654321'
};

// Tastatur-Events
document.addEventListener('keydown', (e) => {
    // Skip Intro mit Leertaste
    if (e.key === ' ' && !gameStarted && introComplete) {
        e.preventDefault();
        startGame();
        return;
    }
    
    // Normale Spielsteuerung nur wenn Spiel gestartet
    if (!gameStarted) return;
    
    keys[e.key] = true;
    // Verhindere Scrollen bei Leertaste, Pfeiltasten und W
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || 
        e.key === 'ArrowLeft' || e.key === 'ArrowRight' || 
        e.key === 'w' || e.key === 'W') {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (!gameStarted) return;
    keys[e.key] = false;
});

// Spieler zeichnen
function drawPlayer() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    // Schatten unter Mario - größer wenn höher
    const shadowSize = player.onGround ? 20 : 15;
    const shadowOpacity = player.onGround ? 0.4 : 0.2;
    ctx.fillStyle = `rgba(0, 0, 0, ${shadowOpacity})`;
    ctx.beginPath();
    ctx.ellipse(player.x + 25, player.y + 62, shadowSize, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Walk-Animation
    if (Math.abs(player.velocityX) > 0.1 && player.onGround) {
        player.walkCycle += 0.2;
    }
    const legOffset = Math.sin(player.walkCycle) * 3;
    const armSwing = Math.sin(player.walkCycle) * 2;
    
    // Squash & Stretch bei Sprung/Landung
    let squashY = 0;
    let stretchX = 0;
    if (!player.onGround && player.velocityY < -5) {
        stretchX = -2;
        squashY = 3;
    } else if (!player.onGround && player.velocityY > 5) {
        stretchX = 2;
        squashY = -3;
    } else if (player.onGround && Math.abs(player.velocityY) < 1) {
        squashY = -1;
        stretchX = 1;
    }
    
    // Glow-Effekt beim Bewegen
    if (Math.abs(player.velocityX) > 0.1) {
        ctx.shadowColor = 'rgba(52, 152, 219, 0.6)';
        ctx.shadowBlur = 20;
    }
    
    // Beine mit Animation
    ctx.fillStyle = player.overallColor;
    const leg1Y = player.onGround ? legOffset : 0;
    const leg2Y = player.onGround ? -legOffset : 0;
    ctx.fillRect(player.x + 12 + stretchX, player.y + 42 + squashY + leg1Y, 12, 18 - squashY);
    ctx.fillRect(player.x + 26 + stretchX, player.y + 42 + squashY + leg2Y, 12, 18 - squashY);
    
    // Körper (Overalls) mit Gradient
    const bodyGradient = ctx.createLinearGradient(player.x, player.y + 25, player.x + 42, player.y + 45);
    bodyGradient.addColorStop(0, '#5dade2');
    bodyGradient.addColorStop(0.5, player.overallColor);
    bodyGradient.addColorStop(1, '#2874a6');
    ctx.fillStyle = bodyGradient;
    ctx.fillRect(player.x + 8 + stretchX, player.y + 25 + squashY, 34, 20 - squashY);
    
    // Overall-Streifen
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(player.x + 18 + stretchX, player.y + 25 + squashY, 3, 20 - squashY);
    ctx.fillRect(player.x + 29 + stretchX, player.y + 25 + squashY, 3, 20 - squashY);
    
    // Knöpfe mit Glow
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(player.x + 15, player.y + 32 + squashY, 2.5, 0, Math.PI * 2);
    ctx.arc(player.x + 35, player.y + 32 + squashY, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Hemd mit Gradient
    const shirtGradient = ctx.createLinearGradient(player.x, player.y + 25, player.x + 38, player.y + 35);
    shirtGradient.addColorStop(0, '#e74c3c');
    shirtGradient.addColorStop(0.5, player.color);
    shirtGradient.addColorStop(1, '#c0392b');
    ctx.fillStyle = shirtGradient;
    ctx.fillRect(player.x + 12 + stretchX, player.y + 25 + squashY, 26, 10);
    
    // Arme mit Animation
    const arm1Swing = player.onGround ? armSwing : -5;
    const arm2Swing = player.onGround ? -armSwing : -5;
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x + 3, player.y + 25 + squashY + arm1Swing, 8, 15);
    ctx.fillRect(player.x + 39, player.y + 25 + squashY + arm2Swing, 8, 15);
    
    // Hände
    ctx.fillStyle = '#3d2817';
    ctx.beginPath();
    ctx.arc(player.x + 7, player.y + 40 + squashY + arm1Swing, 4, 0, Math.PI * 2);
    ctx.arc(player.x + 43, player.y + 40 + squashY + arm2Swing, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Kopf mit Gradient und Bounce
    const headBounce = player.onGround ? Math.sin(player.walkCycle) * 1 : 0;
    const faceGradient = ctx.createRadialGradient(player.x + 22, player.y + 15, 0, player.x + 25, player.y + 18, 15);
    faceGradient.addColorStop(0, '#4a3428');
    faceGradient.addColorStop(0.7, '#3d2817');
    faceGradient.addColorStop(1, '#2b1810');
    ctx.fillStyle = faceGradient;
    ctx.beginPath();
    ctx.arc(player.x + 25, player.y + 18 + squashY + headBounce, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Mütze mit Gradient und Details
    const hatGradient = ctx.createLinearGradient(player.x, player.y + 3, player.x, player.y + 20);
    hatGradient.addColorStop(0, '#e63946');
    hatGradient.addColorStop(0.6, player.hatColor);
    hatGradient.addColorStop(1, '#a4161a');
    ctx.fillStyle = hatGradient;
    ctx.fillRect(player.x + 10, player.y + 8 + squashY + headBounce, 30, 12);
    ctx.fillRect(player.x + 15, player.y + 3 + squashY + headBounce, 20, 7);
    
    // Mützen-Schirm (vorne)
    ctx.fillStyle = '#8B0000';
    ctx.fillRect(player.x + 10, player.y + 18 + squashY + headBounce, 30, 3);
    
    // ajay auf der Mütze mit Schatten
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.shadowBlur = 3;
    ctx.fillStyle = 'white';
    ctx.font = 'bold 10px Arial';
    ctx.fillText('ajay', player.x + 13, player.y + 16 + squashY + headBounce);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;
    
    // Augen mit Blink-Animation
    const eyeBlink = (animationFrame % 200 === 0) ? 0.5 : 1;
    ctx.fillStyle = 'black';
    const eyeOffsetX = player.direction > 0 ? 2 : -2;
    ctx.beginPath();
    ctx.ellipse(player.x + 18 + eyeOffsetX, player.y + 18 + squashY + headBounce, 2.5, 2.5 * eyeBlink, 0, 0, Math.PI * 2);
    ctx.ellipse(player.x + 28 + eyeOffsetX, player.y + 18 + squashY + headBounce, 2.5, 2.5 * eyeBlink, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Augen-Glanz
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(player.x + 19 + eyeOffsetX, player.y + 17 + squashY + headBounce, 1, 0, Math.PI * 2);
    ctx.arc(player.x + 29 + eyeOffsetX, player.y + 17 + squashY + headBounce, 1, 0, Math.PI * 2);
    ctx.fill();
    
    // Nase
    ctx.fillStyle = '#2b1810';
    ctx.beginPath();
    ctx.ellipse(player.x + 25 + player.direction * 2, player.y + 21 + squashY + headBounce, 3, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Schnurrbart mit Details
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.ellipse(player.x + 25, player.y + 24 + squashY + headBounce, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Schnurrbart-Details
    ctx.strokeStyle = '#4a2511';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(player.x + 25, player.y + 24 + squashY + headBounce);
    ctx.lineTo(player.x + 17, player.y + 23 + squashY + headBounce);
    ctx.moveTo(player.x + 25, player.y + 24 + squashY + headBounce);
    ctx.lineTo(player.x + 33, player.y + 23 + squashY + headBounce);
    ctx.stroke();
    
    // Schuhe mit Gradient und Details
    const shoeGradient = ctx.createLinearGradient(player.x, player.y + 56, player.x, player.y + 60);
    shoeGradient.addColorStop(0, '#8B4513');
    shoeGradient.addColorStop(1, '#654321');
    ctx.fillStyle = shoeGradient;
    ctx.fillRect(player.x + 10 + stretchX, player.y + 56 + leg1Y, 14, 5);
    ctx.fillRect(player.x + 26 + stretchX, player.y + 56 + leg2Y, 14, 5);
    
    // Schuh-Highlights
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(player.x + 11 + stretchX, player.y + 56 + leg1Y, 5, 2);
    ctx.fillRect(player.x + 27 + stretchX, player.y + 56 + leg2Y, 5, 2);
    
    // Bewegungslinien bei schneller Bewegung
    if (Math.abs(player.velocityX) > 4) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(player.x - player.direction * (10 + i * 8), player.y + 30 + i * 5);
            ctx.lineTo(player.x - player.direction * (20 + i * 8), player.y + 30 + i * 5);
            ctx.stroke();
        }
    }
    
    ctx.restore();
}

// Plattformen zeichnen
function drawPlatforms() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    platforms.forEach(platform => {
        if (platform.type === 'ground') {
            // Schatten unter Boden
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(platform.x, platform.y + platform.height, platform.width, 10);
            
            // Boden mit Gradient
            const groundGradient = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + platform.height);
            groundGradient.addColorStop(0, '#8B4513');
            groundGradient.addColorStop(0.6, '#654321');
            groundGradient.addColorStop(1, '#3e2723');
            ctx.fillStyle = groundGradient;
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // Erdschichten
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.lineWidth = 1;
            for (let i = 15; i < platform.height; i += 8) {
                ctx.beginPath();
                ctx.moveTo(platform.x, platform.y + i);
                ctx.lineTo(platform.x + platform.width, platform.y + i);
                ctx.stroke();
            }
            
            // Gras oben mit Gradient
            const grassGradient = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + 15);
            grassGradient.addColorStop(0, '#4CAF50');
            grassGradient.addColorStop(0.5, platform.color);
            grassGradient.addColorStop(1, '#2e7d32');
            ctx.fillStyle = grassGradient;
            ctx.fillRect(platform.x, platform.y, platform.width, 15);
            
            // Grashalme
            ctx.strokeStyle = '#1b5e20';
            ctx.lineWidth = 2;
            for (let i = 0; i < platform.width; i += 15) {
                const height1 = 5 + Math.sin(i * 0.1) * 3;
                const height2 = 7 + Math.sin(i * 0.15) * 3;
                const height3 = 6 + Math.sin(i * 0.12) * 2;
                
                ctx.beginPath();
                ctx.moveTo(platform.x + i + 3, platform.y);
                ctx.lineTo(platform.x + i + 1, platform.y - height1);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(platform.x + i + 8, platform.y);
                ctx.lineTo(platform.x + i + 7, platform.y - height2);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(platform.x + i + 13, platform.y);
                ctx.lineTo(platform.x + i + 14, platform.y - height3);
                ctx.stroke();
            }
        } else {
            // Schatten unter Plattform
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(platform.x + 3, platform.y + platform.height + 2, platform.width, 6);
            
            // Plattform mit Brick-Textur und Gradient
            const brickGradient = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + platform.height);
            brickGradient.addColorStop(0, '#66bb6a');
            brickGradient.addColorStop(0.5, platform.color);
            brickGradient.addColorStop(1, '#2e7d32');
            ctx.fillStyle = brickGradient;
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // Brick-Muster mit besseren Details
            ctx.strokeStyle = '#1b5e20';
            ctx.lineWidth = 2;
            
            // Vertikale Linien
            for (let i = 0; i < platform.width; i += 40) {
                ctx.beginPath();
                ctx.moveTo(platform.x + i, platform.y);
                ctx.lineTo(platform.x + i, platform.y + platform.height);
                ctx.stroke();
            }
            
            // Horizontale Linien
            for (let i = 0; i < platform.height; i += 12) {
                ctx.beginPath();
                ctx.moveTo(platform.x, platform.y + i);
                ctx.lineTo(platform.x + platform.width, platform.y + i);
                ctx.stroke();
            }
            
            // Highlights für 3D-Effekt
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.fillRect(platform.x, platform.y, platform.width, 3);
            ctx.fillRect(platform.x, platform.y, 3, platform.height);
            
            // Schatten für 3D-Effekt
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(platform.x, platform.y + platform.height - 3, platform.width, 3);
            ctx.fillRect(platform.x + platform.width - 3, platform.y, 3, platform.height);
        }
    });
    
    ctx.restore();
}

// Münzen zeichnen
function drawCoins() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    coins.forEach(coin => {
        if (!coin.collected) {
            const centerX = coin.x + coin.width / 2;
            const centerY = coin.y + coin.height / 2;
            
            // Rotation Animation
            coin.rotation += 0.05;
            const wobble = Math.sin(coin.rotation * 2) * 3;
            
            // Glow-Effekt
            ctx.shadowColor = '#ffd700';
            ctx.shadowBlur = 15;
            
            // Äußerer Kreis mit Gradient
            const coinGradient = ctx.createRadialGradient(centerX - 3, centerY - 3 + wobble, 0, centerX, centerY + wobble, coin.width / 2);
            coinGradient.addColorStop(0, '#fffacd');
            coinGradient.addColorStop(0.5, '#ffd700');
            coinGradient.addColorStop(1, '#daa520');
            ctx.fillStyle = coinGradient;
            ctx.beginPath();
            ctx.arc(centerX, centerY + wobble, coin.width / 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            
            // Ring
            ctx.strokeStyle = '#b8860b';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(centerX, centerY + wobble, coin.width / 2 - 3, 0, Math.PI * 2);
            ctx.stroke();
            
            // Innerer Kreis
            ctx.fillStyle = '#ffed4e';
            ctx.beginPath();
            ctx.arc(centerX, centerY + wobble, coin.width / 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Glanz-Effekt (animiert)
            const glowSize = 3 + Math.sin(animationFrame * 0.1) * 1;
            const glowGradient = ctx.createRadialGradient(centerX - 5, centerY - 5 + wobble, 0, centerX - 5, centerY - 5 + wobble, glowSize * 2);
            glowGradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
            glowGradient.addColorStop(1, 'rgba(255, 249, 196, 0)');
            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(centerX - 5, centerY - 5 + wobble, glowSize * 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Stern-Symbol mit Schatten
            ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            ctx.shadowBlur = 2;
            ctx.fillStyle = '#b8860b';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', centerX, centerY + wobble);
            ctx.shadowBlur = 0;
        }
    });
    
    ctx.restore();
}

// Wülflingen Gebäude zeichnen
function drawWuelflingenBuildings() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    // "Wülflingen" Text am Anfang
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 40px Arial';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.fillText('WÜLFLINGEN', 50, 100);
    ctx.shadowBlur = 0;
    
    // Bahnhof
    const bahnhof = wuelflingenBuildings.bahnhof;
    
    // Bahnhof Hauptgebäude
    const bahnhofGradient = ctx.createLinearGradient(bahnhof.x, bahnhof.y, bahnhof.x, bahnhof.y + bahnhof.height);
    bahnhofGradient.addColorStop(0, '#d32f2f');
    bahnhofGradient.addColorStop(0.5, '#c62828');
    bahnhofGradient.addColorStop(1, '#b71c1c');
    ctx.fillStyle = bahnhofGradient;
    ctx.fillRect(bahnhof.x, bahnhof.y, bahnhof.width, bahnhof.height);
    
    // Bahnhof Dach
    ctx.fillStyle = '#8b0000';
    ctx.beginPath();
    ctx.moveTo(bahnhof.x - 15, bahnhof.y);
    ctx.lineTo(bahnhof.x + bahnhof.width / 2, bahnhof.y - 40);
    ctx.lineTo(bahnhof.x + bahnhof.width + 15, bahnhof.y);
    ctx.closePath();
    ctx.fill();
    
    // Bahnhof Fenster
    ctx.fillStyle = '#87ceeb';
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
            ctx.fillRect(bahnhof.x + 30 + col * 50, bahnhof.y + 50 + row * 50, 30, 35);
            // Fensterkreuz
            ctx.strokeStyle = '#654321';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bahnhof.x + 45 + col * 50, bahnhof.y + 50 + row * 50);
            ctx.lineTo(bahnhof.x + 45 + col * 50, bahnhof.y + 85 + row * 50);
            ctx.moveTo(bahnhof.x + 30 + col * 50, bahnhof.y + 67.5 + row * 50);
            ctx.lineTo(bahnhof.x + 60 + col * 50, bahnhof.y + 67.5 + row * 50);
            ctx.stroke();
        }
    }
    
    // Bahnhof Tür
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(bahnhof.x + 80, bahnhof.y + bahnhof.height - 70, 40, 70);
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(bahnhof.x + 85, bahnhof.y + bahnhof.height - 65, 30, 30);
    
    // "SBB" auf Bahnhof
    ctx.fillStyle = 'white';
    ctx.font = 'bold 30px Arial';
    ctx.fillText('SBB', bahnhof.x + 70, bahnhof.y + 30);
    
    // Gelber Wohnblock
    const wohnblock = wuelflingenBuildings.wohnblock;
    
    const wohnblockGradient = ctx.createLinearGradient(wohnblock.x, wohnblock.y, wohnblock.x, wohnblock.y + wohnblock.height);
    wohnblockGradient.addColorStop(0, '#fff176');
    wohnblockGradient.addColorStop(0.5, '#ffeb3b');
    wohnblockGradient.addColorStop(1, '#fdd835');
    ctx.fillStyle = wohnblockGradient;
    ctx.fillRect(wohnblock.x, wohnblock.y, wohnblock.width, wohnblock.height);
    
    // Wohnblock Fenster (viele kleine)
    ctx.fillStyle = '#1e88e5';
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 4; col++) {
            const wx = wohnblock.x + 15 + col * 40;
            const wy = wohnblock.y + 20 + row * 38;
            ctx.fillRect(wx, wy, 25, 30);
            // Fensterrahmen
            ctx.strokeStyle = '#0d47a1';
            ctx.lineWidth = 2;
            ctx.strokeRect(wx, wy, 25, 30);
        }
    }
    
    // Wohnblock Balkone
    ctx.fillStyle = 'rgba(96, 125, 139, 0.7)';
    for (let row = 1; row < 8; row += 2) {
        ctx.fillRect(wohnblock.x, wohnblock.y + 15 + row * 38, wohnblock.width, 8);
    }
    
    // Tankstelle 1
    const tank1 = wuelflingenBuildings.tankstelle1;
    
    // Tankstelle Dach
    ctx.fillStyle = '#ff5252';
    ctx.fillRect(tank1.x - 10, tank1.y - 20, tank1.width + 20, 20);
    
    // Tankstelle Shop
    ctx.fillStyle = 'white';
    ctx.fillRect(tank1.x, tank1.y, tank1.width, tank1.height);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.strokeRect(tank1.x, tank1.y, tank1.width, tank1.height);
    
    // Tankstelle Fenster
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(tank1.x + 10, tank1.y + 10, 40, 50);
    ctx.fillRect(tank1.x + 70, tank1.y + 10, 40, 50);
    
    // Zapfsäule
    ctx.fillStyle = '#ff5252';
    ctx.fillRect(tank1.x + 40, tank1.y + 110, 20, 40);
    ctx.fillStyle = '#333';
    ctx.fillRect(tank1.x + 35, tank1.y + 105, 30, 10);
    
    // "BENZIN" Text
    ctx.fillStyle = '#ff5252';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('BENZIN', tank1.x + 20, tank1.y + 90);
    
    // Tankstelle 2
    const tank2 = wuelflingenBuildings.tankstelle2;
    
    // Tankstelle Dach
    ctx.fillStyle = '#4caf50';
    ctx.fillRect(tank2.x - 10, tank2.y - 20, tank2.width + 20, 20);
    
    // Tankstelle Shop
    ctx.fillStyle = 'white';
    ctx.fillRect(tank2.x, tank2.y, tank2.width, tank2.height);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.strokeRect(tank2.x, tank2.y, tank2.width, tank2.height);
    
    // Tankstelle Fenster
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(tank2.x + 10, tank2.y + 10, 40, 50);
    ctx.fillRect(tank2.x + 70, tank2.y + 10, 40, 50);
    
    // Zapfsäule
    ctx.fillStyle = '#4caf50';
    ctx.fillRect(tank2.x + 40, tank2.y + 110, 20, 40);
    ctx.fillStyle = '#333';
    ctx.fillRect(tank2.x + 35, tank2.y + 105, 30, 10);
    
    // "DIESEL" Text
    ctx.fillStyle = '#4caf50';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('DIESEL', tank2.x + 20, tank2.y + 90);
    
    ctx.restore();
}

// Töss Gebäude zeichnen (großes graues Gebäude)
function drawToessBuilding() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    const building = toessBuilding;
    
    // Großes graues Gebäude
    const buildingGradient = ctx.createLinearGradient(building.x, building.y, building.x, building.y + building.height);
    buildingGradient.addColorStop(0, '#90a4ae');
    buildingGradient.addColorStop(0.5, '#78909c');
    buildingGradient.addColorStop(1, '#607d8b');
    ctx.fillStyle = buildingGradient;
    ctx.fillRect(building.x, building.y, building.width, building.height);
    
    // Gebäude-Rahmen
    ctx.strokeStyle = '#455a64';
    ctx.lineWidth = 4;
    ctx.strokeRect(building.x, building.y, building.width, building.height);
    
    // Viele Fenster (Hochhaus-Style)
    ctx.fillStyle = '#ffeb3b';
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 5; col++) {
            const wx = building.x + 15 + col * 40;
            const wy = building.y + 15 + row * 35;
            ctx.fillRect(wx, wy, 25, 28);
            
            // Fensterrahmen
            ctx.strokeStyle = '#37474f';
            ctx.lineWidth = 2;
            ctx.strokeRect(wx, wy, 25, 28);
            
            // Fensterkreuz
            ctx.beginPath();
            ctx.moveTo(wx + 12.5, wy);
            ctx.lineTo(wx + 12.5, wy + 28);
            ctx.moveTo(wx, wy + 14);
            ctx.lineTo(wx + 25, wy + 14);
            ctx.stroke();
        }
    }
    
    // Eingangstür
    ctx.fillStyle = '#37474f';
    ctx.fillRect(building.x + 85, building.y + building.height - 60, 50, 60);
    ctx.fillStyle = '#546e7a';
    ctx.fillRect(building.x + 90, building.y + building.height - 55, 40, 25);
    
    // "TÖSS" Schild am Gebäude
    ctx.fillStyle = 'white';
    ctx.font = 'bold 35px Arial';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 8;
    ctx.fillText('TÖSS', building.x + 55, building.y + building.height - 80);
    ctx.shadowBlur = 0;
    
    // Dach
    ctx.fillStyle = '#546e7a';
    ctx.fillRect(building.x - 5, building.y - 15, building.width + 10, 15);
    
    ctx.restore();
}

// Hindernisse zeichnen
function drawObstacles() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    obstacles.forEach(obstacle => {
        // Schatten
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(obstacle.x + 5, obstacle.y + obstacle.height + 2, obstacle.width, 8);
        
        // Röhre Körper mit Gradient
        const pipeGradient = ctx.createLinearGradient(obstacle.x, obstacle.y, obstacle.x + obstacle.width, obstacle.y);
        pipeGradient.addColorStop(0, '#1abc9c');
        pipeGradient.addColorStop(0.5, obstacle.color);
        pipeGradient.addColorStop(1, '#138d75');
        ctx.fillStyle = pipeGradient;
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Röhre Rand oben mit Gradient
        const rimGradient = ctx.createLinearGradient(obstacle.x, obstacle.y, obstacle.x, obstacle.y + 15);
        rimGradient.addColorStop(0, '#48c9b0');
        rimGradient.addColorStop(1, '#1abc9c');
        ctx.fillStyle = rimGradient;
        ctx.fillRect(obstacle.x - 5, obstacle.y, obstacle.width + 10, 15);
        
        // 3D-Rand oben
        ctx.fillStyle = '#0e6655';
        ctx.fillRect(obstacle.x - 5, obstacle.y + 13, obstacle.width + 10, 3);
        
        // Schatten auf Röhre
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.fillRect(obstacle.x + obstacle.width / 2, obstacle.y + 15, obstacle.width / 2, obstacle.height - 15);
        
        // Highlights auf Röhre
        const highlightGradient = ctx.createLinearGradient(obstacle.x, obstacle.y + 15, obstacle.x + 15, obstacle.y + 15);
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = highlightGradient;
        ctx.fillRect(obstacle.x + 5, obstacle.y + 15, 15, obstacle.height - 15);
        
        // Schwarze Öffnung
        ctx.fillStyle = '#000';
        ctx.fillRect(obstacle.x + 5, obstacle.y + 20, obstacle.width - 10, obstacle.height - 25);
    });
    
    ctx.restore();
}

// Haus zeichnen
function drawHouse() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    const house = goalHouse;
    
    // Haus Körper
    ctx.fillStyle = house.color;
    ctx.fillRect(house.x, house.y + 80, house.width, house.height - 80);
    
    // Dach
    ctx.fillStyle = house.roofColor;
    ctx.beginPath();
    ctx.moveTo(house.x - 20, house.y + 80);
    ctx.lineTo(house.x + house.width / 2, house.y);
    ctx.lineTo(house.x + house.width + 20, house.y + 80);
    ctx.closePath();
    ctx.fill();
    
    // Tür
    ctx.fillStyle = house.doorColor;
    ctx.fillRect(house.x + 50, house.y + 150, 50, 100);
    
    // Türknauf
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(house.x + 85, house.y + 200, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Fenster
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(house.x + 20, house.y + 120, 35, 35);
    ctx.fillRect(house.x + house.width - 55, house.y + 120, 35, 35);
    
    // Fensterrahmen
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 3;
    ctx.strokeRect(house.x + 20, house.y + 120, 35, 35);
    ctx.strokeRect(house.x + house.width - 55, house.y + 120, 35, 35);
    
    // Fensterkreuz
    ctx.beginPath();
    ctx.moveTo(house.x + 37.5, house.y + 120);
    ctx.lineTo(house.x + 37.5, house.y + 155);
    ctx.moveTo(house.x + 20, house.y + 137.5);
    ctx.lineTo(house.x + 55, house.y + 137.5);
    ctx.moveTo(house.x + house.width - 37.5, house.y + 120);
    ctx.lineTo(house.x + house.width - 37.5, house.y + 155);
    ctx.moveTo(house.x + house.width - 55, house.y + 137.5);
    ctx.lineTo(house.x + house.width - 20, house.y + 137.5);
    ctx.stroke();
    
    // Schornstein
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(house.x + house.width - 40, house.y + 30, 25, 50);
    ctx.fillStyle = '#654321';
    ctx.fillRect(house.x + house.width - 45, house.y + 25, 35, 10);
    
    // "Töss" Text über dem Haus
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Töss', house.x + house.width / 2, house.y - 20);
    
    ctx.restore();
}

// Gegner zeichnen
function drawEnemies() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    enemies.forEach(enemy => {
        if (enemy.x < -500 || enemy.x > LEVEL_WIDTH + 100) return;
        
        if (enemy.hasKnife && enemy.type === 'knife') {
            // Messergegner (gefährliche Person)
            
            // Schatten
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.beginPath();
            ctx.ellipse(enemy.x + 22, enemy.y + enemy.height + 3, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Beine
            ctx.fillStyle = '#2c3e50';
            ctx.fillRect(enemy.x + 12, enemy.y + 35, 10, 20);
            ctx.fillRect(enemy.x + 25, enemy.y + 35, 10, 20);
            
            // Körper
            const bodyGradient = ctx.createLinearGradient(enemy.x, enemy.y + 15, enemy.x + 45, enemy.y + 35);
            bodyGradient.addColorStop(0, '#34495e');
            bodyGradient.addColorStop(1, '#2c3e50');
            ctx.fillStyle = bodyGradient;
            ctx.fillRect(enemy.x + 10, enemy.y + 15, 25, 22);
            
            // Arme
            ctx.fillStyle = '#34495e';
            ctx.fillRect(enemy.x + 3, enemy.y + 18, 8, 15);
            ctx.fillRect(enemy.x + 34, enemy.y + 18, 8, 15);
            
            // Kopf
            ctx.fillStyle = '#d4a574';
            ctx.beginPath();
            ctx.arc(enemy.x + 22, enemy.y + 10, 10, 0, Math.PI * 2);
            ctx.fill();
            
            // Maske/Kapuze (bedrohlich)
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(enemy.x + 12, enemy.y + 2, 20, 10);
            
            // Böse Augen
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(enemy.x + 15, enemy.y + 7, 4, 3);
            ctx.fillRect(enemy.x + 26, enemy.y + 7, 4, 3);
            
            // Messer in der Hand
            ctx.save();
            ctx.translate(enemy.x + 38, enemy.y + 25);
            ctx.rotate(Math.PI / 4);
            
            // Messer-Griff
            ctx.fillStyle = '#654321';
            ctx.fillRect(-3, -2, 10, 4);
            
            // Messer-Klinge (glänzend)
            const knifeGradient = ctx.createLinearGradient(0, 0, 15, 0);
            knifeGradient.addColorStop(0, '#c0c0c0');
            knifeGradient.addColorStop(0.5, '#ffffff');
            knifeGradient.addColorStop(1, '#a8a8a8');
            ctx.fillStyle = knifeGradient;
            ctx.beginPath();
            ctx.moveTo(7, 0);
            ctx.lineTo(22, -2);
            ctx.lineTo(22, 2);
            ctx.closePath();
            ctx.fill();
            
            // Messer-Glanz
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(10, 0);
            ctx.lineTo(18, 0);
            ctx.stroke();
            
            ctx.restore();
            
            // Warnung-Indikator über Messergegner
            ctx.fillStyle = '#ff0000';
            ctx.font = 'bold 20px Arial';
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 10;
            ctx.fillText('!', enemy.x + 18, enemy.y - 8);
            ctx.shadowBlur = 0;
            
        } else {
            // Normale Goomba
            
            // Körper (Pilz-Form)
            ctx.fillStyle = enemy.color;
            ctx.beginPath();
            ctx.ellipse(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 
                        enemy.width / 2, enemy.height / 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Spots auf dem Körper
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.beginPath();
            ctx.arc(enemy.x + 10, enemy.y + 10, 4, 0, Math.PI * 2);
            ctx.arc(enemy.x + 28, enemy.y + 12, 5, 0, Math.PI * 2);
            ctx.fill();
            
            // Gesicht
            ctx.fillStyle = '#f39c12';
            ctx.beginPath();
            ctx.ellipse(enemy.x + enemy.width / 2, enemy.y + enemy.height / 1.5,
                        enemy.width / 3, enemy.height / 3, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Augen
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(enemy.x + 12, enemy.y + 18, 5, 0, Math.PI * 2);
            ctx.arc(enemy.x + 28, enemy.y + 18, 5, 0, Math.PI * 2);
            ctx.fill();
            
            // Pupillen
            ctx.fillStyle = 'black';
            const pupilOffset = Math.sin(animationFrame * 0.05) * 2;
            ctx.beginPath();
            ctx.arc(enemy.x + 12 + pupilOffset, enemy.y + 18, 3, 0, Math.PI * 2);
            ctx.arc(enemy.x + 28 + pupilOffset, enemy.y + 18, 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Augenbrauen (böse)
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(enemy.x + 8, enemy.y + 13);
            ctx.lineTo(enemy.x + 16, enemy.y + 15);
            ctx.moveTo(enemy.x + 24, enemy.y + 15);
            ctx.lineTo(enemy.x + 32, enemy.y + 13);
            ctx.stroke();
            
            // Mund
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(enemy.x + enemy.width / 2, enemy.y + 28, 6, 0, Math.PI);
            ctx.fill();
            
            // Zähne
            ctx.fillStyle = 'white';
            for (let i = 0; i < 4; i++) {
                ctx.fillRect(enemy.x + 12 + i * 5, enemy.y + 28, 3, 4);
            }
            
            // Füße
            ctx.fillStyle = '#c0392b';
            ctx.beginPath();
            ctx.ellipse(enemy.x + 10, enemy.y + enemy.height - 3, 6, 4, 0, 0, Math.PI * 2);
            ctx.ellipse(enemy.x + 30, enemy.y + enemy.height - 3, 6, 4, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    });
    
    ctx.restore();
}

// Wolken zeichnen
function drawClouds() {
    cloudOffset += 0.2;
    if (cloudOffset > canvas.width + 200) cloudOffset = -200;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    
    // Mehrere Wolken
    for (let i = 0; i < 8; i++) {
        const cloudX = ((100 + i * 600) + cloudOffset * (0.3 + i * 0.1)) % (LEVEL_WIDTH + 400) - 200;
        const cloudY = 60 + (i % 3) * 50;
        const offsetX = cloudX - camera.x;
        
        // Nur zeichnen wenn sichtbar
        if (offsetX > -150 && offsetX < canvas.width + 150) {
            ctx.beginPath();
            ctx.arc(offsetX, cloudY, 25, 0, Math.PI * 2);
            ctx.arc(offsetX + 35, cloudY, 30, 0, Math.PI * 2);
            ctx.arc(offsetX + 70, cloudY, 25, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Partikelsystem für Effekte
function createParticle(x, y, color) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6 - 2,
            life: 30,
            color: color
        });
    }
}

function updateParticles() {
    particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.life--;
        return p.life > 0;
    });
}

function drawParticles() {
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 30;
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1;
    });
    
    ctx.restore();
}

// Kollisionserkennung
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Spieler-Update
function updatePlayer() {
    // Bewegung - WASD oder Pfeiltasten mit Beschleunigung
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        player.velocityX -= player.acceleration;
        if (player.velocityX < -player.speed) player.velocityX = -player.speed;
        player.direction = -1;
        
        // Partikel beim Laufen
        if (player.onGround && Math.random() > 0.8) {
            createParticle(player.x + 25, player.y + 60, 'rgba(139, 69, 19, 0.5)');
        }
    } else if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        player.velocityX += player.acceleration;
        if (player.velocityX > player.speed) player.velocityX = player.speed;
        player.direction = 1;
        
        // Partikel beim Laufen
        if (player.onGround && Math.random() > 0.8) {
            createParticle(player.x + 25, player.y + 60, 'rgba(139, 69, 19, 0.5)');
        }
    } else {
        // Reibung
        player.velocityX *= player.friction;
        if (Math.abs(player.velocityX) < 0.1) player.velocityX = 0;
    }
    
    // Springen - Leertaste oder W
    if ((keys[' '] || keys['w'] || keys['W'] || keys['ArrowUp']) && player.onGround) {
        player.velocityY = -player.jumpPower;
        player.onGround = false;
        player.isJumping = true;
        
        // Jump Partikel
        for (let i = 0; i < 5; i++) {
            createParticle(player.x + 25, player.y + 60, 'rgba(52, 152, 219, 0.7)');
        }
    }
    
    // Schwerkraft
    player.velocityY += player.gravity;
    
    // Position aktualisieren
    player.x += player.velocityX;
    player.y += player.velocityY;
    
    // Kollision mit Plattformen
    player.onGround = false;
    platforms.forEach(platform => {
        if (checkCollision(player, platform)) {
            // Von oben auf Plattform landen
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= platform.y) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.onGround = true;
            }
            // Von unten gegen Plattform stoßen
            else if (player.velocityY < 0 && player.y - player.velocityY >= platform.y + platform.height) {
                player.y = platform.y + platform.height;
                player.velocityY = 0;
            }
        }
    });
    
    // Kollision mit Hindernissen
    obstacles.forEach(obstacle => {
        if (checkCollision(player, obstacle)) {
            // Von links gegen Hindernis
            if (player.velocityX > 0 && player.x + player.width - player.velocityX <= obstacle.x) {
                player.x = obstacle.x - player.width;
                player.velocityX = 0;
            }
            // Von rechts gegen Hindernis
            else if (player.velocityX < 0 && player.x - player.velocityX >= obstacle.x + obstacle.width) {
                player.x = obstacle.x + obstacle.width;
                player.velocityX = 0;
            }
            // Von oben auf Hindernis
            else if (player.velocityY > 0 && player.y + player.height - player.velocityY <= obstacle.y) {
                player.y = obstacle.y - player.height;
                player.velocityY = 0;
                player.onGround = true;
            }
        }
    });
    
    // Grenzen
    if (player.x < 0) player.x = 0;
    if (player.x > LEVEL_WIDTH - player.width) player.x = LEVEL_WIDTH - player.width;
    
    // Kamera folgt Spieler
    camera.x = player.x - canvas.width / 3;
    if (camera.x < 0) camera.x = 0;
    if (camera.x > LEVEL_WIDTH - canvas.width) camera.x = LEVEL_WIDTH - canvas.width;
    
    // Gewinn-Bedingung: Haus erreicht
    if (checkCollision(player, goalHouse)) {
        winGame();
    }
    
    // Fallen
    if (player.y > canvas.height + 100) {
        lives--;
        updateLives();
        resetPlayerPosition();
        if (lives <= 0) {
            endGame();
        }
    }
}

// Gegner-Update
function updateEnemies() {
    enemies.forEach(enemy => {
        if (enemy.hasKnife && enemy.type === 'knife') {
            // Messergegner verfolgen den Spieler
            const distanceToPlayer = player.x - enemy.x;
            
            if (Math.abs(distanceToPlayer) < 800) { // Nur verfolgen wenn in Reichweite
                if (distanceToPlayer > 0) {
                    enemy.velocityX = 2.5; // Schneller wenn sie den Spieler jagen
                } else {
                    enemy.velocityX = -2.5;
                }
            } else if (enemy.x < 0) {
                // Wenn noch nicht im Bild, nach rechts bewegen
                enemy.velocityX = 1.5;
            } else {
                // Normale Bewegung
                if (Math.abs(enemy.velocityX) < 0.1) {
                    enemy.velocityX = 1.5;
                }
            }
        }
        
        enemy.x += enemy.velocityX;
        
        // An Plattformgrenzen umkehren
        let onPlatform = false;
        platforms.forEach(platform => {
            const tolerance = 5;
            if (enemy.y + enemy.height >= platform.y - tolerance && 
                enemy.y + enemy.height <= platform.y + tolerance &&
                enemy.x + enemy.width > platform.x && 
                enemy.x < platform.x + platform.width) {
                onPlatform = true;
                
                // Am Rand der Plattform umkehren
                if (enemy.x <= platform.x + 5 || enemy.x + enemy.width >= platform.x + platform.width - 5) {
                    enemy.velocityX *= -1;
                }
            }
        });
        
        // Kollision mit Spieler
        if (checkCollision(player, enemy)) {
            // Auf Gegner springen
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= enemy.y + 10) {
                player.velocityY = -10;
                
                enemy.x = -1000; // Gegner entfernen
                score += 50;
                updateScore();
                createParticle(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#e67e22');
            } else {
                lives--;
                updateLives();
                createParticle(player.x + player.width / 2, player.y + player.height / 2, '#e74c3c');
                resetPlayerPosition();
                if (lives <= 0) {
                    endGame();
                }
            }
        }
    });
}

// Münzen sammeln
function collectCoins() {
    coins.forEach(coin => {
        if (!coin.collected && checkCollision(player, coin)) {
            coin.collected = true;
            score += 100;
            updateScore();
            
            // Partikel-Effekt beim Sammeln
            createParticle(coin.x + coin.width / 2, coin.y + coin.height / 2, '#ffd700');
        }
    });
}

// Spieler-Position zurücksetzen
function resetPlayerPosition() {
    player.x = 100;
    player.y = 550;
    player.velocityX = 0;
    player.velocityY = 0;
    player.direction = 1;
    camera.x = 0;
    
    // Messergegner zurücksetzen
    enemies.forEach(enemy => {
        if (enemy.hasKnife && enemy.type === 'knife' && enemy.initialX !== undefined) {
            enemy.x = enemy.initialX;
            enemy.y = enemy.initialY;
            enemy.velocityX = 1.5;
        }
    });
}

// Score aktualisieren
function updateScore() {
    document.getElementById('score').textContent = score;
}

// Leben aktualisieren
function updateLives() {
    document.getElementById('lives').textContent = lives;
}

// Spiel beenden
function endGame() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Eroberungs-Sieg
function conquestVictory() {
    gameRunning = false;
    document.getElementById('conquestScore').textContent = score;
    document.getElementById('conquestScreen').style.display = 'flex';
}

// Spiel gewonnen
function winGame() {
    gameRunning = false;
    document.getElementById('winScore').textContent = score;
    document.getElementById('gameWin').classList.remove('hidden');
}

// Spiel neu starten
function restartGame() {
    score = 0;
    lives = 3;
    gameRunning = true;
    
    updateScore();
    updateLives();
    
    resetPlayerPosition();
    
    // Münzen zurücksetzen
    coins.forEach(coin => {
        coin.collected = false;
        coin.rotation = 0;
    });
    
    // Gegner zurücksetzen
    enemies = [
        // Messergegner von links (Wülflingen)
        { x: -100, y: 610, width: 45, height: 55, velocityX: 1.5, color: '#2c3e50', type: 'knife', hasKnife: true, initialX: -100, initialY: 610 },
        { x: -250, y: 610, width: 45, height: 55, velocityX: 1.5, color: '#2c3e50', type: 'knife', hasKnife: true, initialX: -250, initialY: 610 },
        
        // Normale Goombas
        { x: 1400, y: 610, width: 40, height: 40, velocityX: 2, color: '#e67e22', type: 'goomba', hasKnife: false },
        { x: 1600, y: 610, width: 40, height: 40, velocityX: -2, color: '#d35400', type: 'goomba', hasKnife: false },
        { x: 2100, y: 610, width: 40, height: 40, velocityX: 2, color: '#e67e22', type: 'goomba', hasKnife: false },
        { x: 2300, y: 610, width: 40, height: 40, velocityX: -2, color: '#c0392b', type: 'goomba', hasKnife: false },
        { x: 2950, y: 610, width: 40, height: 40, velocityX: 2, color: '#d35400', type: 'goomba', hasKnife: false },
        { x: 3150, y: 610, width: 40, height: 40, velocityX: -2, color: '#e67e22', type: 'goomba', hasKnife: false },
        { x: 3700, y: 610, width: 40, height: 40, velocityX: 2, color: '#c0392b', type: 'goomba', hasKnife: false },
        { x: 3900, y: 610, width: 40, height: 40, velocityX: -2, color: '#d35400', type: 'goomba', hasKnife: false },
        { x: 4500, y: 610, width: 40, height: 40, velocityX: 2, color: '#e67e22', type: 'goomba', hasKnife: false },
        { x: 4700, y: 610, width: 40, height: 40, velocityX: -2, color: '#d35400', type: 'goomba', hasKnife: false },
        
        // Gegner auf Plattformen
        { x: 1250, y: 480, width: 40, height: 40, velocityX: 1.5, color: '#e67e22', type: 'goomba', hasKnife: false },
        { x: 2100, y: 340, width: 40, height: 40, velocityX: 1.5, color: '#c0392b', type: 'goomba', hasKnife: false },
        { x: 3000, y: 310, width: 40, height: 40, velocityX: 1.5, color: '#d35400', type: 'goomba', hasKnife: false }
    ];
    
    particles = [];
    
    document.getElementById('gameOver').classList.add('hidden');
    document.getElementById('gameWin').classList.add('hidden');
    
    gameLoop();
}

// Hauptspiel-Schleife
function gameLoop() {
    if (!gameStarted) return;
    if (!gameRunning) return;
    
    animationFrame++;
    
    // Canvas leeren
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Himmel-Gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0f2027');
    gradient.addColorStop(0.3, '#203a43');
    gradient.addColorStop(0.6, '#2c5364');
    gradient.addColorStop(1, '#4facfe');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Sterne (nur im oberen Bereich)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 80; i++) {
        const starX = (i * 137 + camera.x * 0.05) % canvas.width;
        const starY = (i * 73) % 250;
        const twinkle = Math.sin(animationFrame * 0.05 + i) * 0.5 + 0.5;
        const size = 1 + Math.sin(i) * 0.8;
        ctx.globalAlpha = twinkle;
        
        // Sternform
        ctx.save();
        ctx.translate(starX, starY);
        ctx.rotate(animationFrame * 0.01);
        ctx.fillRect(-size/2, -size/2, size, size);
        ctx.fillRect(-size/4, -size, size/2, size * 2);
        ctx.restore();
    }
    ctx.globalAlpha = 1;
    
    // Parallax-Berge im Hintergrund
    const mountainGradient1 = ctx.createLinearGradient(0, 400, 0, 600);
    mountainGradient1.addColorStop(0, '#1a237e');
    mountainGradient1.addColorStop(1, '#283593');
    ctx.fillStyle = mountainGradient1;
    
    ctx.beginPath();
    for (let i = 0; i < canvas.width + 200; i += 100) {
        const x = i - (camera.x * 0.1) % 200;
        ctx.lineTo(x, 550 - Math.sin(i * 0.01) * 100);
    }
    ctx.lineTo(canvas.width, 700);
    ctx.lineTo(0, 700);
    ctx.closePath();
    ctx.fill();
    
    // Zweite Bergschicht
    const mountainGradient2 = ctx.createLinearGradient(0, 450, 0, 650);
    mountainGradient2.addColorStop(0, '#283593');
    mountainGradient2.addColorStop(1, '#3949ab');
    ctx.fillStyle = mountainGradient2;
    
    ctx.beginPath();
    for (let i = 0; i < canvas.width + 150; i += 80) {
        const x = i - (camera.x * 0.2) % 160;
        ctx.lineTo(x, 580 - Math.sin(i * 0.015 + 50) * 80);
    }
    ctx.lineTo(canvas.width, 700);
    ctx.lineTo(0, 700);
    ctx.closePath();
    ctx.fill();
    
    // Sonne/Mond mit besserem Gradient
    const sunGradient = ctx.createRadialGradient(950, 120, 10, 950, 120, 80);
    sunGradient.addColorStop(0, '#fffacd');
    sunGradient.addColorStop(0.2, '#fff9c4');
    sunGradient.addColorStop(0.5, '#ffd700');
    sunGradient.addColorStop(0.8, '#ffb300');
    sunGradient.addColorStop(1, 'rgba(255, 179, 0, 0)');
    ctx.fillStyle = sunGradient;
    ctx.beginPath();
    ctx.arc(950, 120, 80, 0, Math.PI * 2);
    ctx.fill();
    
    // Sonnen-Strahlen
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.2)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + animationFrame * 0.01;
        ctx.beginPath();
        ctx.moveTo(950 + Math.cos(angle) * 85, 120 + Math.sin(angle) * 85);
        ctx.lineTo(950 + Math.cos(angle) * 110, 120 + Math.sin(angle) * 110);
        ctx.stroke();
    }
    
    // Zeichnen
    drawClouds();
    drawPlatforms();
    drawObstacles();
    drawWuelflingenBuildings();
    drawToessBuilding();
    drawHouse();
    drawCoins();
    drawEnemies();
    drawPlayer();
    drawParticles();
    
    // Updates
    updatePlayer();
    updateEnemies();
    collectCoins();
    updateParticles();
    
    requestAnimationFrame(gameLoop);
}

// Spiel wird durch Intro gestartet - wartet auf Leertaste
