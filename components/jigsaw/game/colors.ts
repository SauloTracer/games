/**
 * Separação por cor. Muitos quadros usam poucos tons (a Mona Lisa é quase toda marrom), então uma
 * lista fixa de cores juntaria tudo no mesmo monte. Em vez disso, a paleta sai da própria obra:
 * agrupamos os tons dela e cada peça entra nas cores que ocupam uma boa parte da sua área.
 */
export type ColorName = "red" | "orange" | "yellow" | "green" | "blue" | "purple" | "pink" | "brown" | "beige" | "white" | "gray" | "black";

export type PaletteColor = { css: string; name: ColorName; pieces: Set<number> };

type Lab = [number, number, number];

/** Amostras por lado em cada peça. */
const SAMPLES = 8;
/** Tons encontrados de início e quantos sobram na paleta. */
const FIRST_TONES = 16;
const PALETTE_SIZE = 7;
/** Parte da peça que uma cor precisa ocupar para a peça aparecer nela. */
const MIN_SHARE = 0.22;

function toLab(r: number, g: number, b: number): Lab {
  const linear = [r, g, b].map((value) => {
    const c = value / 255;
    return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92;
  });
  const f = (value: number) => (value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116);
  const x = f((0.4124 * linear[0] + 0.3576 * linear[1] + 0.1805 * linear[2]) / 0.95047);
  const y = f(0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]);
  const z = f((0.0193 * linear[0] + 0.1192 * linear[1] + 0.9505 * linear[2]) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** O tom pesa mais do que o brilho: é por ele que a gente separa peças. */
function distance(a: Lab, b: Lab) {
  return Math.hypot((a[0] - b[0]) * 0.6, (a[1] - b[1]) * 1.6, (a[2] - b[2]) * 1.6);
}

function nameOf([l, a, b]: Lab): ColorName {
  const chroma = Math.hypot(a, b);
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  if (l < 17) return "black";
  if (chroma < 9) return l > 80 ? "white" : l < 24 ? "black" : "gray";
  if (hue >= 20 && hue < 118 && l > 62 && chroma < 34) return "beige";
  if (hue >= 20 && hue < 100 && ((l < 50 && (hue > 50 || chroma < 42)) || chroma < 32)) return "brown";
  if (hue < 42 || hue >= 345) return l > 65 ? "pink" : "red";
  if (hue < 70) return "orange";
  if (hue < 105) return "yellow";
  if (hue < 200) return "green";
  if (hue < 295) return "blue";
  return hue < 325 ? "purple" : "pink";
}

export function buildPalette(image: CanvasImageSource, cols: number, rows: number): PaletteColor[] {
  const canvas = document.createElement("canvas");
  canvas.width = cols * SAMPLES;
  canvas.height = rows * SAMPLES;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return paletteFrom(context.getImageData(0, 0, canvas.width, canvas.height).data, cols, rows);
}

/** `data` é RGBA com SAMPLES x SAMPLES pontos por peça. */
export function paletteFrom(data: ArrayLike<number>, cols: number, rows: number): PaletteColor[] {
  const width = cols * SAMPLES;
  const total = width * rows * SAMPLES;
  const pixels: Lab[] = [];
  for (let i = 0; i < total; i++) pixels.push(toLab(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]));

  // K-means. Começa pelo ponto médio e vai somando o tom mais distante dos já escolhidos; o
  // quantil evita que um respingo isolado vire cor.
  const mean = pixels.reduce<Lab>((sum, p) => [sum[0] + p[0] / total, sum[1] + p[1] / total, sum[2] + p[2] / total], [0, 0, 0]);
  let centers: Lab[] = [mean];
  const nearest = pixels.map((pixel) => distance(pixel, mean));
  while (centers.length < FIRST_TONES) {
    const ranked = nearest.map((value, index) => [value, index]).sort((a, b) => b[0] - a[0]);
    const next = pixels[ranked[Math.floor(total * 0.015)][1]];
    centers.push(next);
    pixels.forEach((pixel, index) => {
      nearest[index] = Math.min(nearest[index], distance(pixel, next));
    });
  }
  const closest = (pixel: Lab) => {
    let best = 0;
    let bestDistance = Infinity;
    centers.forEach((center, index) => {
      const d = distance(pixel, center);
      if (d < bestDistance) {
        bestDistance = d;
        best = index;
      }
    });
    return best;
  };
  const recenter = () => {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (const pixel of pixels) {
      const sum = sums[closest(pixel)];
      sum[0] += pixel[0];
      sum[1] += pixel[1];
      sum[2] += pixel[2];
      sum[3] += 1;
    }
    centers = sums.flatMap((sum): Lab[] => (sum[3] ? [[sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]]] : []));
  };
  for (let round = 0; round < 8; round++) recenter();
  // Junta os tons até sobrar uma paleta que dê para usar: primeiro os mais parecidos, com um peso
  // para os de pouca área (uma cor rara só continua se for bem diferente, como as estrelas de Van Gogh).
  const counts = centers.map(() => 0);
  for (const pixel of pixels) counts[closest(pixel)] += 1;
  while (centers.length > PALETTE_SIZE) {
    let pair: [number, number] = [0, 1];
    let lowest = Infinity;
    for (let i = 0; i < centers.length; i++) {
      for (let j = i + 1; j < centers.length; j++) {
        const cost = distance(centers[i], centers[j]) * ((counts[i] * counts[j]) / (counts[i] + counts[j])) ** 0.25;
        if (cost < lowest) {
          lowest = cost;
          pair = [i, j];
        }
      }
    }
    const [i, j] = pair;
    const sum = counts[i] + counts[j];
    centers[i] = [0, 1, 2].map((axis) => (centers[i][axis] * counts[i] + centers[j][axis] * counts[j]) / sum) as Lab;
    counts[i] = sum;
    centers.splice(j, 1);
    counts.splice(j, 1);
  }
  recenter();

  const members = centers.map(() => new Set<number>());
  const totals = centers.map(() => [0, 0, 0, 0]);
  for (let piece = 0; piece < cols * rows; piece++) {
    const counts = centers.map(() => 0);
    const left = (piece % cols) * SAMPLES;
    const top = Math.floor(piece / cols) * SAMPLES;
    for (let y = top; y < top + SAMPLES; y++) {
      for (let x = left; x < left + SAMPLES; x++) {
        const index = y * width + x;
        const cluster = closest(pixels[index]);
        counts[cluster] += 1;
        for (let channel = 0; channel < 3; channel++) totals[cluster][channel] += data[index * 4 + channel];
        totals[cluster][3] += 1;
      }
    }
    const most = Math.max(...counts);
    counts.forEach((count, cluster) => {
      if (count === most || count / (SAMPLES * SAMPLES) >= MIN_SHARE) members[cluster].add(piece);
    });
  }

  return centers
    .map((center, index) => {
      const [r, g, b, count] = totals[index];
      return { css: `rgb(${Math.round(r / count)},${Math.round(g / count)},${Math.round(b / count)})`, name: nameOf(center), pieces: members[index], light: center[0] };
    })
    .filter((color) => color.pieces.size > 0)
    .sort((a, b) => b.light - a.light)
    .map(({ css, name, pieces }) => ({ css, name, pieces }));
}
