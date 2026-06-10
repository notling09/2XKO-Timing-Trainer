import { formatDisplayInput } from "../utils/inputNotation";

type InputBadgeProps = {
  input: string;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  done?: boolean;
};

function getInputClass(input: string): string {
  const upper = input.toUpperCase();
  if (upper === "ASSIST") return "input-assist";
  if (upper === "DASH") return "input-dash";
  if (upper === "SUPER") return "input-super";
  if (upper === "Q") return "input-q";
  if (upper.endsWith("L")) return "input-l";
  if (upper.endsWith("M")) return "input-m";
  if (upper.endsWith("H")) return "input-h";
  return "input-q";
}

export default function InputBadge({
  input,
  size = "md",
  active,
  done,
}: InputBadgeProps) {
  const sizeStyles = {
    sm: { padding: "2px 6px", fontSize: "0.65rem", minWidth: 28 },
    md: { padding: "4px 10px", fontSize: "0.75rem", minWidth: 36 },
    lg: { padding: "8px 16px", fontSize: "0.9rem", minWidth: 48 },
  };

  return (
    <span
      className={`input-badge ${getInputClass(input)} ${active ? "input-active" : ""} ${
        done ? "input-done" : ""
      }`}
      style={{
        ...sizeStyles[size],
        opacity: done ? 0.35 : 1,
      }}
    >
      {formatDisplayInput(input)}
    </span>
  );
}

