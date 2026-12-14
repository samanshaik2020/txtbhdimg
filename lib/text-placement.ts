// A small alpha map is enough to find open space without reading the full photo on each edit.
const GRID = 48;

export function readSubjectMask(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = GRID;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(image, 0, 0, GRID, GRID);
  const { data } = context.getImageData(0, 0, GRID, GRID);
  const alpha = new Uint8Array(GRID * GRID);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
  // An entirely opaque cutout would cover every possible text position.
  return alpha.some(value => value < 128) ? alpha : null;
}

type Size = { width: number; height: number };
type Point = { x: number; y: number };
export type TextBounds = Size & Point;

export function findClearPosition(
  mask: Uint8Array | null,
  image: Size,
  text: TextBounds,
  earlier: TextBounds[] = [],
): Point | null {
  const width = Math.min(text.width, image.width);
  const height = Math.min(text.height, image.height);
  if (!width || !height) return null;

  // Sample inside the text box, allowing partial overlap for the behind-subject effect.
  function coverage(x: number, y: number) {
    let sum = 0;
    if (mask) {
      for (let row = 0; row < 4; row++) {
        const iy = Math.floor((y + height * (row + 0.5) / 4) * GRID / image.height);
        for (let col = 0; col < 12; col++) {
          const ix = Math.floor((x + width * (col + 0.5) / 12) * GRID / image.width);
          sum += mask[iy * GRID + ix];
        }
      }
    }
    // Repeated clicks on Add Text should not stack identical placeholders.
    let overlap = 0;
    for (const box of earlier) {
      const dx = Math.min(x + width, box.x + box.width) - Math.max(x, box.x);
      const dy = Math.min(y + height, box.y + box.height) - Math.max(y, box.y);
      if (dx > 0 && dy > 0) overlap += dx * dy / (width * height);
    }
    return sum / (4 * 12 * 255) + overlap;
  }

  const maxX = image.width - width;
  const maxY = image.height - height;
  let position = { x: Math.min(text.x, maxX), y: Math.min(text.y, maxY) };
  let best = coverage(position.x, position.y);
  if (best > 0.35) {
    for (let row = 0; row <= 10 && best > 0.2; row++) {
      for (let col = 0; col <= 10 && best > 0.2; col++) {
        const x = maxX * (0.05 + col * 0.09);
        const y = maxY * (0.05 + row * 0.09);
        const overlap = coverage(x, y);
        if (overlap >= best) continue;
        best = overlap;
        position = { x, y };
      }
    }
  }
  return position.x === text.x && position.y === text.y ? null : position;
}
