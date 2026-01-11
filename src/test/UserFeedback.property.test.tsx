import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import fc from "fast-check";
import { render, screen, cleanup } from "@testing-library/react";
import { SelectionSummary } from "../components/SelectionSummary";
import { ErrorMessage } from "../components/ErrorMessage";
import { GalleryBrowser } from "../components/GalleryBrowser";
import { ArtworkApiClient } from "../services/ArtworkApiClient";

// Mock the API client
vi.mock("../services/ArtworkApiClient");

describe("Property Tests - User Feedback Completeness", () => {
  let mockApiClient: any;
  let mockFetchArtworksFromPage: any;

  beforeEach(() => {
    mockFetchArtworksFromPage = vi.fn();
    mockApiClient = {
      fetchArtworksFromPage: mockFetchArtworksFromPage,
    };

    // Mock the constructor to return our mock instance
    (ArtworkApiClient as any).mockImplementation(() => mockApiClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
    cleanup(); // Clean up DOM after each test
  });

  test("Property 13: User Feedback Completeness - Feature: artwork-gallery-browser, Property 13: User Feedback Completeness", async () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }), // Generate selection counts
        fc.boolean(), // Generate whether to show clear button
        (selectionCount, shouldShowClear) => {
          // Clean up before each iteration
          cleanup();

          const mockClearAll = vi.fn();

          // Test SelectionSummary component for selection count feedback
          render(
            <SelectionSummary
              selectionCount={selectionCount}
              onClearAll={mockClearAll}
            />
          );

          // Verify selection count is displayed
          expect(screen.getByText(`${selectionCount}`)).toBeInTheDocument();
          expect(screen.getByText("Selected Artworks:")).toBeInTheDocument();

          // Verify clear button appears when there are selections
          if (selectionCount > 0) {
            expect(screen.getByText("Clear All")).toBeInTheDocument();
          } else {
            expect(screen.queryByText("Clear All")).not.toBeInTheDocument();
          }

          return true;
        }
      ),
      { numRuns: 50 } // Reduced iterations to avoid DOM buildup
    );
  });

  test("Property 13 Error Messages: Error Message Feedback", () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 3, maxLength: 30 })
          .filter(
            (s) =>
              s.trim().length > 2 &&
              /^[a-zA-Z0-9\s.!?-]+$/.test(s) &&
              !s.includes(",")
          ), // Generate safe error messages without commas
        fc.oneof(
          fc.constant("error"),
          fc.constant("warn"),
          fc.constant("info")
        ), // Generate severity levels
        fc.boolean(), // Generate whether to show retry button
        (errorMessage, severity, showRetry) => {
          // Clean up before each iteration
          cleanup();

          const mockRetry = vi.fn();
          const cleanMessage = errorMessage.trim();

          // Test ErrorMessage component for error feedback
          render(
            <ErrorMessage
              message={cleanMessage}
              severity={severity as any}
              onRetry={showRetry ? mockRetry : undefined}
            />
          );

          // Verify error message is displayed using getAllByText for multiple matches
          const messageElements = screen.getAllByText((content, element) => {
            return element?.textContent?.includes(cleanMessage) || false;
          });
          expect(messageElements.length).toBeGreaterThan(0);

          // Verify retry button appears when onRetry is provided
          if (showRetry) {
            expect(screen.getByText("Retry")).toBeInTheDocument();
          } else {
            expect(screen.queryByText("Retry")).not.toBeInTheDocument();
          }

          return true;
        }
      ),
      { numRuns: 25 } // Reduced iterations to avoid DOM buildup
    );
  });

  test("Property 13 Integration: Complete User Feedback in GalleryBrowser", async () => {
    // Test error state feedback
    const errorMessage = "Failed to load artworks";
    mockFetchArtworksFromPage.mockRejectedValue(new Error(errorMessage));

    render(<GalleryBrowser />);

    // Wait for error state
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Verify error message is displayed
    expect(screen.getByText(errorMessage)).toBeInTheDocument();

    // Test successful state with selection feedback
    const mockResponse = {
      data: Array.from({ length: 5 }, (_, i) => ({
        id: i + 1,
        title: `Artwork ${i + 1}`,
        place_of_origin: "Test Origin",
        artist_display: "Test Artist",
        inscriptions: "Test Inscriptions",
        date_start: 1900,
        date_end: 2000,
      })),
      pagination: {
        total: 100,
        limit: 12,
        offset: 0,
        total_pages: 9,
        current_page: 1,
      },
    };

    mockFetchArtworksFromPage.mockResolvedValue(mockResponse);

    // Re-render with successful response
    render(<GalleryBrowser />);

    // Wait for successful load
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Verify selection summary is present (should show 0 initially)
    expect(screen.getByText("Selected Artworks:")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  test("Property 13 Validation: Feedback Completeness Requirements", () => {
    fc.assert(
      fc.property(
        fc.record({
          selectionCount: fc.integer({ min: 0, max: 100 }),
          hasError: fc.boolean(),
          isLoading: fc.boolean(),
          errorMessage: fc
            .string({ minLength: 3, maxLength: 30 })
            .filter(
              (s) =>
                s.trim().length > 2 &&
                /^[a-zA-Z0-9\s.!?-]+$/.test(s) &&
                !s.includes(",")
            )
            .map((s) => s.trim()), // Generate safe error messages without commas
        }),
        (state) => {
          // Clean up before each iteration
          cleanup();

          // Test that all required feedback elements are present based on state

          if (state.selectionCount >= 0) {
            // Selection count feedback should always be available
            const mockClearAll = vi.fn();
            render(
              <SelectionSummary
                selectionCount={state.selectionCount}
                onClearAll={mockClearAll}
              />
            );

            // Verify selection count display
            expect(screen.getByText("Selected Artworks:")).toBeInTheDocument();
            expect(
              screen.getByText(`${state.selectionCount}`)
            ).toBeInTheDocument();
          }

          if (state.hasError && state.errorMessage.length > 1) {
            // Error feedback should be comprehensive
            render(<ErrorMessage message={state.errorMessage} />);

            // Use getAllByText to handle multiple matches
            const messageElements = screen.getAllByText((content, element) => {
              return (
                element?.textContent?.includes(state.errorMessage) || false
              );
            });
            expect(messageElements.length).toBeGreaterThan(0);
          }

          return true;
        }
      ),
      { numRuns: 25 } // Reduced iterations to avoid DOM buildup
    );
  });
});
