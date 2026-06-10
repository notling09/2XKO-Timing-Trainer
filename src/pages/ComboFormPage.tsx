import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import InputBadge from "../components/InputBadge";
import ReturnButton from "../components/ReturnButton";
import { comboStore } from "../services/comboStore";
import type {
  Champion,
  Combo,
  ComboFormErrors,
  ComboFormValues,
  ComboPayload,
} from "../types";

const DIRECTION_OPTIONS = [
  { value: "7", symbol: "↖", label: "Up-Back" },
  { value: "8", symbol: "↑", label: "Up" },
  { value: "9", symbol: "↗", label: "Up-Forward" },
  { value: "4", symbol: "←", label: "Back" },
  { value: "5", symbol: "•", label: "Neutral" },
  { value: "6", symbol: "→", label: "Forward" },
  { value: "1", symbol: "↙", label: "Down-Back" },
  { value: "2", symbol: "↓", label: "Down" },
  { value: "3", symbol: "↘", label: "Down-Forward" },
] as const;

const DIRECTIONAL_ACTIONS = [
  { value: "L", label: "L" },
  { value: "M", label: "M" },
  { value: "H", label: "H" },
  { value: "S1", label: "S1" },
  { value: "S2", label: "S2" },
  { value: "T", label: "T" },
] as const;

const DIRECT_ACTIONS = [
  { value: "DASH", label: "Dash" },
  { value: "SUPER", label: "Super" },
  { value: "THROW", label: "Throw" },
] as const;

type DirectionValue = (typeof DIRECTION_OPTIONS)[number]["value"];
type DirectionalActionValue = (typeof DIRECTIONAL_ACTIONS)[number]["value"];

function joinInputTokens(tokens: string[]) {
  return tokens.join(", ");
}

function isAllowedInputToken(value: string) {
  const upper = value.trim().toUpperCase();
  return /^(?:[1-9]?(?:L|M|H|S1|S2|T)|DASH|SUPER|THROW|ASSIST|TAG|Q)$/.test(upper);
}

function buildDirectionalToken(action: DirectionalActionValue, direction: DirectionValue) {
  return direction === "5" ? action : `${direction}${action}`;
}

function toFormValues(combo?: Combo | null): ComboFormValues {
  return {
    name: combo?.name ?? "",
    category: combo?.category ?? "Easy",
    inputs: combo?.inputs.join(", ") ?? "",
    description: combo?.description ?? "",
    steps: combo?.steps.join("\n") ?? "",
    notes: combo?.notes ?? "",
  };
}

function validate(values: ComboFormValues): ComboFormErrors {
  const errors: ComboFormErrors = {};
  const inputParts = values.inputs
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const stepParts = values.steps
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean);

  if (!values.name.trim()) {
    errors.name = "Combo name is required.";
  } else if (values.name.trim().length < 3) {
    errors.name = "Use at least 3 characters so the combo is easy to identify.";
  }

  if (inputParts.length === 0) {
    errors.inputs = "At least one input is required.";
  } else if (inputParts.some((value) => !isAllowedInputToken(value))) {
    errors.inputs = "Only valid 2XKO trainer inputs can be saved.";
  }

  if (!values.description.trim()) {
    errors.description = "Add a short description.";
  } else if (values.description.trim().length < 12) {
    errors.description = "The description should explain the combo in one short sentence.";
  }

  if (stepParts.length === 0) {
    errors.steps = "Add at least one training step.";
  }

  if (!values.notes.trim()) {
    errors.notes = "Include a short coaching note.";
  }

  return errors;
}

function toPayload(values: ComboFormValues): ComboPayload {
  return {
    name: values.name.trim(),
    category: values.category,
    inputs: values.inputs
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
    description: values.description.trim(),
    steps: values.steps
      .split("\n")
      .map((value) => value.trim())
      .filter(Boolean),
    notes: values.notes.trim(),
  };
}

