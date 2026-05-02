import { BusinessesRepository } from "../../modules/businesses/businesses.repository";
import { DuplicateCandidate } from "./dedupe.types";

export class DedupeService {
  constructor(private readonly businessesRepository: BusinessesRepository) {}

  async findDuplicateCandidates(businessId: string): Promise<DuplicateCandidate[]> {
    const business = await this.businessesRepository.findById(businessId);

    if (!business) {
      return [];
    }

    const candidates = await this.businessesRepository.findManyByNormalizedName(
      business.normalizedName,
      business.city,
    );

    return candidates
      .filter((candidate) => candidate.id !== business.id)
      .map((candidate) => {
        const sameWebsite =
          business.website &&
          candidate.website &&
          business.website.toLowerCase() === candidate.website.toLowerCase();
        const sharedPhone = business.phones.some((phone) =>
          candidate.phones.some(
            (candidatePhone) =>
              Boolean(phone.phoneNormalized) &&
              phone.phoneNormalized === candidatePhone.phoneNormalized,
          ),
        );
        const samePlaceId =
          business.googlePlaceId &&
          candidate.googlePlaceId &&
          business.googlePlaceId === candidate.googlePlaceId;
        const exactSameNormalizedName = business.normalizedName === candidate.normalizedName;
        const closeCoordinates =
          business.lat &&
          business.lng &&
          candidate.lat &&
          candidate.lng &&
          Math.abs(Number(business.lat) - Number(candidate.lat)) < 0.002 &&
          Math.abs(Number(business.lng) - Number(candidate.lng)) < 0.002;

        const score = samePlaceId
          ? 100
          : sameWebsite
            ? 95
            : sharedPhone && exactSameNormalizedName
              ? 92
              : sharedPhone
                ? 85
                : exactSameNormalizedName && closeCoordinates
                  ? 82
                  : exactSameNormalizedName
                    ? 72
                    : 65;
        const reason = samePlaceId
          ? "Mismo googlePlaceId"
          : sameWebsite
            ? "Mismo website"
            : sharedPhone && exactSameNormalizedName
              ? "Telefono coincidente y mismo nombre normalizado"
              : sharedPhone
              ? "Telefono normalizado coincidente"
              : exactSameNormalizedName && closeCoordinates
                ? "Nombre normalizado igual y coordenadas cercanas"
              : "Nombre normalizado similar";

        return {
          businessId: business.id,
          candidateBusinessId: candidate.id,
          reason,
          score,
          mergeable: score >= 95,
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  async listGlobalDuplicateCandidates(): Promise<DuplicateCandidate[]> {
    const businesses = await this.businessesRepository.listAll();
    const results: DuplicateCandidate[] = [];

    for (const business of businesses) {
      const candidates = await this.findDuplicateCandidates(business.id);

      for (const candidate of candidates) {
        const alreadyAdded = results.some(
          (item) =>
            (item.businessId === candidate.businessId &&
              item.candidateBusinessId === candidate.candidateBusinessId) ||
            (item.businessId === candidate.candidateBusinessId &&
              item.candidateBusinessId === candidate.businessId),
        );

        if (!alreadyAdded) {
          results.push(candidate);
        }
      }
    }

    return results.sort((a, b) => b.score - a.score);
  }

  async listMergeableDuplicates(minScore = 95): Promise<DuplicateCandidate[]> {
    const candidates = await this.listGlobalDuplicateCandidates();
    return candidates.filter((candidate) => candidate.score >= minScore);
  }

  async mergeSafeDuplicates(minScore = 95) {
    const candidates = await this.listMergeableDuplicates(minScore);
    const merged: Array<{ primaryId: string; duplicateId: string; score: number }> = [];
    const consumedIds = new Set<string>();

    for (const candidate of candidates) {
      if (consumedIds.has(candidate.businessId) || consumedIds.has(candidate.candidateBusinessId)) {
        continue;
      }

      const primaryId = candidate.businessId;
      const duplicateId = candidate.candidateBusinessId;

      await this.businessesRepository.mergeBusinesses(primaryId, duplicateId);

      consumedIds.add(primaryId);
      consumedIds.add(duplicateId);
      merged.push({
        primaryId,
        duplicateId,
        score: candidate.score,
      });
    }

    return merged;
  }
}
