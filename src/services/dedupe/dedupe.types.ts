export type DuplicateCandidate = {
  businessId: string;
  candidateBusinessId: string;
  reason: string;
  score: number;
  mergeable?: boolean;
};
