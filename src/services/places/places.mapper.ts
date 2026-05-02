import { NormalizationService } from "../normalization/normalization.service";
import { ExternalPlaceRecord, MappedPlaceRecord } from "./places.types";

export class PlacesMapper {
  constructor(private readonly normalizationService: NormalizationService) {}

  toMappedPlaceRecord(place: ExternalPlaceRecord, city: string): MappedPlaceRecord {
    const normalized = this.normalizationService.normalizeBusiness({
      name: place.displayName,
      city,
      ...(place.websiteUri ? { website: place.websiteUri } : {}),
    });

    return {
      googlePlaceId: place.id,
      name: place.displayName,
      normalizedName: normalized.normalizedName,
      city,
      ...(place.primaryType ? { category: place.primaryType } : {}),
      ...(place.formattedAddress ? { address: place.formattedAddress } : {}),
      ...(place.websiteUri ? { website: place.websiteUri } : {}),
      ...(place.googleMapsUri ? { googleMapsUrl: place.googleMapsUri } : {}),
      ...(place.nationalPhoneNumber ? { phone: place.nationalPhoneNumber } : {}),
      ...(place.location
        ? {
            lat: place.location.latitude,
            lng: place.location.longitude,
          }
        : {}),
      ...(place.rating !== undefined ? { googleRating: place.rating } : {}),
      ...(place.userRatingCount !== undefined ? { googleReviewsCount: place.userRatingCount } : {}),
      rawPayload: place,
    };
  }
}
