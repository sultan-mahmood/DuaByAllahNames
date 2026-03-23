export type Dua = {
  id: string;
  episode: string | null;
  theme: string;
  nameArabic: string;
  transliteration: string;
  meaning: string;
  duaArabic: string;
};

export type Theme = {
  id: string;
  title: string;
  duaIds: string[];
};

export type DuaDataset = {
  themes: Theme[];
  duas: Dua[];
};
