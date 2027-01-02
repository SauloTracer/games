import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#16233F",
        "ink-soft": "#2B4C8C",
        muted: "#4A5568",
        subtle: "#5A6478",
        ground: "#F4F5F9",
        surface: "#FFFFFF",
        line: "#E3E6EE",
        "line-strong": "#D5DAE5",
        chip: "#EEF1F7",
        sudoku: { DEFAULT: "#F5B83D", soft: "#FFF1D1", ink: "#6B4500" },
        killerSudoku: { DEFAULT: "#9C86F2", soft: "#ECE7FD", ink: "#3F2A8C" },
        diagonalSudoku: { DEFAULT: "#E77FB3", soft: "#FCE6F1", ink: "#7A1F4C" },
        snake: { DEFAULT: "#2FB37A", soft: "#DDF5EA", ink: "#0F5236" },
        slide: { DEFAULT: "#EE6A6A", soft: "#FDE2E2", ink: "#7A1E24" },
        tetris: { DEFAULT: "#3BA7D9", soft: "#DCEFF8", ink: "#0B4560" },
        boxes: { DEFAULT: "#A98BF0", soft: "#EEE8FD", ink: "#40278A" },
        memory: { DEFAULT: "#9B7BEA", soft: "#EDE6FD", ink: "#4B2A8A" },
        game2048: { DEFAULT: "#7356E0", soft: "#ECE6FD", ink: "#3F2A8C" },
        wordsearch: { DEFAULT: "#7C5CE0", soft: "#ECE6FD", ink: "#3D2491" },
        ligue4: { DEFAULT: "#2F5BD3", soft: "#E1E8FB", ink: "#18337F" },
        minesweeper: { DEFAULT: "#7C63D8", soft: "#ECE8FC", ink: "#3B2A8C" },
        paddle: { DEFAULT: "#E86BA0", soft: "#FCE4EF", ink: "#7A1747" },
        senha: { DEFAULT: "#A98BF0", soft: "#EEE8FD", ink: "#46288F" },
        takuzu: { DEFAULT: "#9C82EB", soft: "#EDE7FD", ink: "#43298F" },
        lights: { DEFAULT: "#E879B0", soft: "#FCE4F1", ink: "#7A1D52" },
        solitaire: { DEFAULT: "#F08A4B", soft: "#FDE6D6", ink: "#7A3410" },
        nonogram: { DEFAULT: "#A8CF45", soft: "#EEF6DA", ink: "#46600F" },
        reversi: { DEFAULT: "#8B6CD9", soft: "#EEE8FB", ink: "#3B2470" },
        calcudoku: { DEFAULT: "#A08BF5", soft: "#ECE7FE", ink: "#40278F" },
        meteoros: { DEFAULT: "#9D8CF5", soft: "#ECE8FE", ink: "#40308F" },
        flood: { DEFAULT: "#9D85F5", soft: "#EDE7FE", ink: "#45288F" },
        breakout: { DEFAULT: "#A78BFA", soft: "#EDE9FE", ink: "#4C1D95" },
        kakuro: { DEFAULT: "#9B83E8", soft: "#ECE6FC", ink: "#3D2482" },
        poker: { DEFAULT: "#1C6E7D", soft: "#DCEFF2", ink: "#0C3F49" },
        ludo: { DEFAULT: "#22B8AE", soft: "#D9F5F2", ink: "#0B4F4B" },
        buraco: { DEFAULT: "#B23A5B", soft: "#FBE3E8", ink: "#7A1230" },
        blackjack: { DEFAULT: "#1E6B45", soft: "#DDF0E5", ink: "#0E452B" },
        freecell: { DEFAULT: "#8C5A3C", soft: "#F3E6DC", ink: "#51301B" },
        secretWord: { DEFAULT: "#C2410C", soft: "#FDE8DC", ink: "#6B2408" },
        naval: { DEFAULT: "#2A6592", soft: "#DFEBF5", ink: "#10304B" },
        bottles: { DEFAULT: "#B93F94", soft: "#FAE4F3", ink: "#6B1A53" },
        logicGrid: { DEFAULT: "#F2DE3A", soft: "#FDF8D0", ink: "#574A00" },
        mahjong: { DEFAULT: "#A78BFA", soft: "#EFE9FE", ink: "#4C2A93" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Bricolage Grotesque", ...defaultTheme.fontFamily.sans],
        sans: ["var(--font-sans)", "Inter", ...defaultTheme.fontFamily.sans],
      },
      boxShadow: {
        card: "0 24px 60px rgba(22, 35, 63, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
