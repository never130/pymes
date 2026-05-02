export type MetricsListFilters = {
  businessId?: string;
  hasInstagram?: boolean;
  hasFacebook?: boolean;
  hasWhatsapp?: boolean;
};

export type SaveBusinessMetricsInput = {
  businessId: string;
  googleRating?: number;
  googleReviewsCount?: number;
  hasWebsite?: boolean;
  hasInstagram?: boolean;
  hasFacebook?: boolean;
  hasWhatsapp?: boolean;
  estimatedSocialPresenceScore?: number;
  popularityScore?: number;
};
