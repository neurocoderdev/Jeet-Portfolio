import * as THREE from 'three';
import { PortfolioBook } from '../data/portfolio';

function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 165;
}

function drawSubtleLinenWeave(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isLight: boolean,
) {
  ctx.save();
  ctx.strokeStyle = isLight
    ? 'rgba(20, 23, 31, 0.028)'
    : 'rgba(255, 255, 255, 0.032)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 4) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  ctx.strokeStyle = isLight
    ? 'rgba(20, 23, 31, 0.02)'
    : 'rgba(0, 0, 0, 0.06)';
  for (let y = 0; y < height; y += 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function createSpineTexture(book: PortfolioBook): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const light = isLightColor(book.spineColor);

  // Matte book cloth base
  ctx.fillStyle = book.spineColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawSubtleLinenWeave(ctx, canvas.width, canvas.height, light);

  // Soft cylindrical spine shading
  const sideGrad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  sideGrad.addColorStop(0, 'rgba(0,0,0,0.2)');
  sideGrad.addColorStop(0.14, 'rgba(255,255,255,0.08)');
  sideGrad.addColorStop(0.5, 'rgba(255,255,255,0)');
  sideGrad.addColorStop(0.86, 'rgba(0,0,0,0.04)');
  sideGrad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Minimal Swiss hairline rules
  ctx.fillStyle = book.spineAccentColor;
  ctx.globalAlpha = 0.72;
  ctx.fillRect(42, 74, canvas.width - 84, 3);
  ctx.fillRect(42, canvas.height - 96, canvas.width - 84, 3);
  ctx.globalAlpha = 1;

  // Monospace index at top
  ctx.fillStyle = book.spineTextColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 44px "JetBrains Mono", monospace';
  ctx.fillText(book.indexLabel, canvas.width / 2, 134);

  // Vertical rotated sans title
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2 + 12);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = book.spineTextColor;
  ctx.font = '700 66px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(book.shortTitle, 0, 0);
  ctx.restore();

  // Subtle accent dot + year
  ctx.fillStyle = book.spineAccentColor;
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height - 176, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = book.spineTextColor;
  ctx.globalAlpha = 0.78;
  ctx.font = '500 26px "JetBrains Mono", monospace';
  ctx.fillText('2026', canvas.width / 2, canvas.height - 134);
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createCoverTexture(book: PortfolioBook): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const light = isLightColor(book.spineColor);

  // Clean matte hardcover background
  ctx.fillStyle = book.spineColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawSubtleLinenWeave(ctx, canvas.width, canvas.height, light);

  // Crisp left binding spine strip (matches Ref 1 white spine accent)
  ctx.fillStyle = light ? 'rgba(20, 23, 31, 0.1)' : 'rgba(248, 249, 252, 0.92)';
  ctx.fillRect(0, 0, 44, canvas.height);

  // Subtle vertical crease shadow beside binding strip
  const crease = ctx.createLinearGradient(44, 0, 68, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0.22)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(44, 0, 24, canvas.height);

  // Top metadata row
  ctx.fillStyle = book.spineTextColor;
  ctx.globalAlpha = 0.75;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`VOL. ${book.indexLabel}`, 82, 92);
  ctx.textAlign = 'right';
  ctx.fillText('2026', canvas.width - 54, 92);
  ctx.globalAlpha = 1;

  // Fine horizontal divider
  ctx.fillStyle = book.spineTextColor;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(82, 122, canvas.width - 136, 2);
  ctx.globalAlpha = 1;

  // Sculptural serif cover headline
  ctx.textAlign = 'left';
  ctx.fillStyle = book.spineTextColor;
  ctx.font = 'italic 400 84px "Instrument Serif", Georgia, serif';
  ctx.fillText(book.title, 82, 245);

  // Clean subtitle
  ctx.globalAlpha = 0.78;
  ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(book.subtitle, 82, 300);
  ctx.globalAlpha = 1;

  // Minimalist geometric art plate centered on cover
  const artX = 82;
  const artY = 392;
  const artW = canvas.width - 136;
  const artH = 380;

  ctx.fillStyle = light ? 'rgba(20,23,31,0.06)' : 'rgba(255,255,255,0.09)';
  ctx.fillRect(artX, artY, artW, artH);

  // Architectural overlapping circle + hairline composition
  ctx.strokeStyle = book.spineAccentColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(artX + artW / 2, artY + artH / 2, 118, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = book.spineAccentColor;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(artX + artW / 2 + 24, artY + artH / 2 - 14, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Large crisp index numeral inside artwork
  ctx.fillStyle = book.spineColor === '#fbc001' ? '#141416' : light ? '#141416' : '#FFFFFF';
  ctx.font = '600 92px "Instrument Serif", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(book.indexLabel, artX + artW / 2 - 42, artY + artH / 2 + 12);

  // Bottom count & designer signature
  ctx.textAlign = 'left';
  ctx.fillStyle = book.spineTextColor;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  const countLabel =
    book.projects.length > 0
      ? `${String(book.projects.length).padStart(2, '0')} Selected Works`
      : book.tags.join('  ·  ');
  ctx.fillText(countLabel, 82, 864);

  ctx.globalAlpha = 0.65;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('JEET GHOSH  /  KOLKATA', 82, 916);
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createPageEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Clean cool off-white paper block (matches Ref 1 crisp white page stack)
  ctx.fillStyle = '#F0F1F5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let x = 0; x < canvas.width; x += 3) {
    const shade = (x * 13) % 10;
    ctx.fillStyle =
      shade < 4 ? 'rgba(110, 118, 140, 0.16)' : 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(x, 0, 1.4, canvas.height);
  }

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, 'rgba(30,36,56,0.14)');
  grad.addColorStop(0.18, 'rgba(30,36,56,0)');
  grad.addColorStop(0.82, 'rgba(30,36,56,0)');
  grad.addColorStop(1, 'rgba(30,36,56,0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
