import type { Combo } from "../types";

export const seedCombos: Combo[] = [
  {
    id: 1,
    championSlug: "akali",
    category: "Easy",
    name: "Kunai Starter",
    inputs: ["Q", "5M", "2H"],
    description: "Simple confirm after a close hit with a forgiving launcher.",
    steps: [
      "Open with Q to confirm the hit.",
      "Link 5M once the first strike connects.",
      "Finish with 2H to launch the opponent.",
    ],
    notes: "Great starter route for learning timing without overcomplicating the execution.",
  },
  {
    id: 2,
    championSlug: "akali",
    category: "Advanced",
    name: "Shadow Reset",
    inputs: ["2M", "5H", "Assist", "Dash", "Q", "Super"],
    description: "A higher damage route that rewards a clean dash cancel.",
    steps: [
      "Start with 2M into 5H.",
      "Call the assist during the launcher.",
      "Dash forward, cancel into Q and finish with Super.",
    ],
    notes: "The route drops easily if the dash is delayed too long.",
  },
  {
    id: 3,
    championSlug: "braum",
    category: "Easy",
    name: "Wall Guard",
    inputs: ["5L", "5M", "236L"],
    description: "Safe beginner route for practicing confirms and knockdowns.",
    steps: [
      "Start pressure with 5L.",
      "Confirm into 5M on hit.",
      "Cancel into 236L to end with control.",
    ],
    notes: "Very useful for rehearsing a stable rhythm before moving to harder routes.",
  },
  {
    id: 4,
    championSlug: "darius",
    category: "Advanced",
    name: "Axe Finish",
    inputs: ["2L", "5M", "5H", "214H"],
    description: "Heavy punish route with strong corner carry and damage.",
    steps: [
      "Confirm with 2L.",
      "Chain into 5M and 5H.",
      "Delay 214H slightly so the final hit connects cleanly.",
    ],
    notes: "The last cancel is the strict part. Count the rhythm instead of mashing.",
  },
  {
    id: 5,
    championSlug: "jinx",
    category: "Easy",
    name: "Spark Burst",
    inputs: ["5L", "2M", "236M"],
    description: "Beginner-friendly route for learning Jinx confirms into special enders.",
    steps: [
      "Tap 5L to start the chain.",
      "Use 2M to keep the combo grounded.",
      "Finish with 236M for a reliable ender.",
    ],
    notes: "Repeat this combo until the cancel into 236M feels automatic.",
  },
];
