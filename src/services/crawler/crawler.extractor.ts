import { load } from "cheerio";
import { SocialPlatform } from "../../generated/prisma/enums";
import { DetectedSocialLink } from "./crawler.types";

const SOCIAL_DOMAINS: Array<{ platform: SocialPlatform; matchers: string[] }> = [
  { platform: SocialPlatform.instagram, matchers: ["instagram.com"] },
  { platform: SocialPlatform.facebook, matchers: ["facebook.com", "fb.com"] },
  { platform: SocialPlatform.whatsapp, matchers: ["wa.me", "whatsapp.com", "api.whatsapp.com"] },
  { platform: SocialPlatform.tiktok, matchers: ["tiktok.com"] },
  { platform: SocialPlatform.linkedin, matchers: ["linkedin.com"] },
  { platform: SocialPlatform.youtube, matchers: ["youtube.com", "youtu.be"] },
];

const PHONE_CONTEXT_KEYWORDS = [
  "tel",
  "telefono",
  "telefono",
  "phone",
  "contacto",
  "contact",
  "llamanos",
  "llamanos",
  "llamanos al",
  "call us",
  "cel",
  "celular",
  "whatsapp",
];

export class CrawlerExtractor {
  extract(html: string, finalUrl: string) {
    const $ = load(html);
    const pageTitle = $("title").first().text().trim() || undefined;
    const rawLinks = $("a[href]")
      .map((_, element) => $(element).attr("href"))
      .get()
      .filter((value): value is string => Boolean(value));

    const socialLinksMap = new Map<string, DetectedSocialLink>();
    const whatsappLinks = new Set<string>();
    const phoneNumbers = new Set<string>();

    for (const href of rawLinks) {
      const absoluteUrl = this.toAbsoluteUrl(href, finalUrl);

      if (!absoluteUrl) {
        continue;
      }

      const social = this.detectSocialLink(absoluteUrl);
      if (social) {
        socialLinksMap.set(social.url, social);

        if (social.platform === SocialPlatform.whatsapp) {
          whatsappLinks.add(social.url);
        }
      }

      const telPhone = this.detectPhoneFromLink(absoluteUrl);
      if (telPhone) {
        phoneNumbers.add(telPhone);
      }
    }

    for (const phone of this.extractPhonesFromText($.text())) {
      phoneNumbers.add(phone);
    }

    return {
      finalUrl,
      socialLinks: Array.from(socialLinksMap.values()),
      phoneNumbers: Array.from(phoneNumbers),
      whatsappLinks: Array.from(whatsappLinks),
      ...(pageTitle ? { pageTitle } : {}),
      ok: true,
    };
  }

  private toAbsoluteUrl(href: string, baseUrl: string): string | null {
    try {
      if (href.startsWith("javascript:") || href.startsWith("#")) {
        return null;
      }

      return new URL(href, baseUrl).toString();
    } catch {
      return null;
    }
  }

  private detectSocialLink(url: string): DetectedSocialLink | null {
    const lowerUrl = url.toLowerCase();

    for (const entry of SOCIAL_DOMAINS) {
      if (entry.matchers.some((matcher) => lowerUrl.includes(matcher))) {
        return {
          platform: entry.platform,
          url,
          ...this.extractUsername(url, entry.platform),
        };
      }
    }

    return null;
  }

  private extractUsername(url: string, platform: SocialPlatform): { username?: string } {
    try {
      const parsed = new URL(url);
      const parts = parsed.pathname.split("/").filter(Boolean);
      const username = parts[parts.length - 1];

      if (!username) {
        return {};
      }

      if (platform === SocialPlatform.whatsapp && /^\d+$/.test(username)) {
        return {};
      }

      return { username };
    } catch {
      return {};
    }
  }

  private detectPhoneFromLink(url: string): string | null {
    if (!url.toLowerCase().startsWith("tel:")) {
      return null;
    }

    return url.replace(/^tel:/i, "").trim();
  }

  private extractPhonesFromText(text: string): string[] {
    const matches = text.matchAll(/(.{0,24})(\+?\d[\d\s().-]{7,}\d)(.{0,24})/g);
    const phoneNumbers = new Set<string>();

    for (const match of matches) {
      const candidate = match[2]?.trim();

      if (!candidate) {
        continue;
      }

      const before = match[1] ?? "";
      const after = match[3] ?? "";
      const context = `${before} ${after}`.toLowerCase();

      if (!this.isLikelyPhone(candidate, context)) {
        continue;
      }

      phoneNumbers.add(candidate.replace(/\s+/g, " "));
    }

    return Array.from(phoneNumbers);
  }

  private isLikelyPhone(candidate: string, context: string): boolean {
    const digitsOnly = candidate.replace(/\D/g, "");

    if (digitsOnly.length < 8 || digitsOnly.length > 15) {
      return false;
    }

    if (/^\d{4}[-/]\d{2}[-/]\d{2}$/.test(candidate)) {
      return false;
    }

    if (/^\d{8}\s*-\s*\d{8}$/.test(candidate.replace(/\s+/g, ""))) {
      return false;
    }

    if (candidate.includes(".") && !candidate.trim().startsWith("+")) {
      return false;
    }

    const hasContextKeyword = PHONE_CONTEXT_KEYWORDS.some((keyword) => context.includes(keyword));

    if (!hasContextKeyword && !candidate.trim().startsWith("+")) {
      return false;
    }

    return true;
  }
}
