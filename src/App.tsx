import { useEffect, useRef, useState, useCallback } from 'react';

// ==================== ЗВУК ====================
class SoundManager {
  private ctx: AudioContext | null = null;

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playCatch() {
    try {
      const ctx = this.getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.05);
      osc.frequency.setValueAtTime(784, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) { /* ignore */ }
  }

  playMiss() {
    try {
      const ctx = this.getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) { /* ignore */ }
  }

  playLevelUp() {
    try {
      const ctx = this.getCtx();
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
        gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.12 + 0.3);
        osc.start(ctx.currentTime + i * 0.12);
        osc.stop(ctx.currentTime + i * 0.12 + 0.3);
      });
    } catch (e) { /* ignore */ }
  }

  playGameOver() {
    try {
      const ctx = this.getCtx();
      const notes = [400, 350, 300, 200];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.2);
        gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.2 + 0.4);
        osc.start(ctx.currentTime + i * 0.2);
        osc.stop(ctx.currentTime + i * 0.2 + 0.4);
      });
    } catch (e) { /* ignore */ }
  }

  playVictory() {
    try {
      const ctx = this.getCtx();
      const notes = [523, 659, 784, 659, 784, 1047];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
        gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.3);
        osc.start(ctx.currentTime + i * 0.15);
        osc.stop(ctx.currentTime + i * 0.15 + 0.3);
      });
    } catch (e) { /* ignore */ }
  }

  playCombo() {
    try {
      const ctx = this.getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) { /* ignore */ }
  }
}

const soundManager = new SoundManager();

// ==================== ТИПЫ ====================
type AnimalType = 'fish' | 'mouse' | 'lizard' | 'sparrow';

interface Animal {
  x: number;
  y: number;
  type: AnimalType;
  speed: number;
  width: number;
  height: number;
  animFrame: number;
  direction: number; // -1 left, 1 right
  caught: boolean;
  catchAnim: number;
  wobble: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface GameState {
  level: number;
  score: number;
  lives: number;
  caught: number;
  target: number;
  gameStatus: 'menu' | 'playing' | 'levelComplete' | 'gameOver' | 'victory';
  animals: Animal[];
  particles: Particle[];
  catX: number;
  catY: number;
  catDirection: number;
  catAnimFrame: number;
  catMoving: boolean;
  spawnTimer: number;
  bgHue: number;
  comboCount: number;
  comboTimer: number;
  shakeTimer: number;
  levelTransitionTimer: number;
}

// ==================== КОНФИГУРАЦИЯ УРОВНЕЙ ====================
const LEVEL_CONFIG = [
  { level: 1, animals: ['fish'] as AnimalType[], baseSpeed: 1.2, spawnRate: 90, target: 8 },
  { level: 2, animals: ['fish', 'mouse'] as AnimalType[], baseSpeed: 1.5, spawnRate: 75, target: 10 },
  { level: 3, animals: ['fish', 'mouse'] as AnimalType[], baseSpeed: 1.8, spawnRate: 65, target: 12 },
  { level: 4, animals: ['fish', 'mouse', 'lizard'] as AnimalType[], baseSpeed: 2.0, spawnRate: 58, target: 14 },
  { level: 5, animals: ['fish', 'mouse', 'lizard', 'sparrow'] as AnimalType[], baseSpeed: 2.3, spawnRate: 52, target: 16 },
  { level: 6, animals: ['fish', 'mouse', 'lizard', 'sparrow'] as AnimalType[], baseSpeed: 2.6, spawnRate: 46, target: 18 },
  { level: 7, animals: ['fish', 'mouse', 'lizard', 'sparrow'] as AnimalType[], baseSpeed: 3.0, spawnRate: 40, target: 20 },
  { level: 8, animals: ['fish', 'mouse', 'lizard', 'sparrow'] as AnimalType[], baseSpeed: 3.4, spawnRate: 35, target: 22 },
  { level: 9, animals: ['fish', 'mouse', 'lizard', 'sparrow'] as AnimalType[], baseSpeed: 3.8, spawnRate: 30, target: 25 },
];

// ==================== ЦВЕТА ФОНА ====================
function getBackgroundColors(level: number): [string, string] {
  const colors: [string, string][] = [
    ['#FFB6C1', '#FF9AAF'],  // 1 - светло-розовый
    ['#FF9EAF', '#FF7F95'],  // 2
    ['#FF8DA0', '#FF6B82'],  // 3
    ['#FF7B92', '#FF5570'],  // 4
    ['#FF6984', '#FF4060'],  // 5
    ['#FF5777', '#FF2B50'],  // 6
    ['#FF456A', '#FF1540'],  // 7
    ['#FF335D', '#EE0030'],  // 8
    ['#FF2150', '#CC0020'],  // 9 - красный
  ];
  return colors[level - 1] || colors[0];
}

// ==================== РИСОВАНИЕ КОТА ====================
function drawCat(ctx: CanvasRenderingContext2D, x: number, y: number, direction: number, animFrame: number, moving: boolean, scale: number = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction, 1);
  ctx.scale(scale, scale);

