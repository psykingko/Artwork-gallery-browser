import type { ArtworkResponse } from "../types";

export class ArtworkApiClient {
  private readonly baseUrl = "https://api.artic.edu/api/v1/artworks";

  buildUrl(pageNumber: number): string {
    return `${this.baseUrl}?page=${pageNumber}`;
  }

  async fetchArtworksFromPage(pageNumber: number): Promise<ArtworkResponse> {
    const url = this.buildUrl(pageNumber);

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.pagination || !Array.isArray(data.data)) {
        throw new Error("Invalid API response structure");
      }

      return data as ArtworkResponse;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(
          `Failed to fetch artworks from page ${pageNumber}: ${error.message}`
        );
      }
      throw new Error(
        `Failed to fetch artworks from page ${pageNumber}: Unknown error`
      );
    }
  }
}
