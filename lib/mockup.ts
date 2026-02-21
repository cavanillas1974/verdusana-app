import { LABEL_QUADS } from './constants';

export async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function compositePackagingMockup(
  canvasEl: HTMLCanvasElement,
  designImageSrc: string,
  bagMockupSrc: string,
  formatId: string
): Promise<void> {
  const ctx = canvasEl.getContext('2d');
  if (!ctx) throw new Error('Cannot get canvas context');

  const W = canvasEl.width;
  const H = canvasEl.height;

  ctx.fillStyle = '#F8FDF9';
  ctx.fillRect(0, 0, W, H);

  const [designImg, bagImg] = await Promise.all([
    loadImage(designImageSrc),
    loadImage(bagMockupSrc).catch(() => null),
  ]);

  const quad = LABEL_QUADS[formatId] || LABEL_QUADS['medium'];
  const labelX = quad.x * W;
  const labelY = quad.y * H;
  const labelW = quad.width * W;
  const labelH = quad.height * H;

  // All our mockup images have opaque (white) backgrounds, so we always
  // draw the bag first, then overlay the label on top.
  const isBagJpg = true; // treat all as opaque

  if (isBagJpg && bagImg) {
    // For opaque JPG mockups: draw bag first, then overlay the design label on top
    ctx.drawImage(bagImg, 0, 0, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(labelX, labelY, labelW, labelH, 8);
    ctx.clip();
    // Blend the label with multiply so it looks printed on the bag
    ctx.globalAlpha = 0.92;
    ctx.drawImage(designImg, labelX, labelY, labelW, labelH);
    ctx.restore();
    ctx.globalAlpha = 1;
  } else {
    // For transparent PNG mockups: draw label first, then bag overlay on top
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(labelX, labelY, labelW, labelH, 8);
    ctx.clip();
    ctx.drawImage(designImg, labelX, labelY, labelW, labelH);
    ctx.restore();
    if (bagImg) {
      ctx.drawImage(bagImg, 0, 0, W, H);
    }
  }
}

export function getCanvasDataUrl(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png');
}
