export type ComboCategory = "Easy" | "Advanced";

export type Champion = {
  id: number;
  slug: string;
  name: string;
  role: string;
  accent: string;
  description: string;
};

export type Combo = {
  id: number;
  championSlug: string;
  category: ComboCategory;
  name: string;
  inputs: string[];
  description: string;
  steps: string[];
  notes: string;
};

export type ComboPayload = Omit<Combo, "id" | "championSlug">;

export type ComboFormValues = {
  name: string;
  category: ComboCategory;
  inputs: string;
  description: string;
  steps: string;
  notes: string;
};

export type ComboFormErrors = Partial<Record<keyof ComboFormValues, string>>;
