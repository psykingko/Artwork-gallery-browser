import { describe, test, expect, vi } from "vitest";
import fc from "fast-check";
import { ArtworkApiClient } from "../services/ArtworkApiClient";

describe("Property Tests - API Client", () => {
  test("Property 1: API Client Correctness - Feature: artwork-gallery-browser, Property 1: API Client Correctness", () => {
    const apiClient = new ArtworkApiClient();

    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }), // Generate valid page numbers
        (pageNumber) => {
          // Test URL construction correctness
          const url = apiClient.buildUrl(pageNumber);

          // Verify the URL contains the correct base URL
          expect(url).toContain("https://api.artic.edu/api/v1/artworks");

          // Verify the URL contains the page parameter
          expect(url).toContain(`page=${pageNumber}`);

          // Verify the URL format is correct
          expect(url).toBe(
            `https://api.artic.edu/api/v1/artworks?page=${pageNumber}`
          );

          // Verify page number is positive
          expect(pageNumber).toBeGreaterThan(0);

          // Additional validation: URL should be a valid URL
          expect(() => new URL(url)).not.toThrow();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test("Property 1 Edge Cases: API Client URL Construction", () => {
    const apiClient = new ArtworkApiClient();

    // Test specific edge cases
    expect(apiClient.buildUrl(1)).toBe(
      "https://api.artic.edu/api/v1/artworks?page=1"
    );
    expect(apiClient.buildUrl(999)).toBe(
      "https://api.artic.edu/api/v1/artworks?page=999"
    );
    expect(apiClient.buildUrl(42)).toBe(
      "https://api.artic.edu/api/v1/artworks?page=42"
    );
  });

  test("Property 11: Error Handling Robustness - Feature: artwork-gallery-browser, Property 11: Error Handling Robustness", async () => {
    const apiClient = new ArtworkApiClient();

    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 1000 }), // Generate valid page numbers
        fc.oneof(
          fc.constant(404), // Not found
          fc.constant(500), // Server error
          fc.constant(503), // Service unavailable
          fc.constant(429) // Rate limited
        ), // Generate various HTTP error status codes
        async (pageNumber, errorStatus) => {
          // Mock fetch to simulate different error conditions
          const originalFetch = global.fetch;

          try {
            // Mock fetch to return error response
            global.fetch = vi.fn().mockResolvedValue({
              ok: false,
              status: errorStatus,
              json: vi.fn().mockResolvedValue({}),
            });

            // Test that API client handles errors gracefully
            let errorThrown = false;
            let caughtError: Error | null = null;

            try {
              await apiClient.fetchArtworksFromPage(pageNumber);
            } catch (error) {
              errorThrown = true;
              caughtError = error as Error;
            }

            // Verify error was thrown
            expect(errorThrown).toBe(true);
            expect(caughtError).toBeInstanceOf(Error);
            expect(caughtError!.message).toContain(
              `Failed to fetch artworks from page ${pageNumber}`
            );
            expect(caughtError!.message).toContain(
              `HTTP error! status: ${errorStatus}`
            );

            return true;
          } finally {
            // Restore original fetch
            global.fetch = originalFetch;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test("Property 11 Edge Cases: Network and Parse Error Handling", async () => {
    const apiClient = new ArtworkApiClient();
    const originalFetch = global.fetch;

    try {
      // Test network error
      global.fetch = vi.fn().mockRejectedValue(new Error("Network error"));

      await expect(apiClient.fetchArtworksFromPage(1)).rejects.toThrow(
        "Failed to fetch artworks from page 1: Network error"
      );

      // Test invalid JSON response
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockRejectedValue(new Error("Invalid JSON")),
      });

      await expect(apiClient.fetchArtworksFromPage(1)).rejects.toThrow(
        "Failed to fetch artworks from page 1: Invalid JSON"
      );

      // Test invalid response structure
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ invalid: "structure" }),
      });

      await expect(apiClient.fetchArtworksFromPage(1)).rejects.toThrow(
        "Failed to fetch artworks from page 1: Invalid API response structure"
      );
    } finally {
      global.fetch = originalFetch;
    }
  });
});