  const legOffset = moving ? Math.sin(animFrame * 0.3) * 5 : 0;
  const tailWag = Math.sin(animFrame * 0.1) * 15;
  const bodyBounce = moving ? Math.sin(animFrame * 0.3) * 2 : 0;

  // Хвост
  ctx.save();
  ctx.translate(-30, -25 + bodyBounce);
  ctx.rotate((tailWag * Math.PI) / 180);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-15, -20, -10, -40);
  ctx.quadraticCurveTo(-5, -50, 0, -45);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#FF8C00';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Тело
  ctx.beginPath();
  ctx.ellipse(0, -15 + bodyBounce, 25, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FF8C00';
  ctx.fill();
  ctx.strokeStyle = '#E07000';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Полоски на теле
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 10 - 3, -28 + bodyBounce);
    ctx.lineTo(i * 10 + 3, -2 + bodyBounce);
    ctx.strokeStyle = '#CC6600';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Лапы задние
  ctx.beginPath();
  ctx.ellipse(-12, 2 + legOffset, 6, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FF8C00';
  ctx.fill();
  ctx.strokeStyle = '#E07000';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(12, 2 - legOffset, 6, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FF8C00';
  ctx.fill();
  ctx.strokeStyle = '#E07000';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Голова
  ctx.beginPath();
  ctx.ellipse(15, -30 + bodyBounce, 18, 16, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FF8C00';
  ctx.fill();
  ctx.strokeStyle = '#E07000';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Уши
  ctx.beginPath();
  ctx.moveTo(8, -42 + bodyBounce);
  ctx.lineTo(4, -55 + bodyBounce);
  ctx.lineTo(14, -44 + bodyBounce);
  ctx.fillStyle = '#FF8C00';
  ctx.fill();
  ctx.strokeStyle = '#E07000';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Внутреннее ухо
  ctx.beginPath();
  ctx.moveTo(9, -43 + bodyBounce);
  ctx.lineTo(6, -52 + bodyBounce);
  ctx.lineTo(13, -44 + bodyBounce);
  ctx.fillStyle = '#FFB6C1';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(22, -42 + bodyBounce);
  ctx.lineTo(26, -55 + bodyBounce);
  ctx.lineTo(18, -44 + bodyBounce);
  ctx.fillStyle = '#FF8C00';
  ctx.fill();
  ctx.strokeStyle = '#E07000';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(21, -43 + bodyBounce);
  ctx.lineTo(24, -52 + bodyBounce);
  ctx.lineTo(19, -44 + bodyBounce);
  ctx.fillStyle = '#FFB6C1';
  ctx.fill();

  // Глаза
  const eyeBlink = Math.sin(animFrame * 0.05) > 0.95;
  if (eyeBlink) {
    ctx.beginPath();
    ctx.moveTo(10, -32 + bodyBounce);
    ctx.lineTo(16, -32 + bodyBounce);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, -32 + bodyBounce);
    ctx.lineTo(26, -32 + bodyBounce);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(13, -32 + bodyBounce, 4, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#90EE90';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(13, -32 + bodyBounce, 2, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#333';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(23, -32 + bodyBounce, 4, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#90EE90';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(23, -32 + bodyBounce, 2, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#333';
    ctx.fill();
  }

  // Нос
  ctx.beginPath();
  ctx.ellipse(18, -25 + bodyBounce, 3, 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FF69B4';
  ctx.fill();

  // Рот
  ctx.beginPath();
  ctx.moveTo(18, -23 + bodyBounce);
  ctx.quadraticCurveTo(14, -19 + bodyBounce, 12, -21 + bodyBounce);
  ctx.moveTo(18, -23 + bodyBounce);
  ctx.quadraticCurveTo(22, -19 + bodyBounce, 24, -21 + bodyBounce);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Усы
  ctx.beginPath();
  ctx.moveTo(8, -25 + bodyBounce);
  ctx.lineTo(-5, -28 + bodyBounce);
  ctx.moveTo(8, -23 + bodyBounce);
  ctx.lineTo(-5, -23 + bodyBounce);
  ctx.moveTo(28, -25 + bodyBounce);
  ctx.lineTo(40, -28 + bodyBounce);
  ctx.moveTo(28, -23 + bodyBounce);
  ctx.lineTo(40, -23 + bodyBounce);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

// ==================== РИСОВАНИЕ РЫБКИ ====================
function drawFish(ctx: CanvasRenderingContext2D, x: number, y: number, animFrame: number, scale: number = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const tailWag = Math.sin(animFrame * 0.2) * 10;
  const bodyWobble = Math.sin(animFrame * 0.15) * 2;

  // Тело
  ctx.beginPath();
  ctx.ellipse(0, bodyWobble, 18, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4FC3F7';
  ctx.fill();
  ctx.strokeStyle = '#0288D1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Хвост
  ctx.save();
  ctx.translate(-18, bodyWobble);
  ctx.rotate((tailWag * Math.PI) / 180);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-12, -8);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.fillStyle = '#29B6F6';
  ctx.fill();
  ctx.restore();

  // Плавник верхний
  ctx.beginPath();
  ctx.moveTo(-5, -10 + bodyWobble);
  ctx.quadraticCurveTo(0, -18 + bodyWobble, 5, -10 + bodyWobble);
  ctx.fillStyle = '#29B6F6';
  ctx.fill();

  // Чешуйки
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-5 + i * 7, bodyWobble, 4, 0, Math.PI, true);
    ctx.strokeStyle = '#0288D1';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // Глаз
  ctx.beginPath();
  ctx.arc(10, -2 + bodyWobble, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'white';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(11, -2 + bodyWobble, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#333';
  ctx.fill();

  ctx.restore();
}

// ==================== РИСОВАНИЕ МЫШИ ====================
function drawMouse(ctx: CanvasRenderingContext2D, x: number, y: number, animFrame: number, scale: number = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const tailWag = Math.sin(animFrame * 0.15) * 12;
  const legMove = Math.sin(animFrame * 0.25) * 3;

  // Хвост
  ctx.beginPath();
  ctx.moveTo(-12, 5);
  ctx.quadraticCurveTo(-25, 5 + tailWag, -35, -5 + tailWag * 0.5);
  ctx.strokeStyle = '#FFB6C1';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Тело
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#9E9E9E';
  ctx.fill();
  ctx.strokeStyle = '#757575';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Лапки
  ctx.beginPath();
  ctx.ellipse(-6, 9 + legMove, 3, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFB6C1';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, 9 - legMove, 3, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFB6C1';
  ctx.fill();

  // Голова
  ctx.beginPath();
  ctx.ellipse(12, -2, 10, 8, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#9E9E9E';
  ctx.fill();
  ctx.strokeStyle = '#757575';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Уши
  ctx.beginPath();
  ctx.ellipse(8, -10, 6, 7, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#9E9E9E';
  ctx.fill();
  ctx.strokeStyle = '#757575';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(8, -10, 4, 5, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#FFB6C1';
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(16, -9, 6, 7, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#9E9E9E';
  ctx.fill();
  ctx.strokeStyle = '#757575';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(16, -9, 4, 5, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#FFB6C1';
  ctx.fill();

  // Глаза
  ctx.beginPath();
  ctx.arc(14, -3, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = '#333';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(14.5, -3.5, 1, 0, Math.PI * 2);
  ctx.fillStyle = 'white';
  ctx.fill();

  // Нос
  ctx.beginPath();
  ctx.arc(21, -1, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#FF69B4';
  ctx.fill();

  // Усы
  ctx.beginPath();
  ctx.moveTo(19, 0);
  ctx.lineTo(27, -3);
  ctx.moveTo(19, 1);
  ctx.lineTo(27, 2);
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.restore();
}

// ==================== РИСОВАНИЕ ЯЩЕРИЦЫ ====================
function drawLizard(ctx: CanvasRenderingContext2D, x: number, y: number, animFrame: number, scale: number = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const legMove = Math.sin(animFrame * 0.2) * 5;
  const tailWag = Math.sin(animFrame * 0.12) * 8;
  const bodyWave = Math.sin(animFrame * 0.1) * 2;

  // Хвост
  ctx.beginPath();
  ctx.moveTo(-15, bodyWave);
  ctx.quadraticCurveTo(-25, tailWag, -35, tailWag * 1.5);
  ctx.quadraticCurveTo(-42, tailWag * 2, -45, tailWag);
  ctx.strokeStyle = '#66BB6A';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#43A047';
  ctx.stroke();

  // Тело
  ctx.beginPath();
  ctx.ellipse(0, bodyWave, 16, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#66BB6A';
  ctx.fill();
  ctx.strokeStyle = '#43A047';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Пятна на теле
  ctx.beginPath();
  ctx.arc(-5, -2 + bodyWave, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#43A047';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(5, 2 + bodyWave, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Лапы
  // Передние
  ctx.save();
  ctx.translate(10, 6 + bodyWave);
  ctx.rotate((legMove * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 4, 3, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#66BB6A';
  ctx.fill();
  // Пальцы
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 2, 8);
    ctx.lineTo(i * 3, 11);
    ctx.strokeStyle = '#43A047';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(10, -6 + bodyWave);
  ctx.rotate((-legMove * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, -4, 3, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#66BB6A';
  ctx.fill();
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 2, -8);
    ctx.lineTo(i * 3, -11);
    ctx.strokeStyle = '#43A047';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();

  // Задние лапы
  ctx.save();
  ctx.translate(-8, 6 + bodyWave);
  ctx.rotate((-legMove * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 4, 3, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#66BB6A';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(-8, -6 + bodyWave);
  ctx.rotate((legMove * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, -4, 3, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#66BB6A';
  ctx.fill();
  ctx.restore();

  // Голова
  ctx.beginPath();
  ctx.ellipse(18, bodyWave, 10, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#66BB6A';
  ctx.fill();
  ctx.strokeStyle = '#43A047';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Глаза
  ctx.beginPath();
  ctx.arc(20, -4 + bodyWave, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#FFEB3B';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(20, -4 + bodyWave, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#333';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(20, 4 + bodyWave, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#FFEB3B';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(20, 4 + bodyWave, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#333';
  ctx.fill();

  ctx.restore();
}

// ==================== РИСОВАНИЕ ВОРОБЬЯ ====================
function drawSparrow(ctx: CanvasRenderingContext2D, x: number, y: number, animFrame: number, scale: number = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const wingFlap = Math.sin(animFrame * 0.3) * 20;
  const bodyBob = Math.sin(animFrame * 0.15) * 2;

  // Крылья
  ctx.save();
  ctx.translate(-3, -5 + bodyBob);
  ctx.rotate((wingFlap * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(-8, 0, 12, 5, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#8D6E63';
  ctx.fill();
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(3, -5 + bodyBob);
  ctx.rotate((-wingFlap * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(8, 0, 12, 5, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#8D6E63';
  ctx.fill();
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Тело
  ctx.beginPath();
  ctx.ellipse(0, bodyBob, 12, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#A1887F';
  ctx.fill();
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Грудка
  ctx.beginPath();
  ctx.ellipse(0, 3 + bodyBob, 7, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#D7CCC8';
  ctx.fill();

  // Хвост
  ctx.beginPath();
  ctx.moveTo(-10, 5 + bodyBob);
  ctx.lineTo(-18, 10 + bodyBob);
  ctx.lineTo(-16, 5 + bodyBob);
  ctx.lineTo(-18, 0 + bodyBob);
  ctx.closePath();
  ctx.fillStyle = '#6D4C41';
  ctx.fill();

  // Голова
  ctx.beginPath();
  ctx.arc(5, -10 + bodyBob, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#795548';
  ctx.fill();
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Шапочка
  ctx.beginPath();
  ctx.arc(5, -12 + bodyBob, 7, Math.PI, 0, false);
  ctx.fillStyle = '#5D4037';
  ctx.fill();

  // Глаз
  ctx.beginPath();
  ctx.arc(8, -11 + bodyBob, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = 'white';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(8.5, -11 + bodyBob, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#333';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(9, -11.5 + bodyBob, 0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'white';
  ctx.fill();

  // Клюв
  ctx.beginPath();
  ctx.moveTo(12, -10 + bodyBob);
  ctx.lineTo(17, -9 + bodyBob);
  ctx.lineTo(12, -8 + bodyBob);
  ctx.closePath();
  ctx.fillStyle = '#FF8F00';
  ctx.fill();

  // Лапки
  ctx.beginPath();
  ctx.moveTo(-3, 10 + bodyBob);
  ctx.lineTo(-3, 15 + bodyBob);
  ctx.moveTo(-3, 15 + bodyBob);
  ctx.lineTo(-6, 17 + bodyBob);
  ctx.moveTo(-3, 15 + bodyBob);
  ctx.lineTo(0, 17 + bodyBob);
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(3, 10 + bodyBob);
  ctx.lineTo(3, 15 + bodyBob);
  ctx.moveTo(3, 15 + bodyBob);
  ctx.lineTo(0, 17 + bodyBob);
  ctx.moveTo(3, 15 + bodyBob);
  ctx.lineTo(6, 17 + bodyBob);
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

// ==================== РИСОВАНИЕ ЖИВОТНОГО ====================
function drawAnimal(ctx: CanvasRenderingContext2D, animal: Animal) {
  if (animal.caught) {
    ctx.globalAlpha = 1 - animal.catchAnim / 30;
    ctx.save();
    ctx.translate(animal.x, animal.y);
    ctx.scale(1 + animal.catchAnim * 0.03, 1 + animal.catchAnim * 0.03);
    ctx.translate(-animal.x, -animal.y);
  }

  switch (animal.type) {
    case 'fish':
      drawFish(ctx, animal.x, animal.y, animal.animFrame);
      break;
    case 'mouse':
      ctx.save();
      ctx.translate(animal.x, animal.y);
      ctx.scale(animal.direction, 1);
      ctx.translate(-animal.x, -animal.y);
      drawMouse(ctx, animal.x, animal.y, animal.animFrame);
      ctx.restore();
      break;
    case 'lizard':
      ctx.save();
      ctx.translate(animal.x, animal.y);
      ctx.scale(animal.direction, 1);
      ctx.translate(-animal.x, -animal.y);
      drawLizard(ctx, animal.x, animal.y, animal.animFrame);
      ctx.restore();
      break;
    case 'sparrow':
      drawSparrow(ctx, animal.x, animal.y, animal.animFrame);
      break;
  }

  if (animal.caught) {
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

// ==================== ОСНОВНОЙ КОМПОНЕНТ ====================
export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameStateRef = useRef<GameState>({
    level: 1,
    score: 0,
    lives: 3,
    caught: 0,
    target: LEVEL_CONFIG[0].target,
    gameStatus: 'menu',
    animals: [],
    particles: [],
    catX: 0,
    catY: 0,
    catDirection: 1,
    catAnimFrame: 0,
    catMoving: false,
    spawnTimer: 0,
    bgHue: 0,
    comboCount: 0,
    comboTimer: 0,
    shakeTimer: 0,
    levelTransitionTimer: 0,
  });
  const keysRef = useRef<Set<string>>(new Set());
  const touchRef = useRef<{ active: boolean; x: number }>({ active: false, x: 0 });
  const animFrameRef = useRef<number>(0);
  const [uiState, setUiState] = useState({
    gameStatus: 'menu' as GameState['gameStatus'],
    level: 1,
    score: 0,
    lives: 3,
    caught: 0,
    target: 8,
    comboCount: 0,
  });

  // Инициализация Яндекс SDK
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://yandex.ru/games/sdk/v2';
    script.async = true;
    document.head.appendChild(script);
  }, []);

  const initLevel = useCallback((level: number) => {
    const gs = gameStateRef.current;
    const config = LEVEL_CONFIG[level - 1];
    gs.level = level;
    gs.caught = 0;
    gs.target = config.target;
    gs.animals = [];
    gs.particles = [];
    gs.spawnTimer = 0;
    gs.comboCount = 0;
    gs.comboTimer = 0;
    gs.gameStatus = 'playing';
    gs.levelTransitionTimer = 0;
    
    const canvas = canvasRef.current;
    if (canvas) {
      gs.catX = canvas.width / 2;
      gs.catY = canvas.height - 60;
    }

    setUiState({
      gameStatus: 'playing',
      level,
      score: gs.score,
      lives: gs.lives,
      caught: 0,
      target: config.target,
      comboCount: 0,
    });

    // Notify Yandex Games
    try {
      const ysdk = (window as any).YaGames;
      if (ysdk) {
        ysdk.then((sdk: any) => {
          sdk.gameplay?.start?.();
        });
      }
    } catch (e) { /* ignore */ }
  }, []);

  const startGame = useCallback(() => {
    const gs = gameStateRef.current;
    gs.score = 0;
    gs.lives = 3;
    initLevel(1);
  }, [initLevel]);

  const spawnAnimal = useCallback(() => {
    const gs = gameStateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const config = LEVEL_CONFIG[gs.level - 1];
    const type = config.animals[Math.floor(Math.random() * config.animals.length)];
    const direction = Math.random() > 0.5 ? 1 : -1;

    let x: number, y: number, speed: number;
    const speedVariation = 0.7 + Math.random() * 0.6;

    if (type === 'sparrow') {
      // Воробьи летят сверху с боковым движением
      x = Math.random() * (canvas.width - 60) + 30;
      y = -30;
      speed = config.baseSpeed * speedVariation * 0.8;
    } else {
      x = Math.random() * (canvas.width - 60) + 30;
      y = -30;
      speed = config.baseSpeed * speedVariation;
    }

    gs.animals.push({
      x,
      y,
      type,
      speed,
      width: 40,
      height: 30,
      animFrame: Math.random() * 100,
      direction,
      caught: false,
      catchAnim: 0,
      wobble: Math.random() * Math.PI * 2,
    });
  }, []);

  const addParticles = useCallback((x: number, y: number, color: string, count: number) => {
    const gs = gameStateRef.current;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 2 + Math.random() * 3;
      gs.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 30 + Math.random() * 20,
        maxLife: 50,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }, []);

  // Игровой цикл
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = Math.min(window.innerWidth, 480);
      canvas.height = Math.min(window.innerHeight, 800);
      const gs = gameStateRef.current;
      gs.catY = canvas.height - 60;
      if (gs.catX === 0) gs.catX = canvas.width / 2;
    };
    resize();
    window.addEventListener('resize', resize);

    const gameLoop = () => {
      const gs = gameStateRef.current;
      const config = gs.gameStatus === 'playing' ? LEVEL_CONFIG[gs.level - 1] : null;

      // Обновление
      if (gs.gameStatus === 'playing' && config) {
        // Движение кота
        const moveSpeed = 5;
        gs.catMoving = false;

        if (keysRef.current.has('ArrowLeft') || keysRef.current.has('a')) {
          gs.catX -= moveSpeed;
          gs.catDirection = -1;
          gs.catMoving = true;
        }
        if (keysRef.current.has('ArrowRight') || keysRef.current.has('d')) {
          gs.catX += moveSpeed;
          gs.catDirection = 1;
          gs.catMoving = true;
        }

        // Тач управление
        if (touchRef.current.active) {
          const targetX = touchRef.current.x;
          const diff = targetX - gs.catX;
          if (Math.abs(diff) > 5) {
            gs.catX += Math.sign(diff) * Math.min(Math.abs(diff) * 0.15, moveSpeed);
            gs.catDirection = diff > 0 ? 1 : -1;
            gs.catMoving = true;
          }
        }

        // Ограничение позиции кота
        gs.catX = Math.max(30, Math.min(canvas.width - 30, gs.catX));

        // Анимация кота
        if (gs.catMoving) {
          gs.catAnimFrame++;
        }

        // Спавн животных
        gs.spawnTimer++;
        if (gs.spawnTimer >= config.spawnRate) {
          gs.spawnTimer = 0;
          spawnAnimal();
        }

        // Обновление животных
        for (let i = gs.animals.length - 1; i >= 0; i--) {
          const animal = gs.animals[i];
          animal.animFrame++;

          if (animal.caught) {
            animal.catchAnim++;
            if (animal.catchAnim > 30) {
              gs.animals.splice(i, 1);
            }
            continue;
          }

          // Движение
          animal.y += animal.speed;
          animal.wobble += 0.05;

          if (animal.type === 'sparrow') {
            // Воробьи летят зигзагом
            animal.x += Math.sin(animal.wobble) * 2 * animal.direction;
          } else if (animal.type === 'fish') {
            // Рыбки покачиваются
            animal.x += Math.sin(animal.wobble) * 1;
          } else if (animal.type === 'lizard') {
            // Ящерицы двигаются быстрее горизонтально
            animal.x += Math.sin(animal.wobble * 2) * 1.5;
          }

          // Проверка ловли
          const catHitbox = { x: gs.catX, y: gs.catY - 20, w: 50, h: 40 };
          const animalHitbox = { x: animal.x, y: animal.y, w: animal.width, h: animal.height };

          if (
            Math.abs(catHitbox.x - animalHitbox.x) < (catHitbox.w + animalHitbox.w) / 2 &&
            Math.abs(catHitbox.y - animalHitbox.y) < (catHitbox.h + animalHitbox.h) / 2
          ) {
            // Поймал!
            animal.caught = true;
            gs.caught++;
            gs.comboCount++;
            gs.comboTimer = 60;
            
            // Звук
            if (gs.comboCount > 1) {
              soundManager.playCombo();
            } else {
              soundManager.playCatch();
            }

            const points = 10 * Math.min(gs.comboCount, 5);
            gs.score += points;

            const colors: Record<AnimalType, string> = {
              fish: '#4FC3F7',
              mouse: '#9E9E9E',
              lizard: '#66BB6A',
              sparrow: '#8D6E63',
            };
            addParticles(animal.x, animal.y, colors[animal.type], 8);

            // Проверка завершения уровня
            if (gs.caught >= gs.target) {
              if (gs.level >= 9) {
                gs.gameStatus = 'victory';
                soundManager.playVictory();
                setUiState(prev => ({ ...prev, gameStatus: 'victory', score: gs.score }));
                try {
                  const ysdk = (window as any).YaGames;
                  if (ysdk) {
                    ysdk.then((sdk: any) => {
                      sdk.gameplay?.stop?.();
                    });
                  }
                } catch (e) { /* ignore */ }
              } else {
                gs.gameStatus = 'levelComplete';
                gs.levelTransitionTimer = 120;
                soundManager.playLevelUp();
                setUiState(prev => ({ ...prev, gameStatus: 'levelComplete', caught: gs.caught, score: gs.score }));
              }
            }

            setUiState(prev => ({
              ...prev,
              score: gs.score,
              caught: gs.caught,
              comboCount: gs.comboCount,
            }));
          }

          // Пропущено
          if (animal.y > canvas.height + 30) {
            gs.animals.splice(i, 1);
            gs.lives--;
            gs.shakeTimer = 15;
            gs.comboCount = 0;
            soundManager.playMiss();

            setUiState(prev => ({ ...prev, lives: gs.lives, comboCount: 0 }));

            if (gs.lives <= 0) {
              gs.gameStatus = 'gameOver';
              soundManager.playGameOver();
              setUiState(prev => ({ ...prev, gameStatus: 'gameOver' }));
              try {
                const ysdk = (window as any).YaGames;
                if (ysdk) {
                  ysdk.then((sdk: any) => {
                    sdk.gameplay?.stop?.();
                  });
                }
              } catch (e) { /* ignore */ }
            }
          }
        }

        // Комбо таймер
        if (gs.comboTimer > 0) {
          gs.comboTimer--;
          if (gs.comboTimer <= 0) {
            gs.comboCount = 0;
            setUiState(prev => ({ ...prev, comboCount: 0 }));
          }
        }

        // Переход на следующий уровень
        if (gs.gameStatus === 'levelComplete') {
          gs.levelTransitionTimer--;
          if (gs.levelTransitionTimer <= 0) {
            initLevel(gs.level + 1);
          }
        }
      }

      // Обновление частиц
      for (let i = gs.particles.length - 1; i >= 0; i--) {
        const p = gs.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        p.life--;
        if (p.life <= 0) {
          gs.particles.splice(i, 1);
        }
      }

      // Тряска
      if (gs.shakeTimer > 0) gs.shakeTimer--;

      // ==================== РЕНДЕР ====================
      ctx.save();

      // Тряска экрана
      if (gs.shakeTimer > 0) {
        const shakeX = (Math.random() - 0.5) * gs.shakeTimer;
        const shakeY = (Math.random() - 0.5) * gs.shakeTimer;
        ctx.translate(shakeX, shakeY);
      }

      // Фон
      const [bgTop, bgBottom] = getBackgroundColors(gs.level || 1);
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, bgTop);
      gradient.addColorStop(1, bgBottom);
      ctx.fillStyle = gradient;
      ctx.fillRect(-10, -10, canvas.width + 20, canvas.height + 20);

      // Декоративные элементы фона
      if (gs.gameStatus === 'playing' || gs.gameStatus === 'levelComplete') {
        // Облака / декор
        ctx.globalAlpha = 0.15;
        for (let i = 0; i < 5; i++) {
          const cx = ((i * 120 + gs.catAnimFrame * 0.2) % (canvas.width + 100)) - 50;
          const cy = 50 + i * 80;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 40, 20, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'white';
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(cx + 25, cy - 5, 30, 15, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Земля
        ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
        ctx.fillRect(0, canvas.height - 30, canvas.width, 30);
        ctx.fillStyle = 'rgba(34, 139, 34, 0.4)';
        ctx.fillRect(0, canvas.height - 35, canvas.width, 8);
      }

      // Животные
      for (const animal of gs.animals) {
        drawAnimal(ctx, animal);
      }

      // Кот
      if (gs.gameStatus === 'playing' || gs.gameStatus === 'levelComplete') {
        drawCat(ctx, gs.catX, gs.catY, gs.catDirection, gs.catAnimFrame, gs.catMoving);
      }

      // Частицы
      for (const p of gs.particles) {
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Комбо текст
      if (gs.comboCount > 1 && gs.comboTimer > 0) {
        ctx.save();
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        const comboText = `КОМБО x${gs.comboCount}!`;
        ctx.strokeText(comboText, canvas.width / 2, canvas.height / 2 - 50);
        ctx.fillText(comboText, canvas.width / 2, canvas.height / 2 - 50);
        ctx.restore();
      }

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [spawnAnimal, addParticles, initLevel]);

  // Обработка клавиш
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Обработка тач
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getTouchX = (e: TouchEvent | React.TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const touch = 'touches' in e ? e.touches[0] : (e as any).changedTouches[0];
      return touch.clientX - rect.left;
    };

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      touchRef.current = { active: true, x: getTouchX(e) };
    };
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      touchRef.current.x = getTouchX(e);
    };
    const handleTouchEnd = () => {
      touchRef.current.active = false;
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  // Обработка мыши
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let mouseDown = false;

    const handleMouseDown = (e: MouseEvent) => {
      mouseDown = true;
      const rect = canvas.getBoundingClientRect();
      touchRef.current = { active: true, x: e.clientX - rect.left };
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (mouseDown) {
        const rect = canvas.getBoundingClientRect();
        touchRef.current.x = e.clientX - rect.left;
      }
    };
    const handleMouseUp = () => {
      mouseDown = false;
      touchRef.current.active = false;
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const { gameStatus, level, score, lives, caught, target, comboCount } = uiState;

  return (
    <div className="game-container">
      <canvas ref={canvasRef} className="game-canvas" />
      
      {/* HUD */}
      {(gameStatus === 'playing' || gameStatus === 'levelComplete') && (
        <div className="hud">
          <div className="hud-row">
            <div className="hud-item">
              <span className="hud-label">Уровень</span>
              <span className="hud-value">{level}/9</span>
            </div>
            <div className="hud-item">
              <span className="hud-label">Очки</span>
              <span className="hud-value">{score}</span>
            </div>
            <div className="hud-item">
              <span className="hud-label">Жизни</span>
              <span className="hud-value">{'❤️'.repeat(Math.max(0, lives))}</span>
            </div>
          </div>
          <div className="hud-progress">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${(caught / target) * 100}%` }}
              />
            </div>
            <span className="progress-text">{caught}/{target}</span>
          </div>
          {comboCount > 1 && (
            <div className="combo-badge">
              🔥 x{comboCount}
            </div>
          )}
        </div>
      )}

      {/* Меню */}
      {gameStatus === 'menu' && (
        <div className="overlay">
          <div className="menu-card">
            <div className="game-title">
              <span className="title-emoji">🐱</span>
              <h1>Котофей</h1>
              <span className="title-sub">Весёлая охота!</span>
            </div>
            <div className="menu-animals">
              <span>🐟</span>
              <span>🐭</span>
              <span>🦎</span>
              <span>🐦</span>
            </div>
            <p className="menu-desc">
              Помоги коту поймать добычу!<br/>
              Лови рыбок, мышей, ящериц и воробьёв!<br/>
              Пройди все 9 уровней!
            </p>
            <div className="menu-controls">
              <p>📱 Касание / ← → для управления</p>
            </div>
            <button className="btn-play" onClick={startGame}>
              ▶ Играть!
            </button>
          </div>
        </div>
      )}

      {/* Конец уровня */}
      {gameStatus === 'levelComplete' && (
        <div className="overlay overlay-transparent">
          <div className="level-complete-card">
            <h2>🎉 Уровень {level} пройден!</h2>
            <p>Очки: {score}</p>
            <p className="next-level-text">Следующий уровень...</p>
          </div>
        </div>
      )}

      {/* Конец игры */}
      {gameStatus === 'gameOver' && (
        <div className="overlay">
          <div className="menu-card game-over-card">
            <h2>😿 Игра окончена!</h2>
            <p className="final-score">Очки: {score}</p>
            <p>Уровень: {level}/9</p>
            <button className="btn-play" onClick={startGame}>
              🔄 Играть снова
            </button>
          </div>
        </div>
      )}

      {/* Победа */}
      {gameStatus === 'victory' && (
        <div className="overlay">
          <div className="menu-card victory-card">
            <div className="victory-emoji">🏆</div>
            <h2>Поздравляем!</h2>
            <p className="victory-text">Котофей — мастер охоты!</p>
            <p className="final-score">Итого очков: {score}</p>
            <div className="victory-stars">⭐⭐⭐</div>
            <button className="btn-play" onClick={startGame}>
              🔄 Играть снова
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
