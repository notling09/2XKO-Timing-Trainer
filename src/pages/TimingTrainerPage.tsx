import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import InputBadge from "../components/InputBadge";
import ReturnButton from "../components/ReturnButton";
import { comboStore } from "../services/comboStore";
import type { Champion, Combo } from "../types";

type FeedbackType = "perfect" | "good" | "miss" | null;
type TrainerPhase = "select" | "ready" | "countdown" | "training" | "results";
type BindingKey =
  | "up"
  | "down"
  | "left"
  | "right"
  | "light"
  | "medium"
  | "heavy"
  | "special1"
  | "special2"
  | "super"
  | "team"
  | "dash";

type KeyBindings = Record<BindingKey, string>;

type TrainerHit = {
  raw: string;
  displayText: string;
  expectedText: string;
  requiredKeys: string[];
  requiredLabels: string[];
  timingHint: string;
  paceLabel: string;
  targetMs: number;
  perfectWindow: number;
  goodWindow: number;
  timeoutMs: number;
  inputIndex: number;
  hitIndex: number;
  hitCount: number;
};

type ParsedTrainerInput = {
  raw: string;
  summaryText: string;
  notationHint: string;
  hits: Omit<TrainerHit, "inputIndex" | "hitIndex" | "hitCount">[];
};

const TRAINER_BINDINGS_KEY = "combo-trainer-keybindings-v1";
const COUNTDOWN_START = 3;
const DEFAULT_SPEED_SCALE = 0.5;
const DEFAULT_BINDINGS: KeyBindings = {
  up: "w",
  down: "s",
  left: "a",
  right: "d",
  light: "u",
  medium: "i",
  heavy: "o",
  special1: "n",
  special2: "m",
  super: "h",
  team: "t",
  dash: "g",
};
const BINDING_FIELDS: Array<{ key: BindingKey; label: string; hint: string }> = [
  { key: "up", label: "↑", hint: "Jump / up direction" },
  { key: "down", label: "↓", hint: "Crouch / down direction" },
  { key: "left", label: "←", hint: "Back direction" },
  { key: "right", label: "→", hint: "Forward direction" },
  { key: "light", label: "L", hint: "Light attack" },
  { key: "medium", label: "M", hint: "Medium attack" },
  { key: "heavy", label: "H", hint: "Heavy attack" },
  { key: "special1", label: "S1", hint: "Special 1" },
  { key: "special2", label: "S2", hint: "Special 2" },
  { key: "super", label: "Super", hint: "Dedicated super key" },
  { key: "team", label: "T / Assist", hint: "Team or assist action" },
  { key: "dash", label: "Dash", hint: "Dedicated dash key" },
];
const DIRECTION_BINDINGS: Record<string, BindingKey[]> = {
  "1": ["down", "left"],
  "2": ["down"],
  "3": ["down", "right"],
  "4": ["left"],
  "5": [],
  "6": ["right"],
  "7": ["up", "left"],
  "8": ["up"],
  "9": ["up", "right"],
};
const DIRECTION_SYMBOLS: Record<string, string> = {
  "1": "↙",
  "2": "↓",
  "3": "↘",
  "4": "←",
  "5": "",
  "6": "→",
  "7": "↖",
  "8": "↑",
  "9": "↗",
};

function normalizeKeyboardKey(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed === " ") return "space";
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("arrow")) return lower;
  if (lower === "spacebar") return "space";
  return lower.length === 1 ? lower : lower;
}

function formatKeyLabel(value: string): string {
  const labels: Record<string, string> = {
    arrowup: "Arrow Up",
    arrowdown: "Arrow Down",
    arrowleft: "Arrow Left",
    arrowright: "Arrow Right",
    space: "Space",
  };
  return labels[value] ?? (value.length === 1 ? value.toUpperCase() : value);
}

function getStoredBindings(): KeyBindings {
  if (typeof window === "undefined") {
    return DEFAULT_BINDINGS;
  }

  try {
    const raw = window.localStorage.getItem(TRAINER_BINDINGS_KEY);
    if (!raw) {
      return DEFAULT_BINDINGS;
    }

    const parsed = JSON.parse(raw) as Partial<KeyBindings>;
    return {
      ...DEFAULT_BINDINGS,
      ...Object.fromEntries(
        Object.entries(parsed).map(([key, value]) => [key, normalizeKeyboardKey(String(value ?? ""))]),
      ),
    } as KeyBindings;
  } catch {
    return DEFAULT_BINDINGS;
  }
}

function createTimingWindow(targetMs: number, paceLabel: string) {
  const perfectWindow = Math.max(75, Math.round(targetMs * 0.3));
  const goodWindow = Math.max(150, Math.round(targetMs * 0.58));

  return {
    targetMs,
    perfectWindow,
    goodWindow,
    timeoutMs: targetMs + goodWindow,
    paceLabel,
  };
}

function getDirectionTiming(directionDigit: string, motion: boolean) {
  const targetMs =
    directionDigit === "8" || directionDigit === "7" || directionDigit === "9"
      ? 165
      : directionDigit === "1" || directionDigit === "3"
        ? 135
        : motion
          ? 115
          : 145;

  return createTimingWindow(targetMs, motion ? "Motion" : "Direction");
}

