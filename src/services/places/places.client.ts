import { env } from "../../config/env";
import { AppError } from "../../shared/errors/app-error";
import { ExternalPlaceRecord, PlacesSearchInput, PlacesSearchResult } from "./places.types";

type GooglePlacesApiResponse = {
  places?: Array<{
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    websiteUri?: string;
    googleMapsUri?: string;
    nationalPhoneNumber?: string;
    location?: { latitude?: number; longitude?: number };
    primaryType?: string;
    rating?: number;
    userRatingCount?: number;
  }>;
  nextPageToken?: string;
};

export class PlacesClient {
  private readonly baseUrl = "https://places.googleapis.com/v1/places:searchText";

  async searchText(input: PlacesSearchInput): Promise<PlacesSearchResult> {
    if (!env.googlePlacesApiKey) {
      throw new AppError("Falta configurar GOOGLE_PLACES_API_KEY.", 400);
    }

    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": env.googlePlacesApiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.websiteUri,places.googleMapsUri,places.nationalPhoneNumber,places.location,places.primaryType,places.rating,places.userRatingCount,nextPageToken",
      },
      body: JSON.stringify({
        textQuery: `${input.query} en ${input.city}`,
        pageToken: input.pageToken,
        maxResultCount: 20,
        locationBias: {
          circle: {
            center: {
              latitude: input.lat,
              longitude: input.lng,
            },
            radius: input.radiusMeters ?? env.googlePlacesDefaultRadiusMeters,
          },
        },
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new AppError(`Google Places devolvio un error: ${body}`, response.status);
    }

    const payload = (await response.json()) as GooglePlacesApiResponse;
    const items: ExternalPlaceRecord[] = (payload.places ?? [])
      .filter((place) => place.id && place.displayName?.text)
      .map((place) => ({
        id: place.id as string,
        displayName: place.displayName?.text as string,
        ...(place.formattedAddress ? { formattedAddress: place.formattedAddress } : {}),
        ...(place.websiteUri ? { websiteUri: place.websiteUri } : {}),
        ...(place.googleMapsUri ? { googleMapsUri: place.googleMapsUri } : {}),
        ...(place.nationalPhoneNumber ? { nationalPhoneNumber: place.nationalPhoneNumber } : {}),
        ...(place.location?.latitude !== undefined && place.location.longitude !== undefined
          ? {
              location: {
                latitude: place.location.latitude,
                longitude: place.location.longitude,
              },
            }
          : {}),
        ...(place.primaryType ? { primaryType: place.primaryType } : {}),
        ...(place.rating !== undefined ? { rating: place.rating } : {}),
        ...(place.userRatingCount !== undefined ? { userRatingCount: place.userRatingCount } : {}),
      }));

    return {
      items,
      ...(payload.nextPageToken ? { nextPageToken: payload.nextPageToken } : {}),
      rawCount: items.length,
    };
  }
}
