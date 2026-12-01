/**
 * Top-down vehicles for the racing game, drawn with canvas shapes so they point up the road
 * (emoji vehicles are side views, which look like they're driving sideways on a vertical road).
 * Each is drawn centred on (0, 0) with the front facing up.
 */

const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A red Formula-style racing car seen from above. */
export function drawRaceCar(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;

  // Wheels
  ctx.fillStyle = '#111827';
  for (const [x, y, w, h] of [
    [-22, -26, 9, 15],
    [13, -26, 9, 15],
    [-24, 10, 11, 18],
    [13, 10, 11, 18],
  ]) {
    roundRect(ctx, x, y, w, h, 3);
    ctx.fill();
  }
  ctx.shadowColor = 'transparent';

  // Front and rear wings
  ctx.fillStyle = '#1F2937';
  roundRect(ctx, -19, -36, 38, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#B91C1C';
  roundRect(ctx, -18, 27, 36, 8, 3);
  ctx.fill();

  // Body: a pointed nose widening into the side pods
  const body = ctx.createLinearGradient(-14, 0, 14, 0);
  body.addColorStop(0, '#DC2626');
  body.addColorStop(0.5, '#F87171');
  body.addColorStop(1, '#DC2626');
  ctx.fillStyle = body;
  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.quadraticCurveTo(5, -30, 6, -12);
  ctx.lineTo(13, -6);
  ctx.quadraticCurveTo(15, 12, 11, 28);
  ctx.lineTo(-11, 28);
  ctx.quadraticCurveTo(-15, 12, -13, -6);
  ctx.lineTo(-6, -12);
  ctx.quadraticCurveTo(-5, -30, 0, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Racing stripe
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(-1.5, -34, 3, 18);
  ctx.fillRect(-1.5, 14, 3, 12);

  // Cockpit and the driver's yellow helmet
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.ellipse(0, 2, 6.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(0, 4, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(-3.5, 0, 7, 2.5);
  ctx.restore();
}

/** A pink choo-choo train seen from above, puffing smoke, with a teddy riding in the carriage. */
export function drawTrain(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();

  // Carriage behind the engine, with a teddy passenger
  ctx.fillStyle = '#6B21A8';
  ctx.fillRect(-3, 24, 6, 10);
  ctx.fillStyle = '#FDE68A';
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  roundRect(ctx, -16, 32, 32, 40, 7);
  ctx.fill();
  ctx.stroke();
  ctx.font = `22px ${EMOJI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🧸', 0, 52);

  // Wheels peeking out at the sides
  ctx.fillStyle = '#374151';
  for (const y of [-20, -6, 8]) {
    roundRect(ctx, -21, y, 5, 10, 2);
    ctx.fill();
    roundRect(ctx, 16, y, 5, 10, 2);
    ctx.fill();
  }

  // Engine body and the cab at the back
  ctx.fillStyle = '#EC4899';
  ctx.strokeStyle = '#9D174D';
  roundRect(ctx, -17, -32, 34, 58, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#A855F7';
  roundRect(ctx, -17, 4, 34, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#F5D0FE';
  roundRect(ctx, -10, 9, 20, 10, 3);
  ctx.fill();

  // Boiler, steam dome and chimney
  ctx.fillStyle = '#F9A8D4';
  roundRect(ctx, -11, -30, 22, 32, 10);
  ctx.fill();
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(0, -5, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1F2937';
  ctx.beginPath();
  ctx.arc(0, -19, 6, 0, Math.PI * 2);
  ctx.fill();

  // Golden cow-catcher at the front
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(-15, -32);
  ctx.lineTo(15, -32);
  ctx.lineTo(0, -42);
  ctx.closePath();
  ctx.fill();

  // Little puffs of smoke blowing back and off to the side from the chimney
  for (let k = 0; k < 3; k++) {
    const phase = (time * 1.4 + k / 3) % 1;
    ctx.globalAlpha = 0.6 * (1 - phase);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(6 + phase * 22, -22 + phase * 18, 3 + phase * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** A silver rocket pointing up, with a flickering flame. */
export function drawRocket(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();

  // Flame (flickers with time)
  const flicker = 1 + Math.sin(time * 40) * 0.15;
  const flame = ctx.createLinearGradient(0, 22, 0, 22 + 26 * flicker);
  flame.addColorStop(0, '#FDE047');
  flame.addColorStop(0.5, '#F97316');
  flame.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(-9, 22);
  ctx.quadraticCurveTo(0, 22 + 34 * flicker, 9, 22);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#1F2937';
  ctx.lineWidth = 2;

  // Fins
  ctx.fillStyle = '#EF4444';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 10, 4);
    ctx.lineTo(side * 22, 22);
    ctx.lineTo(side * 10, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Body
  const body = ctx.createLinearGradient(-12, 0, 12, 0);
  body.addColorStop(0, '#CBD5E1');
  body.addColorStop(0.5, '#FFFFFF');
  body.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.quadraticCurveTo(15, -20, 12, 22);
  ctx.lineTo(-12, 22);
  ctx.quadraticCurveTo(-15, -20, 0, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red nose cone
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.quadraticCurveTo(9, -30, 10.5, -22);
  ctx.lineTo(-10.5, -22);
  ctx.quadraticCurveTo(-9, -30, 0, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Porthole
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(0, -6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.arc(-2, -8, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
