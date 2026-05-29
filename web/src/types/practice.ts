export type PracticeSettings = {
  useAllVerbs: boolean;
  selectedVerbs: string[];

  useAllTenses: boolean;
  selectedTenses: string[];
};

export type TenseOption = {
  key: string;
  mood: string;
  tense: string;
  label: string;
};

export type PracticeMetadata = {
  verbs: string[];
  tenses: TenseOption[];
};