function getActionTiming(
  actionKey: BindingKey,
  airborne: boolean,
  repetitionIndex = 0,
  repetitionCount = 1,
) {
  const baseTargets: Record<BindingKey, number> = {
    up: 0,
    down: 0,
    left: 0,
    right: 0,
    light: 230,
    medium: 310,
    heavy: 430,
    special1: 380,
    special2: 430,
    super: 600,
    team: 320,
    dash: 210,
  };

  let targetMs = baseTargets[actionKey] + (airborne ? 35 : 0);
  if (repetitionCount > 1) {
    targetMs = Math.max(150, targetMs - 35 + repetitionIndex * 18);
  }

  const paceLabel =
    actionKey === "light"
      ? "Quick"
      : actionKey === "medium"
        ? "Link"
        : actionKey === "heavy"
          ? "Heavy"
          : actionKey === "dash"
            ? "Burst"
            : actionKey === "super"
              ? "Commit"
              : actionKey === "team"
                ? "Assist"
                : "Special";

  return createTimingWindow(targetMs, paceLabel);
}

function buildKeyLabels(keys: string[]) {
  return [...new Set(keys)].map(formatKeyLabel);
}

function formatDirectionNotation(directionDigit: string, airborne = false) {
  const symbol = DIRECTION_SYMBOLS[directionDigit] ?? directionDigit;
  if (airborne) {
    return symbol ? `AIR ${symbol}` : "AIR";
  }

  return symbol || "Neutral";
}

function buildDirectionHit(
  digit: string,
  bindings: KeyBindings,
  motion: boolean,
): Omit<TrainerHit, "inputIndex" | "hitIndex" | "hitCount"> | null {
  if (digit === "5") {
    return null;
  }

  const requiredKeys = DIRECTION_BINDINGS[digit].map((key) => bindings[key]);
  if (requiredKeys.length === 0) {
    return null;
  }

  return {
    raw: digit,
    displayText: formatDirectionNotation(digit),
    expectedText: formatDirectionNotation(digit),
    requiredKeys,
    requiredLabels: buildKeyLabels(requiredKeys),
    timingHint: motion
      ? "Roll the motion cleanly into the next direction."
      : "Hold the direction long enough to confirm the input.",
    ...getDirectionTiming(digit, motion),
  };
}

function buildActionHit(
  raw: string,
  actionKey: BindingKey,
  actionLabel: string,
  bindings: KeyBindings,
  airborne = false,
  repetitionIndex = 0,
  repetitionCount = 1,
): Omit<TrainerHit, "inputIndex" | "hitIndex" | "hitCount"> {
  const timing = getActionTiming(actionKey, airborne, repetitionIndex, repetitionCount);

  const timingHint =
    repetitionCount > 1
      ? `${actionLabel} burst ${repetitionIndex + 1}/${repetitionCount}. Keep a steady drumbeat.`
      : actionKey === "light"
        ? "Light attacks should feel crisp and immediate."
        : actionKey === "medium"
          ? "Medium attacks want a stable follow-up rhythm."
          : actionKey === "heavy"
            ? "Heavy attacks are slower. Let the hit breathe before you press."
            : actionKey === "dash"
              ? "Dash timing is the fastest part of the route."
              : actionKey === "team"
                ? "Call the assist cleanly so the route stays stable."
                : actionKey === "super"
                  ? "Super confirms are slower and more committed."
                  : "Keep the cancel clean and deliberate.";

  return {
    raw,
    displayText: repetitionCount > 1 ? `${actionLabel} ${repetitionIndex + 1}/${repetitionCount}` : actionLabel,
    expectedText: actionLabel,
    requiredKeys: [bindings[actionKey]],
    requiredLabels: [formatKeyLabel(bindings[actionKey])],
    timingHint,
    ...timing,
  };
}

function buildDirectionalActionHit(
  raw: string,
  directionDigit: string,
  actionKey: BindingKey,
  actionLabel: string,
  bindings: KeyBindings,
  airborne = false,
): Omit<TrainerHit, "inputIndex" | "hitIndex" | "hitCount"> {
  const directionKeys = DIRECTION_BINDINGS[directionDigit].map((key) => bindings[key]);
  const requiredKeys = [...directionKeys, bindings[actionKey]];
  const timing = getActionTiming(actionKey, airborne);
  const directionText = formatDirectionNotation(directionDigit, airborne);

  return {
    raw,
    displayText: `${directionText} ${actionLabel}`.trim(),
    expectedText: `${directionText} + ${actionLabel}`.trim(),
    requiredKeys,
    requiredLabels: buildKeyLabels(requiredKeys),
    timingHint: airborne
      ? "Jump into the direction and press the attack cleanly."
      : "Hold the direction and hit the button together, like the in-game input.",
    ...timing,
  };
}

