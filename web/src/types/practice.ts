export type PracticeSettings = {
  useAllVerbs: boolean;
  selectedVerbs: string[];

  useAllTenses: boolean;
  selectedTenses: string[];

  soundEnabled: boolean;

  totalAnswers: number;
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