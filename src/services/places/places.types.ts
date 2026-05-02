export type PlacesSearchInput = {
  city: string;
  query: string;
  lat: number;
  lng: number;
  radiusMeters?: number;
  pageToken?: string;
};

export type ExternalPlaceRecord = {
  id: string;
  displayName: string;
  formattedAddress?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  nationalPhoneNumber?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  primaryType?: string;
  rating?: number;
  userRatingCount?: number;
};

export type PlacesSearchResult = {
  items: ExternalPlaceRecord[];
  nextPageToken?: string;
  rawCount: number;
};

export type MappedPlaceRecord = {
  googlePlaceId: string;
  name: string;
  normalizedName: string;
  category?: string;
  address?: string;
  city: string;
  province?: string;
  country?: string;
  website?: string;
  googleMapsUrl?: string;
  phone?: string;
  lat?: number;
  lng?: number;
  googleRating?: number;
  googleReviewsCount?: number;
  rawPayload: ExternalPlaceRecord;
};
