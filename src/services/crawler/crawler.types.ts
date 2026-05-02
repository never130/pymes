import { SocialPlatform } from "../../generated/prisma/enums";

export type CrawlWebsiteInput = {
  url: string;
  timeoutMs?: number;
};

export type DetectedSocialLink = {
  platform: SocialPlatform;
  url: string;
  username?: string;
};

export type CrawlWebsiteResult = {
  finalUrl: string;
  socialLinks: DetectedSocialLink[];
  phoneNumbers: string[];
  whatsappLinks: string[];
  pageTitle?: string;
  ok: boolean;
};
