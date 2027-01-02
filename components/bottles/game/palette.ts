/**
 * Cores dos líquidos, na ordem em que entram nas fases: as primeiras são as mais fáceis de
 * separar. Cada uma tem um símbolo para o modo de símbolos (daltonismo).
 */
export const BOTTLE_COLORS = [
  { fill: "#E5414B", symbol: "●", light: true },
  { fill: "#2D67E0", symbol: "◆", light: true },
  { fill: "#FFD23D", symbol: "▲", light: false },
  { fill: "#1E9E5A", symbol: "■", light: true },
  { fill: "#8A46D8", symbol: "★", light: true },
  { fill: "#FF8A2B", symbol: "✚", light: false },
  { fill: "#FF9CCB", symbol: "♥", light: false },
  { fill: "#45D3DB", symbol: "✖", light: false },
  { fill: "#84512F", symbol: "♣", light: true },
  { fill: "#B4E04A", symbol: "♦", light: false },
  { fill: "#4B5568", symbol: "♠", light: true },
  { fill: "#EAD9B5", symbol: "◐", light: false },
] as const;
