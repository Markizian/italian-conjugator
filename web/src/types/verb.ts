export type VerbForm = {
  pronoun: string | null;
  form: string;
  raw: string;
};

export type VerbData = {
  verb: string;
  conjugations: Record<string, Record<string, VerbForm[]>>;
};

export type CachedVerb = {
  filename: string;
  data: VerbData;
};