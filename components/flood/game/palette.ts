/**
 * Cores das casas. Tons vivos, distantes entre si em matiz e em claridade, e cada um com
 * um símbolo para o modo de símbolos (daltonismo).
 */
export const FLOOD_COLORS = [
  { fill: "#EE6A6A", symbol: "●", key: "red" },
  { fill: "#F5B83D", symbol: "▲", key: "yellow" },
  { fill: "#2FB37A", symbol: "■", key: "green" },
  { fill: "#3BA7D9", symbol: "◆", key: "blue" },
  { fill: "#8B6CF0", symbol: "★", key: "purple" },
  { fill: "#16233F", symbol: "✚", key: "navy" },
  { fill: "#F59BC6", symbol: "♥", key: "pink" },
] as const;

/** Cor do símbolo sobre cada fundo (claro no azul-marinho, escuro nos demais). */
export function symbolColor(index: number) {
  return FLOOD_COLORS[index]?.key === "navy" ? "rgba(255,255,255,0.85)" : "rgba(22,35,63,0.7)";
}
