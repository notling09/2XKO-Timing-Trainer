export function formatDisplayInput(input: string): string {
  const raw = input.trim();
  const upper = raw.toUpperCase();
  const repeatMatch = upper.match(/^(.*?)(?:\s*(?:X|\*)\s*(\d+))$/);
  const token = repeatMatch ? repeatMatch[1] : upper;
  const repeatSuffix = repeatMatch ? ` x${repeatMatch[2]}` : "";

  const arrowMap: Record<string, string> = {
    "1": "↙",
    "2": "↓",
    "3": "↘",
    "4": "←",
    "6": "→",
    "7": "↖",
    "8": "↑",
    "9": "↗",
  };

  if (token === "DASH") return `Dash${repeatSuffix}`;
  if (token === "ASSIST") return `T${repeatSuffix}`;
  if (token === "TAG") return `Tag${repeatSuffix}`;
  if (token === "SUPER") return `Super${repeatSuffix}`;
  if (token === "THROW") return `Throw${repeatSuffix}`;
  if (token === "Q") return `S1${repeatSuffix}`;

  const motionMatch = token.match(/^([12346789]{2,3})(L|M|H|S1|S2|T)$/);
  if (motionMatch) {
    const [, digits, action] = motionMatch;
    return `${digits.split("").map((digit) => arrowMap[digit] ?? digit).join("")}${action}${repeatSuffix}`;
  }

  const airMatch = token.match(/^J([1-9])?(L|M|H|S1|S2|T)$/);
  if (airMatch) {
    const [, digit, action] = airMatch;
    const direction = digit ? `${arrowMap[digit] ?? digit} ` : "";
    return `AIR ${direction}${action}${repeatSuffix}`;
  }

  const groundedMatch = token.match(/^([1-9])?(L|M|H|S1|S2|T)$/);
  if (groundedMatch) {
    const [, digit, action] = groundedMatch;
    if (!digit || digit === "5") {
      return `${action}${repeatSuffix}`;
    }

    return `${arrowMap[digit] ?? digit} ${action}${repeatSuffix}`;
  }

  return raw;
}