export default function ComboFormPage() {
  const { championSlug = "", comboId } = useParams();
  const navigate = useNavigate();
  const [champion, setChampion] = useState<Champion | null>(null);
  const [existingCombo, setExistingCombo] = useState<Combo | null>(null);
  const [values, setValues] = useState<ComboFormValues>(toFormValues());
  const [inputTokens, setInputTokens] = useState<string[]>([]);
  const [pendingAction, setPendingAction] = useState<DirectionalActionValue | null>(null);
  const [errors, setErrors] = useState<ComboFormErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isEditMode = comboId !== undefined;
  const comboNumber = Number(comboId);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      setLoading(true);
      const loadedChampion = await comboStore.getChampion(championSlug);
      const loadedCombo =
        isEditMode && Number.isFinite(comboNumber)
          ? await comboStore.getCombo(championSlug, comboNumber)
          : null;

      if (!active) {
        return;
      }

      setChampion(loadedChampion);
      setExistingCombo(loadedCombo);
      setValues(toFormValues(loadedCombo));
      setInputTokens(loadedCombo?.inputs ?? []);
      setPendingAction(null);
      setLoading(false);
    }

    void loadPage();

    return () => {
      active = false;
    };
  }, [championSlug, comboNumber, isEditMode]);

  function updateField<K extends keyof ComboFormValues>(field: K, nextValue: ComboFormValues[K]) {
    setValues((current) => ({ ...current, [field]: nextValue }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateInputTokens(nextTokens: string[]) {
    setInputTokens(nextTokens);
    setValues((current) => ({ ...current, inputs: joinInputTokens(nextTokens) }));
    setErrors((current) => ({ ...current, inputs: undefined }));
  }

  function handleDirectionalActionSelect(action: DirectionalActionValue) {
    setPendingAction(action);
  }

  function handleDirectionSelect(direction: DirectionValue) {
    if (!pendingAction) {
      return;
    }

    updateInputTokens([...inputTokens, buildDirectionalToken(pendingAction, direction)]);
    setPendingAction(null);
  }

  function handleDirectAction(action: string) {
    updateInputTokens([...inputTokens, action]);
    setPendingAction(null);
  }

  function handleRemoveInput(index: number) {
    updateInputTokens(inputTokens.filter((_, currentIndex) => currentIndex !== index));
  }

  function handleClearInputs() {
    updateInputTokens([]);
    setPendingAction(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    const payload = toPayload(values);

    if (isEditMode && Number.isFinite(comboNumber)) {
      await comboStore.updateCombo(championSlug, comboNumber, payload);
      navigate(`/champions/${championSlug}/combos/${comboNumber}`);
    } else {
      const createdCombo = await comboStore.createCombo(championSlug, payload);
      navigate(`/champions/${championSlug}/combos/${createdCombo.id}`);
    }
  }

  return (
    <AppLayout>
      <main className="arcade-page">
        {loading ? (
          <section className="arcade-empty-state">Loading combo form...</section>
        ) : !champion || (isEditMode && !existingCombo) ? (
          <section className="arcade-empty-state">
            <p className="arcade-page-kicker">Form unavailable</p>
            <h1>This combo form could not be opened.</h1>
            <Link className="arcade-primary-button" to={`/champions/${championSlug}/combos`}>
              Back to combo library
            </Link>
          </section>
        ) : (
          <>
            <section className="arcade-form-card">
              <p className="arcade-page-kicker">{champion.name} Combo Form</p>
              <h1>{isEditMode ? "Edit combo" : "Create combo"}</h1>

              <form className="arcade-form-grid" onSubmit={handleSubmit} noValidate>
                <div className="arcade-form-two-column">
                  <label>
                  <span>Combo name</span>
                  <input
                    value={values.name}
                    onChange={(event) => updateField("name", event.target.value)}
                  />
                  {errors.name ? <small>{errors.name}</small> : null}
                </label>

                <label>
                  <span>Category</span>
                  <select
                    value={values.category}
                    onChange={(event) =>
                      updateField("category", event.target.value as ComboFormValues["category"])
                    }
                  >
                    <option value="Easy">Easy</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </label>
                </div>

                <section className="arcade-combo-builder" aria-labelledby="combo-builder-heading">
                  <div className="arcade-combo-builder-header">
                    <span id="combo-builder-heading">Input Sequence</span>
                    <div className="arcade-combo-builder-actions">
                      <button
                        className="arcade-outline-button arcade-small-button"
                        onClick={handleClearInputs}
                        type="button"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {inputTokens.length > 0 ? (
                    <div className="arcade-combo-builder-preview">
                      {inputTokens.map((input, index) => (
                        <button
                          key={`${input}-${index}`}
                          className="arcade-combo-builder-token"
                          onClick={() => handleRemoveInput(index)}
                          type="button"
                        >
                          <InputBadge input={input} size="md" />
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <div className="arcade-combo-builder-step">
                    <span>Step 1: Choose a button</span>
                    <div className="arcade-combo-builder-button-grid">
                      {DIRECTIONAL_ACTIONS.map((action) => (
                        <button
                          key={action.value}
                          className={`arcade-combo-builder-choice ${pendingAction === action.value ? "active" : ""}`}
                          onClick={() => handleDirectionalActionSelect(action.value)}
                          type="button"
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="arcade-combo-builder-step">
                    <span>Step 2: Choose the direction</span>
                    <div className="arcade-combo-builder-direction-grid">
                      {DIRECTION_OPTIONS.map((direction) => (
                        <button
                          key={direction.value}
                          className={`arcade-combo-builder-direction ${direction.value === "5" ? "is-neutral" : ""}`}
                          disabled={!pendingAction}
                          onClick={() => handleDirectionSelect(direction.value)}
                          type="button"
                        >
                          <strong>{direction.symbol}</strong>
                          <span>{direction.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="arcade-combo-builder-step">
                    <span>Direct actions</span>
                    <div className="arcade-combo-builder-button-grid arcade-combo-builder-button-grid-direct">
                      {DIRECT_ACTIONS.map((action) => (
                        <button
                          key={action.value}
                          className="arcade-combo-builder-choice arcade-combo-builder-choice-direct"
                          onClick={() => handleDirectAction(action.value)}
                          type="button"
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {errors.inputs ? <small>{errors.inputs}</small> : null}
                </section>

                <label>
                  <span>Short Description</span>
                  <textarea
                    rows={4}
                    value={values.description}
                    onChange={(event) => updateField("description", event.target.value)}
                  />
                  {errors.description ? <small>{errors.description}</small> : null}
                </label>

                <label>
                  <span>Step by Step</span>
                  <textarea
                    rows={5}
                    value={values.steps}
                    onChange={(event) => updateField("steps", event.target.value)}
                    placeholder="One step per line"
                  />
                  {errors.steps ? <small>{errors.steps}</small> : null}
                </label>

                <label>
                  <span>Training Notes</span>
                  <textarea
                    rows={4}
                    value={values.notes}
                    onChange={(event) => updateField("notes", event.target.value)}
                  />
                  {errors.notes ? <small>{errors.notes}</small> : null}
                </label>

                <div className="arcade-form-actions">
                  <Link className="arcade-outline-button" to={`/champions/${champion.slug}/combos`}>
                    Cancel
                  </Link>
                  <button className="arcade-primary-button" type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Combo"}
                  </button>
                </div>
              </form>
            </section>

            <ReturnButton label="Back To Dashboard" to={`/champions/${champion.slug}`} />
          </>
        )}
      </main>
    </AppLayout>
  );
}

