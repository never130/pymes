export type NormalizeBusinessInput = {
  name: string;
  website?: string;
  city?: string;
};

export type NormalizedBusinessData = {
  normalizedName: string;
  normalizedWebsite?: string;
  normalizedCity?: string;
};