function applySpeedToHit(
  hit: Omit<TrainerHit, "inputIndex" | "hitIndex" | "hitCount">,
  speedScale: number,
): Omit<TrainerHit, "inputIndex" | "hitIndex" | "hitCount"> {
  if (speedScale >= 1) {
    return hit;
  }

  const multiplier = 1 / Math.max(0.1, speedScale);
  return {
    ...hit,
    targetMs: Math.round(hit.targetMs * multiplier),
    perfectWindow: Math.round(hit.perfectWindow * multiplier),
    goodWindow: Math.round(hit.goodWindow * multiplier),
    timeoutMs: Math.round(hit.timeoutMs * multiplier),
    paceLabel: `${hit.paceLabel} ${speedScale.toFixed(1)}x`,
  };
}

function parseTrainerInput(
  input: string,
  bindings: KeyBindings,
  speedScale = 1,
): ParsedTrainerInput {
  const raw = input.trim();
  const normalized = raw.toUpperCase().replace(/\s+/g, "");
  const repeatMatch = normalized.match(/^(.*?)(?:X|\*)(\d+)$/);
  const token = repeatMatch ? repeatMatch[1] : normalized;
  const repeatCount = repeatMatch ? Math.max(1, Number.parseInt(repeatMatch[2], 10)) : 1;

  const hits: Array<Omit<TrainerHit, "inputIndex" | "hitIndex" | "hitCount">> = [];

  const addRepeatedAction = (
    sourceRaw: string,
    actionKey: BindingKey,
    actionLabel: string,
    airborne = false,
  ) => {
    for (let index = 0; index < repeatCount; index += 1) {
      hits.push(
        applySpeedToHit(
          buildActionHit(sourceRaw, actionKey, actionLabel, bindings, airborne, index, repeatCount),
          speedScale,
        ),
      );
    }
  };

  if (token === "DASH") {
    addRepeatedAction(raw, "dash", "Dash");
    return {
      raw,
      summaryText: repeatCount > 1 ? `Dash ${repeatCount} times` : "Dash",
      notationHint: "Dedicated dash button.",
      hits,
    };
  }

  if (token === "ASSIST" || token === "TAG" || token === "T") {
    addRepeatedAction(raw, "team", token === "TAG" ? "Tag" : "Assist");
    return {
      raw,
      summaryText: token === "TAG" ? "Tag action" : "Assist call",
      notationHint: "Team / assist input.",
      hits,
    };
  }

  if (token === "SUPER") {
    addRepeatedAction(raw, "super", "Super");
    return {
      raw,
      summaryText: "Super confirm",
      notationHint: "Dedicated super button.",
      hits,
    };
  }

  if (token === "THROW") {
    const timing = getActionTiming("medium", false);
    hits.push(
      applySpeedToHit(
        {
          raw,
          displayText: "Throw",
          expectedText: "Throw (M + H)",
          requiredKeys: [bindings.medium, bindings.heavy],
          requiredLabels: buildKeyLabels([bindings.medium, bindings.heavy]),
          timingHint: "Throw uses Medium and Heavy together.",
          ...timing,
          paceLabel: "Throw",
        },
        speedScale,
      ),
    );

    return {
      raw,
      summaryText: "Throw",
      notationHint: "Press Medium and Heavy together.",
      hits,
    };
  }

  if (token === "Q") {
    addRepeatedAction(raw, "special1", "Special 1");
    return {
      raw,
      summaryText: "S1",
      notationHint: "Older combo data still uses Q. The trainer maps it to your S1 binding.",
      hits,
    };
  }

  const motionMatch = token.match(/^([12346789]{2,3})(L|M|H|S1|S2|T)$/);
  if (motionMatch) {
    const [, motionDigits, actionToken] = motionMatch;
    for (const digit of motionDigits) {
      const directionHit = buildDirectionHit(digit, bindings, true);
      if (directionHit) {
        hits.push(applySpeedToHit(directionHit, speedScale));
      }
    }

    const actionMap: Record<string, [BindingKey, string]> = {
      L: ["light", "Light"],
      M: ["medium", "Medium"],
      H: ["heavy", "Heavy"],
      S1: ["special1", "Special 1"],
      S2: ["special2", "Special 2"],
      T: ["team", "Team"],
    };
    const [actionKey, actionLabel] = actionMap[actionToken];
    addRepeatedAction(raw, actionKey, actionLabel);

    return {
      raw,
      summaryText: `${motionDigits
        .split("")
        .map((digit) => DIRECTION_SYMBOLS[digit] ?? digit)
        .join("")} ${actionLabel}`,
      notationHint: `This step is trained as a roll: ${motionDigits
        .split("")
        .map((digit) => DIRECTION_SYMBOLS[digit] ?? digit)
        .join(" -> ")} -> ${actionLabel}.`,
      hits,
    };
  }

  const normalMatch = token.match(/^(J)?([1-9])?(L|M|H|S1|S2|T)$/);
  if (normalMatch) {
    const [, jumpPrefix, directionDigit, actionToken] = normalMatch;
    const airborne = Boolean(jumpPrefix);
    const actionMap: Record<string, [BindingKey, string]> = {
      L: ["light", "Light"],
      M: ["medium", "Medium"],
      H: ["heavy", "Heavy"],
      S1: ["special1", "Special 1"],
      S2: ["special2", "Special 2"],
      T: ["team", "Team"],
    };
    const [actionKey, actionLabel] = actionMap[actionToken];

    if (airborne) {
      const jumpDigit = directionDigit ?? "8";
      hits.push(
        applySpeedToHit(
          buildDirectionalActionHit(raw, jumpDigit, actionKey, actionLabel, bindings, true),
          speedScale,
        ),
      );
    } else if (directionDigit && directionDigit !== "5") {
      hits.push(
        applySpeedToHit(
          buildDirectionalActionHit(raw, directionDigit, actionKey, actionLabel, bindings),
          speedScale,
        ),
      );
    } else {
      addRepeatedAction(raw, actionKey, actionLabel, airborne);
    }

    const prefixText =
      airborne && directionDigit
        ? `${formatDirectionNotation(directionDigit, true)}`
        : airborne
          ? "AIR"
          : directionDigit
            ? formatDirectionNotation(directionDigit)
            : "Neutral";

    return {
      raw,
      summaryText: prefixText === "Neutral" ? actionLabel : `${prefixText} ${actionLabel}`,
      notationHint:
        directionDigit && directionDigit !== "5"
          ? `${formatDirectionNotation(directionDigit, airborne)} shows the direction for this input.`
          : airborne
            ? "AIR means the follow-up happens while airborne."
            : "No arrow means neutral.",
      hits,
    };
  }

  const fallback = applySpeedToHit(buildActionHit(raw, "medium", raw, bindings), speedScale);
  return {
    raw,
    summaryText: raw,
    notationHint: "Custom step. The trainer falls back to a single press window.",
    hits: [fallback],
  };
}

