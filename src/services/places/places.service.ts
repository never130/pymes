import { SourceType } from "../../generated/prisma/enums";
import { BusinessesService } from "../../modules/businesses/businesses.service";
import { MetricsService } from "../../modules/metrics/metrics.service";
import { PhonesService } from "../../modules/phones/phones.service";
import { SourcesService } from "../../modules/sources/sources.service";
import { NormalizationService } from "../normalization/normalization.service";
import { PlacesClient } from "./places.client";
import { PlacesMapper } from "./places.mapper";
import { PlacesSearchInput } from "./places.types";

export class PlacesService {
  constructor(
    private readonly client: PlacesClient,
    private readonly mapper: PlacesMapper,
    private readonly businessesService: BusinessesService,
    private readonly sourcesService: SourcesService,
    private readonly phonesService: PhonesService,
    private readonly metricsService: MetricsService,
    private readonly normalizationService: NormalizationService,
  ) {}

  async search(input: PlacesSearchInput) {
    const result = await this.client.searchText(input);

    return {
      ...result,
      items: result.items.map((item) => this.mapper.toMappedPlaceRecord(item, input.city)),
    };
  }

  async discoverAndPersist(input: PlacesSearchInput) {
    const result = await this.search(input);
    const persisted = [];

    for (const item of result.items) {
      const business = await this.businessesService.upsert({
        name: item.name,
        normalizedName: item.normalizedName,
        city: item.city,
        ...(item.category ? { category: item.category } : {}),
        ...(item.address ? { address: item.address } : {}),
        ...(item.website ? { website: this.normalizationService.normalizeWebsite(item.website) } : {}),
        ...(item.googlePlaceId ? { googlePlaceId: item.googlePlaceId } : {}),
        ...(item.googleMapsUrl ? { googleMapsUrl: item.googleMapsUrl } : {}),
        ...(item.lat !== undefined ? { lat: item.lat } : {}),
        ...(item.lng !== undefined ? { lng: item.lng } : {}),
      });

      await this.sourcesService.createIfNotExists({
        businessId: business.id,
        sourceType: SourceType.google_places,
        externalId: item.googlePlaceId,
        ...(item.googleMapsUrl ? { sourceUrl: item.googleMapsUrl } : {}),
        rawPayload: item.rawPayload,
      });

      if (item.phone) {
        await this.phonesService.createIfNotExists({
          businessId: business.id,
          phoneRaw: item.phone,
          phoneNormalized: this.normalizationService.normalizePhone(item.phone),
          sourceType: SourceType.google_places,
          ...(item.googleMapsUrl ? { sourceUrl: item.googleMapsUrl } : {}),
          confidenceScore: 90,
        });
      }

      await this.metricsService.upsert({
        businessId: business.id,
        ...(item.googleRating !== undefined ? { googleRating: item.googleRating } : {}),
        ...(item.googleReviewsCount !== undefined ? { googleReviewsCount: item.googleReviewsCount } : {}),
        hasWebsite: Boolean(item.website),
      });

      await this.metricsService.recalculateMetrics(business.id);

      persisted.push({
        businessId: business.id,
        googlePlaceId: item.googlePlaceId,
        name: business.name,
      });
    }

    return {
      count: persisted.length,
      items: persisted,
      nextPageToken: result.nextPageToken,
    };
  }
}
