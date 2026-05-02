import { env } from "../../config/env";
import { AppError } from "../../shared/errors/app-error";
import { CrawlWebsiteInput } from "./crawler.types";

export class CrawlerClient {
  async fetchHtml(input: CrawlWebsiteInput) {
    const controller = new AbortController();
    const timeoutMs = input.timeoutMs ?? env.crawlerTimeoutMs;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(input.url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": env.crawlerUserAgent,
          Accept: "text/html,application/xhtml+xml",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new AppError(`No se pudo acceder al website: ${response.status} ${response.statusText}`, response.status);
      }

      const html = await response.text();

      return {
        html,
        finalUrl: response.url,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw new AppError("Timeout al intentar crawlear el website.", 408);
      }

      throw new AppError("No se pudo obtener el HTML del website.", 500);
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