function buildTrainingPlan(combo: Combo, bindings: KeyBindings, speedScale = 1): TrainerHit[] {
  return combo.inputs.flatMap((input, inputIndex) => {
    const parsed = parseTrainerInput(input, bindings, speedScale);
    return parsed.hits.map((hit, hitIndex) => ({
      ...hit,
      inputIndex,
      hitIndex,
      hitCount: parsed.hits.length,
    }));
  });
}

export default function TimingTrainerPage() {
  const { championSlug = "" } = useParams();
  const [champion, setChampion] = useState<Champion | null>(null);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [selectedCombo, setSelectedCombo] = useState<Combo | null>(null);
  const [phase, setPhase] = useState<TrainerPhase>("select");
  const [bindings, setBindings] = useState<KeyBindings>(getStoredBindings);
  const [activeBindings, setActiveBindings] = useState<KeyBindings>(getStoredBindings);
  const [trainingSpeedScale, setTrainingSpeedScale] = useState(DEFAULT_SPEED_SCALE);
  const [currentInput, setCurrentInput] = useState(0);
  const [currentHitIndex, setCurrentHitIndex] = useState(0);
  const [score, setScore] = useState<FeedbackType[]>([]);
  const [feedback, setFeedback] = useState<FeedbackType>(null);
  const [stepProgress, setStepProgress] = useState(0);
  const [countdown, setCountdown] = useState(COUNTDOWN_START);
  const [currentHit, setCurrentHit] = useState<TrainerHit | null>(null);
  const [trainingPlan, setTrainingPlan] = useState<TrainerHit[]>([]);

  const currentHitIndexRef = useRef(0);
  const scoreRef = useRef<FeedbackType[]>([]);
  const stepStartRef = useRef(0);
  const feedbackTimeoutRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);
  const countdownRef = useRef<number | null>(null);
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const activeBindingsRef = useRef<KeyBindings>(activeBindings);
  const currentHitRef = useRef<TrainerHit | null>(null);
  const phaseRef = useRef<TrainerPhase>(phase);
  const trainingPlanRef = useRef<TrainerHit[]>([]);

  useEffect(() => {
    window.localStorage.setItem(TRAINER_BINDINGS_KEY, JSON.stringify(bindings));
  }, [bindings]);

  useEffect(() => {
    currentHitIndexRef.current = currentHitIndex;
    scoreRef.current = score;
    currentHitRef.current = currentHit;
    activeBindingsRef.current = activeBindings;
    phaseRef.current = phase;
    trainingPlanRef.current = trainingPlan;
  }, [activeBindings, currentHit, currentHitIndex, phase, score, trainingPlan]);

  const duplicateBindingLabels = useMemo(() => {
    const byValue = new Map<string, string[]>();
    for (const field of BINDING_FIELDS) {
      const value = bindings[field.key];
      if (!value) {
        continue;
      }
      const existing = byValue.get(value) ?? [];
      existing.push(field.label);
      byValue.set(value, existing);
    }

    return [...byValue.entries()]
      .filter(([, labels]) => labels.length > 1)
      .map(([value, labels]) => `${formatKeyLabel(value)} -> ${labels.join(", ")}`);
  }, [bindings]);

  const stopTrainerLoops = useCallback(() => {
    if (animationRef.current) {
      window.cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (countdownRef.current) {
      window.clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    if (feedbackTimeoutRef.current) {
      window.clearTimeout(feedbackTimeoutRef.current);
      feedbackTimeoutRef.current = null;
    }
  }, []);

  const finishTraining = useCallback(() => {
    currentHitRef.current = null;
    setCurrentHit(null);
    setStepProgress(100);
    window.setTimeout(() => setPhase("results"), 420);
  }, []);

  const resetRunState = useCallback(() => {
    stopTrainerLoops();
    setCountdown(COUNTDOWN_START);
    setCurrentInput(0);
    setCurrentHitIndex(0);
    setScore([]);
    setFeedback(null);
    setCurrentHit(null);
    setStepProgress(0);
    scoreRef.current = [];
    currentHitIndexRef.current = 0;
    pressedKeysRef.current.clear();
  }, [stopTrainerLoops]);

  const activateHit = useCallback(function runHit(plan: TrainerHit[], index: number) {
    const hit = plan[index];
    if (!hit) {
      finishTraining();
      return;
    }

    currentHitIndexRef.current = index;
    currentHitRef.current = hit;
    setCurrentHitIndex(index);
    setCurrentHit(hit);
    setCurrentInput(hit.inputIndex);
    setStepProgress(0);
    stepStartRef.current = performance.now();
    pressedKeysRef.current.clear();

    const tick = (timestamp: number) => {
      const activeHit = currentHitRef.current;
      if (!activeHit || phaseRef.current !== "training") {
        return;
      }

      const elapsed = timestamp - stepStartRef.current;
      const progress = Math.min((elapsed / activeHit.timeoutMs) * 100, 100);
      setStepProgress(progress);

      if (elapsed >= activeHit.timeoutMs) {
        const nextScore: FeedbackType[] = [...scoreRef.current, "miss"];
        scoreRef.current = nextScore;
        setScore(nextScore);
        setFeedback("miss");
        if (feedbackTimeoutRef.current) {
          window.clearTimeout(feedbackTimeoutRef.current);
        }
        feedbackTimeoutRef.current = window.setTimeout(() => setFeedback(null), 420);

        if (index + 1 >= plan.length) {
          animationRef.current = null;
          finishTraining();
          return;
        }

        runHit(plan, index + 1);
        return;
      }

      animationRef.current = window.requestAnimationFrame(tick);
    };

    if (animationRef.current) {
      window.cancelAnimationFrame(animationRef.current);
    }
    animationRef.current = window.requestAnimationFrame(tick);
  }, [finishTraining]);

  const openReadyScreen = useCallback(
    (combo: Combo) => {
      const snapshot = { ...bindings };
      resetRunState();
      setSelectedCombo(combo);
      setActiveBindings(snapshot);
      activeBindingsRef.current = snapshot;
      setTrainingPlan([]);
      trainingPlanRef.current = [];
      setPhase("ready");
      phaseRef.current = "ready";
    },
    [bindings, resetRunState],
  );

  const startTraining = useCallback(() => {
    if (!selectedCombo) {
      return;
    }

    resetRunState();
    const snapshot = { ...activeBindingsRef.current };
    const plan = buildTrainingPlan(selectedCombo, snapshot, trainingSpeedScale);
    setActiveBindings(snapshot);
    activeBindingsRef.current = snapshot;
    setTrainingPlan(plan);
    trainingPlanRef.current = plan;
    setPhase("countdown");
    phaseRef.current = "countdown";

    let count = COUNTDOWN_START;
    countdownRef.current = window.setInterval(() => {
      count -= 1;
      setCountdown(count);

      if (count <= 0) {
        if (countdownRef.current) {
          window.clearInterval(countdownRef.current);
          countdownRef.current = null;
        }
        setPhase("training");
        phaseRef.current = "training";
        activateHit(plan, 0);
      }
    }, 850);
  }, [activateHit, resetRunState, selectedCombo, trainingSpeedScale]);

  const commitInputResult = useCallback((result: FeedbackType) => {
    const plan = trainingPlanRef.current;
    if (result === null) {
      return;
    }

    if (animationRef.current) {
      window.cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    const nextScore: FeedbackType[] = [...scoreRef.current, result];
    scoreRef.current = nextScore;
    setScore(nextScore);
    setFeedback(result);
    setStepProgress(100);
    pressedKeysRef.current.clear();
    if (feedbackTimeoutRef.current) {
      window.clearTimeout(feedbackTimeoutRef.current);
    }
    feedbackTimeoutRef.current = window.setTimeout(() => setFeedback(null), 420);

    if (currentHitIndexRef.current + 1 >= plan.length) {
      finishTraining();
      return;
    }

    activateHit(plan, currentHitIndexRef.current + 1);
  }, [activateHit, finishTraining]);

  useEffect(() => {
    let active = true;

    async function loadTrainerData() {
      const [loadedChampion, loadedCombos] = await Promise.all([
        comboStore.getChampion(championSlug),
        comboStore.getCombos(championSlug),
      ]);

      if (active) {
        setChampion(loadedChampion);
        setCombos(loadedCombos);
      }
    }

    void loadTrainerData();

    return () => {
      active = false;
    };
  }, [championSlug]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const normalizedKey = normalizeKeyboardKey(event.key);
      if (!normalizedKey) {
        return;
      }

      pressedKeysRef.current.add(normalizedKey);

      if (event.repeat || phaseRef.current !== "training") {
        return;
      }

      const hit = currentHitRef.current;
      if (!hit || hit.requiredKeys.length === 0) {
        return;
      }

      const expectedKeys = new Set(hit.requiredKeys);
      const gameplayKeys = new Set(Object.values(activeBindingsRef.current));
      const hasAllRequired = hit.requiredKeys.every((key) => pressedKeysRef.current.has(key));

      if (hasAllRequired) {
        event.preventDefault();
        if (stepStartRef.current === 0) {
          stepStartRef.current = performance.now();
        }
        const elapsed = performance.now() - stepStartRef.current;
        const difference = Math.abs(elapsed - hit.targetMs);
        const result =
          difference <= hit.perfectWindow
            ? "perfect"
            : difference <= hit.goodWindow
              ? "good"
              : "miss";
        commitInputResult(result);
        return;
      }

      if (expectedKeys.has(normalizedKey)) {
        return;
      }

      if (gameplayKeys.has(normalizedKey)) {
        event.preventDefault();
        commitInputResult("miss");
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const normalizedKey = normalizeKeyboardKey(event.key);
      if (normalizedKey) {
        pressedKeysRef.current.delete(normalizedKey);
      }
    };

    const handleBlur = () => {
      pressedKeysRef.current.clear();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [commitInputResult]);

  useEffect(() => () => stopTrainerLoops(), [stopTrainerLoops]);

  function handleBindingCapture(event: React.KeyboardEvent<HTMLInputElement>, bindingKey: BindingKey) {
    if (event.key === "Tab") {
      return;
    }

    event.preventDefault();

    if (event.key === "Backspace" || event.key === "Delete") {
      setBindings((current) => ({
        ...current,
        [bindingKey]: DEFAULT_BINDINGS[bindingKey],
      }));
      return;
    }

    const normalizedKey = normalizeKeyboardKey(event.key);
    if (!normalizedKey) {
      return;
    }

    setBindings((current) => ({
      ...current,
      [bindingKey]: normalizedKey,
    }));
  }

  if (!champion) {
    return (
      <AppLayout>
        <main className="arcade-page">
          <section className="arcade-empty-state">Loading trainer...</section>
        </main>
      </AppLayout>
    );
  }

  const totalScore =
    score.filter((entry) => entry === "perfect").length * 2 +
    score.filter((entry) => entry === "good").length;
  const maxScore = trainingPlan.length * 2;
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const currentInputMeta =
    selectedCombo && currentHit
      ? parseTrainerInput(selectedCombo.inputs[currentInput], activeBindings, trainingSpeedScale)
      : null;
  const selectedComboPreviewHits =
    selectedCombo ? buildTrainingPlan(selectedCombo, activeBindings, trainingSpeedScale).length : 0;

  return (
    <AppLayout>
      <main className="arcade-page">
        <section className="arcade-trainer-header">
          <p className="arcade-page-kicker">{champion.name} Training Tool</p>
          <h1>Input Trainer</h1>
        </section>

        {phase === "select" ? (
          <section className="arcade-trainer-select">
            <div className="arcade-trainer-setup-card">
              <div className="arcade-trainer-setup-header">
                <div>
                  <p className="arcade-page-kicker">Step 1</p>
                  <h2>Choose Your Keys</h2>
                </div>
                <button
                  className="arcade-outline-button arcade-small-button"
                  onClick={() => setBindings(DEFAULT_BINDINGS)}
                  type="button"
                >
                  Reset Layout
                </button>
              </div>

              <div className="arcade-trainer-binding-grid">
                {BINDING_FIELDS.map((field) => (
                  <label key={field.key} className="arcade-trainer-binding-field">
                    <span>{field.label}</span>
                    <input
                      className="arcade-trainer-binding-input"
                      onKeyDown={(event) => handleBindingCapture(event, field.key)}
                      readOnly
                      value={formatKeyLabel(bindings[field.key])}
                    />
                    <small>{field.hint}</small>
                  </label>
                ))}
              </div>

              {duplicateBindingLabels.length > 0 ? (
                <div className="arcade-trainer-warning">
                  Duplicate bindings found: {duplicateBindingLabels.join(" | ")}
                </div>
              ) : null}

              <div className="arcade-trainer-notation-grid">
                <div className="arcade-timing-box">
                  <h3>Notation</h3>
                  <p>Neutral = button only, ↓ = down, ← = back, → = forward, ↑ = up, AIR = in the air.</p>
                </div>
                <div className="arcade-timing-box">
                  <h3>Buttons</h3>
                  <p>L / M / H / S1 / S2 / T follow the standard 2XKO button family from your reference.</p>
                </div>
              </div>
            </div>

            <div>
              <p className="arcade-page-kicker">Step 2</p>
              <h2 className="arcade-subheading">Choose a combo to drill</h2>
            </div>

            {combos.length === 0 ? (
              <p className="arcade-page-copy">No combos available for {champion.name}.</p>
            ) : (
              <div className="arcade-trainer-combo-list">
                {combos.map((combo) => {
                  const previewHits = buildTrainingPlan(combo, bindings).length;

                  return (
                    <button
                      key={combo.id}
                      className="arcade-trainer-combo-button"
                      onClick={() => openReadyScreen(combo)}
                      type="button"
                    >
                      <div>
                        <div className="arcade-trainer-combo-title">{combo.name}</div>
                        <div className="arcade-trainer-combo-inputs">
                          {combo.inputs.map((input, index) => (
                            <InputBadge key={`${combo.id}-${index}-${input}`} input={input} size="sm" />
                          ))}
                        </div>
                      </div>
                      <div className="arcade-trainer-combo-meta">
                        <span>{previewHits} hits</span>
                        <span className="arcade-trainer-play">Start</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {phase === "ready" && selectedCombo ? (
          <section className="arcade-trainer-ready">
            <div className="arcade-trainer-ready-hero">
              <div>
                <p className="arcade-page-kicker">Are You Ready</p>
                <h2>Check the route before you go in</h2>
              </div>
              <div className="arcade-trainer-live-tags">
                <span className="arcade-trainer-live-chip">{selectedCombo.category}</span>
                <span className="arcade-trainer-live-chip">{selectedComboPreviewHits} hits</span>
                <span className="arcade-trainer-live-chip">{trainingSpeedScale.toFixed(1)}x Speed</span>
              </div>
            </div>

            <div className="arcade-trainer-ready-grid">
              <div className="arcade-trainer-ready-card">
                <p className="arcade-page-kicker">Combo Check</p>
                <h3>{selectedCombo.name}</h3>
                <div className="arcade-trainer-sequence">
                  {selectedCombo.inputs.map((input, index) => (
                    <InputBadge key={`${selectedCombo.id}-ready-${index}-${input}`} input={input} size="sm" />
                  ))}
                </div>
                <p className="arcade-page-copy">
                  {selectedCombo.description ||
                    "Use this page to make sure the combo looks right before the countdown starts."}
                </p>
              </div>

              <div className="arcade-trainer-ready-card">
                <p className="arcade-page-kicker">Practice Mode</p>
                <h3>Set your speed</h3>
                <label className="arcade-trainer-speed-slider" htmlFor="trainer-speed">
                  <div className="arcade-trainer-speed-scale">
                    <span>0.1x</span>
                    <strong>{trainingSpeedScale.toFixed(1)}x</strong>
                    <span>1.0x</span>
                  </div>
                  <input
                    id="trainer-speed"
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.1"
                    value={trainingSpeedScale}
                    onChange={(event) => setTrainingSpeedScale(Number(event.target.value))}
                  />
                </label>
                <p className="arcade-page-copy">
                  Lower values slow the combo down for practice. `1.0x` is the regular trainer pace.
                </p>
              </div>

              <div className="arcade-trainer-ready-card">
                <p className="arcade-page-kicker">Active Layout</p>
                <h3>Your current keys</h3>
                <div className="arcade-trainer-ready-bindings">
                  {[
                    ["L", activeBindings.light],
                    ["M", activeBindings.medium],
                    ["H", activeBindings.heavy],
                    ["S1", activeBindings.special1],
                    ["S2", activeBindings.special2],
                    ["T", activeBindings.team],
                    ["Super", activeBindings.super],
                  ].map(([label, key]) => (
                    <div key={label} className="arcade-trainer-ready-binding">
                      <span>{label}</span>
                      <kbd className="arcade-kbd">{formatKeyLabel(key)}</kbd>
                    </div>
                  ))}
                </div>
                <p className="arcade-page-copy">Continue starts the countdown with exactly this layout.</p>
              </div>
            </div>

            <div className="arcade-trainer-result-actions">
              <button className="arcade-primary-button" onClick={() => startTraining()} type="button">
                Continue
              </button>
              <button className="arcade-outline-button" onClick={() => setPhase("select")} type="button">
                Cancel
              </button>
            </div>
          </section>
        ) : null}

        {phase === "countdown" ? (
          <section className="arcade-trainer-countdown">
            <div className="arcade-trainer-count-number">{countdown > 0 ? countdown : "GO!"}</div>
            <p className="arcade-page-copy">
              {selectedCombo?.name ?? "Combo"} is loading at {trainingSpeedScale.toFixed(1)}x speed.
            </p>
          </section>
        ) : null}

        {phase === "training" && selectedCombo && currentHit ? (
          <section className="arcade-trainer-training">
            <div className="arcade-trainer-progress">
              <span>
                Hit {currentHitIndex + 1} / {trainingPlan.length}
              </span>
              <div className="arcade-trainer-score-dots">
                {score.map((entry, index) => (
                  <span
                    key={`${entry}-${index}`}
                    className={`arcade-score-dot arcade-score-${entry ?? "miss"}`}
                  />
                ))}
              </div>
            </div>

            <div className="arcade-trainer-live-meta">
              <div>
                <p className="arcade-page-kicker">Current Route</p>
                <h2>{selectedCombo.name}</h2>
              </div>
              <div className="arcade-trainer-live-tags">
                <span className="arcade-trainer-live-chip">{currentHit.paceLabel}</span>
                <span className="arcade-trainer-live-chip">{currentHit.targetMs} ms target</span>
                <span className="arcade-trainer-live-chip">
                  Step {currentInput + 1} / {selectedCombo.inputs.length}
                </span>
              </div>
            </div>

            <div className="arcade-trainer-arena">
              <div className="arcade-trainer-bar-shell">
                <div className="arcade-trainer-timer-labels">
                  <span>Ready</span>
                  <span>Execute</span>
                  <span>Too Late</span>
                </div>
                <div className="arcade-trainer-step-timer">
                  <div
                    className="arcade-trainer-step-timer-fill"
                    style={{ width: `${Math.max(0, 100 - stepProgress)}%` }}
                  />
                  <div
                    className="arcade-trainer-step-timer-target"
                    style={{ left: `${Math.max(0, Math.min(100, 100 - (currentHit.targetMs / currentHit.timeoutMs) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="arcade-trainer-current">
                <div className="arcade-trainer-current-label">Combo Input</div>
                <div className="arcade-trainer-current-badge">
                  <InputBadge input={selectedCombo.inputs[currentInput]} size="lg" active />
                </div>
                <div className="arcade-trainer-current-text">{currentInputMeta?.summaryText ?? currentHit.raw}</div>
                {currentHit.hitCount > 1 ? (
                  <div className="arcade-trainer-subhit-text">
                    Micro hit {currentHit.hitIndex + 1} / {currentHit.hitCount}: {currentHit.displayText}
                  </div>
                ) : null}
              </div>

              <div className="arcade-trainer-required">
                <div className="arcade-trainer-required-label">Press these keys</div>
                <div className="arcade-trainer-required-keys">
                  {currentHit.requiredLabels.map((label) => (
                    <kbd key={`${currentHit.raw}-${label}`} className="arcade-kbd">
                      {label}
                    </kbd>
                  ))}
                </div>
                <p className="arcade-page-copy">{currentHit.expectedText}</p>
                <p className="arcade-page-copy">{currentHit.timingHint}</p>
                {currentInputMeta ? (
                  <p className="arcade-page-copy arcade-trainer-notation-note">{currentInputMeta.notationHint}</p>
                ) : null}
              </div>

              {feedback ? (
                <div className={`arcade-trainer-feedback arcade-feedback-${feedback}`}>
                  {feedback === "perfect" ? "PERFECT!" : feedback === "good" ? "GOOD" : "MISS"}
                </div>
              ) : null}
            </div>

            <div className="arcade-trainer-sequence">
              {selectedCombo.inputs.map((input, index) => (
                <InputBadge
                  key={`${selectedCombo.id}-${index}-${input}`}
                  input={input}
                  size="sm"
                  active={index === currentInput}
                  done={index < currentInput}
                />
              ))}
            </div>
          </section>
        ) : null}

        {phase === "results" && selectedCombo ? (
          <section className="arcade-trainer-results">
            <div className="arcade-trainer-result-score">{percentage}%</div>
            <div className="arcade-trainer-result-text">
              {percentage >= 90
                ? "TOURNAMENT READY"
                : percentage >= 70
                  ? "SOLID CONFIRMS"
                  : percentage >= 50
                    ? "GETTING THERE"
                    : "RUN IT BACK"}
            </div>

            <p className="arcade-page-copy">
              You trained <strong>{selectedCombo.name}</strong> with {trainingPlan.length} total
              drilled hits and the active layout {formatKeyLabel(activeBindings.light)} /{" "}
              {formatKeyLabel(activeBindings.medium)} / {formatKeyLabel(activeBindings.heavy)} /{" "}
              {formatKeyLabel(activeBindings.special1)} / {formatKeyLabel(activeBindings.special2)} /{" "}
              {formatKeyLabel(activeBindings.super)}.
            </p>

            <div className="arcade-trainer-breakdown">
              {(["perfect", "good", "miss"] as const).map((entry) => (
                <div key={entry} className="arcade-trainer-breakdown-item">
                  <div className={`arcade-breakdown-value arcade-feedback-${entry}`}>
                    {score.filter((value) => value === entry).length}
                  </div>
                  <div className="arcade-breakdown-label">{entry}</div>
                </div>
              ))}
            </div>

            <div className="arcade-trainer-result-actions">
              <button className="arcade-primary-button" onClick={() => openReadyScreen(selectedCombo)} type="button">
                Retry
              </button>
              <button className="arcade-outline-button" onClick={() => setPhase("select")} type="button">
                Change Keys / Combo
              </button>
            </div>
          </section>
        ) : null}

        <ReturnButton label="Back To Dashboard" to={`/champions/${champion.slug}`} />
      </main>
    </AppLayout>
  );
}

