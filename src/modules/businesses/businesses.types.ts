export type BusinessListFilters = {
  search?: string;
  category?: string;
  city?: string;
  hasWebsite?: boolean;
};

export type PaginationInput = {
  page: number;
  pageSize: number;
};

export type CreateBusinessInput = {
  name: string;
  normalizedName: string;
  category?: string;
  city: string;
  province?: string;
  country?: string;
  website?: string;
  address?: string;
  googlePlaceId?: string;
  googleMapsUrl?: string;
  lat?: number;
  lng?: number;
};

export type UpsertBusinessInput = CreateBusinessInput & {
  id?: string;
};
