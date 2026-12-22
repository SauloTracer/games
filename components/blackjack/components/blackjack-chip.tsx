const CHIP_COLORS: Record<number, string> = { 10: "#2F6FB5", 50: "#C8553D", 100: "#16233F", 500: "#6B4FA0" };

export function BlackjackChip({ value, className = "" }: { value: number; className?: string }) {
  const color = CHIP_COLORS[value] ?? CHIP_COLORS[100];
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="23" fill={color} />
      <circle cx="24" cy="24" r="20" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="7.85 13.09" />
      <circle cx="24" cy="24" r="15.5" fill="#FFFFFF" />
      <text
        x="24"
        y="24"
        dy="0.36em"
        textAnchor="middle"
        fontSize={value >= 100 ? 12.5 : 14.5}
        fontWeight="800"
        fill={color}
        className="font-display"
      >
        {value}
      </text>
    </svg>
  );
}
