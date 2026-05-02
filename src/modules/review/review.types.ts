import { ReviewStatus } from "../../generated/prisma/enums";

export type ReviewListFilters = {
  businessId?: string;
  status?: ReviewStatus;
};

export type CreateReviewInput = {
  businessId: string;
  issueType: string;
  details?: unknown;
};

export type ResolveReviewInput = {
  status: ReviewStatus;
  details?: unknown;
};
