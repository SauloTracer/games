import { mulberry32 } from "@/components/jigsaw/game/engine";

type Point = [number, number];
/** Encaixe de uma borda interna: para que lado vai o pino e quanto ele foge do meio. */
type Tab = { side: 1 | -1; shift: number };

/** Quanto o pino pode passar da célula, em fração do lado menor da peça. */
export const TAB_REACH = 0.34;

export type PieceShapes = {
  cellWidth: number;
  cellHeight: number;
  /** Folga em volta da célula para caber os pinos. */
  pad: number;
  /** Contorno de cada peça, com a origem no canto da célula. */
  paths: Path2D[];
};

/** Curva de uma borda de A até B, como pontos de curvas de Bézier (3 por trecho, depois do inicial). */
function edgePoints(from: Point, to: Point, tab: Tab | null, size: number): Point[] {
  if (!tab) return [from, from, to, to];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const ux = (to[0] - from[0]) / length;
  const uy = (to[1] - from[1]) / length;
  const t = 0.24 * size;
  const center = length * (0.5 + tab.shift);
  const at = (along: number, out: number): Point => [
    from[0] + ux * along - uy * out * tab.side,
    from[1] + uy * along + ux * out * tab.side,
  ];
  return [
    from,
    at(center * 0.75, 0),
    at(center - 0.25 * t, -0.12 * t),
    at(center - 0.42 * t, 0.28 * t),
    at(center - 0.54 * t, 0.56 * t),
    at(center - 0.95 * t, 1.25 * t),
    at(center, 1.25 * t),
    at(center + 0.95 * t, 1.25 * t),
    at(center + 0.54 * t, 0.56 * t),
    at(center + 0.42 * t, 0.28 * t),
    at(center + 0.25 * t, -0.12 * t),
    at(length - (length - center) * 0.75, 0),
    to,
  ];
}

/** Recorte de todas as peças. As duas vizinhas usam a mesma curva, então encaixam sem folga. */
export function buildShapes(cols: number, rows: number, width: number, height: number, seed: number): PieceShapes {
  const random = mulberry32(seed ^ 0x5bd1e995);
  const tab = (): Tab => ({ side: random() < 0.5 ? 1 : -1, shift: (random() - 0.5) * 0.16 });
  const cellWidth = width / cols;
  const cellHeight = height / rows;
  const size = Math.min(cellWidth, cellHeight);
  // horizontal[row][col]: borda de cima da peça; vertical[row][col]: borda da esquerda.
  const horizontal = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: cols }, () => (row === 0 || row === rows ? null : tab())),
  );
  const vertical = Array.from({ length: rows }, () =>
    Array.from({ length: cols + 1 }, (_, col) => (col === 0 || col === cols ? null : tab())),
  );

  const paths: Path2D[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const sides = [
        edgePoints([0, 0], [cellWidth, 0], horizontal[row][col], size),
        edgePoints([cellWidth, 0], [cellWidth, cellHeight], vertical[row][col + 1], size),
        edgePoints([0, cellHeight], [cellWidth, cellHeight], horizontal[row + 1][col], size).reverse(),
        edgePoints([0, 0], [0, cellHeight], vertical[row][col], size).reverse(),
      ];
      const path = new Path2D();
      path.moveTo(0, 0);
      for (const points of sides) {
        for (let i = 1; i < points.length; i += 3) {
          path.bezierCurveTo(...points[i], ...points[i + 1], ...points[i + 2]);
        }
      }
      path.closePath();
      paths.push(path);
    }
  }
  return { cellWidth, cellHeight, pad: TAB_REACH * size, paths };
}

export type PieceSprites = PieceShapes & {
  /** Peça recortada da obra; a célula começa em (pad, pad). */
  sprites: HTMLCanvasElement[];
};

export function buildSprites(image: CanvasImageSource, cols: number, rows: number, width: number, height: number, seed: number): PieceSprites {
  const shapes = buildShapes(cols, rows, width, height, seed);
  const { cellWidth, cellHeight, pad, paths } = shapes;
  const bevel = Math.max(1.2, Math.min(cellWidth, cellHeight) * 0.016);
  const sprites = paths.map((path, index) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(cellWidth + pad * 2);
    canvas.height = Math.ceil(cellHeight + pad * 2);
    const context = canvas.getContext("2d");
    if (!context) return canvas;
    const x = (index % cols) * cellWidth;
    const y = Math.floor(index / cols) * cellHeight;
    context.translate(pad, pad);
    context.save();
    context.clip(path);
    context.drawImage(image, -x, -y, width, height);
    // Relevo: luz em cima à esquerda, sombra embaixo à direita.
    context.lineWidth = bevel * 2;
    context.translate(bevel * 0.6, bevel * 0.6);
    context.strokeStyle = "rgba(255,255,255,0.38)";
    context.stroke(path);
    context.translate(-bevel * 1.2, -bevel * 1.2);
    context.strokeStyle = "rgba(0,0,0,0.38)";
    context.stroke(path);
    context.restore();
    context.lineWidth = Math.max(0.8, bevel * 0.5);
    context.strokeStyle = "rgba(20,24,40,0.55)";
    context.stroke(path);
    return canvas;
  });
  return { ...shapes, sprites };
}
