import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import fc from "fast-check";
import { render, screen, cleanup } from "@testing-library/react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { GalleryBrowser } from "../components/GalleryBrowser";
import { ArtworkApiClient } from "../services/ArtworkApiClient";

// Mock the API client
vi.mock("../services/ArtworkApiClient");

describe("Property Tests - Loading State Feedback", () => {
  let mockApiClient: any;
  let mockFetchArtworksFromPage: any;

  beforeEach(() => {
    cleanup(); // Clean up before each test
    mockFetchArtworksFromPage = vi.fn();
    mockApiClient = {
      fetchArtworksFromPage: mockFetchArtworksFromPage,
    };

    // Mock the constructor to return our mock instance
    (ArtworkApiClient as any).mockImplementation(() => mockApiClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
    cleanup(); // Clean up after each test
  });

  test("Property 12: Loading State Feedback - Feature: artwork-gallery-browser, Property 12: Loading State Feedback", async () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 5, maxLength: 100 })
          .filter((s) => {
            const trimmed = s.trim();
            // Generate realistic loading messages: at least 5 chars, no excessive whitespace
            return (
              (trimmed.length >= 5 && trimmed.includes(" ") === false) ||
              (trimmed.includes(" ") &&
                trimmed.split(" ").every((word) => word.length > 0))
            );
          })
          .map((s) => s.trim()), // Normalize whitespace to match React Testing Library behavior
        fc.oneof(
          fc.constant("small"),
          fc.constant("medium"),
          fc.constant("large")
        ), // Generate spinner sizes
        (message, size) => {
          // Clean up before each iteration
          cleanup();

          // Test LoadingSpinner component directly
          render(<LoadingSpinner message={message} size={size as any} />);

          // Use specific selector to find the loading message paragraph
          const normalizedMessage = message.replace(/\s+/g, " ").trim();
          const loadingMessage = screen.getByText(normalizedMessage);
          expect(loadingMessage).toBeInTheDocument();

          // Verify spinner is present (ProgressSpinner renders with specific class)
          const spinnerContainer = loadingMessage.parentElement;
          expect(spinnerContainer).toHaveClass("loading-spinner-container");

          return true;
        }
      ),
      { numRuns: 50 } // Reduced iterations to avoid DOM buildup
    );
  });

  test("Property 12 Edge Cases: Loading State in GalleryBrowser", async () => {
    // Create a promise that we can control to simulate loading state
    let resolvePromise: (value: any) => void;
    const loadingPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    mockFetchArtworksFromPage.mockReturnValue(loadingPromise);

    // Render GalleryBrowser which should show loading state
    render(<GalleryBrowser />);

    // Verify loading message is displayed during API call
    expect(
      screen.getByText("Loading artworks from the Art Institute of Chicago...")
    ).toBeInTheDocument();

    // Verify loading spinner container is present
    expect(
      screen.getByText("Loading artworks from the Art Institute of Chicago...")
        .parentElement
    ).toHaveClass("loading-spinner-container");

    // Resolve the promise to complete loading
    const mockResponse = {
      data: [],
      pagination: {
        total: 0,
        limit: 12,
        offset: 0,
        total_pages: 0,
        current_page: 1,
      },
    };

    resolvePromise!(mockResponse);

    // Wait for state update
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  test("Property 12 Validation: Loading Message Descriptiveness", () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 5, maxLength: 200 })
          .filter((s) => {
            const trimmed = s.trim();
            // Generate meaningful messages with actual content
            return (
              trimmed.length >= 5 &&
              /[a-zA-Z]/.test(trimmed) && // Contains at least one letter
              trimmed.split(/\s+/).length >= 1
            ); // Has meaningful words
          })
          .map((s) => s.trim()), // Normalize whitespace
        (message) => {
          // Clean up before each iteration
          cleanup();

          render(<LoadingSpinner message={message} />);

          // Use simple text matching since we've normalized the message
          const normalizedMessage = message.replace(/\s+/g, " ").trim();
          const displayedMessage = screen.getByText(normalizedMessage);
          expect(displayedMessage).toBeInTheDocument();

          // Verify message is descriptive (contains actual content)
          expect(message.length).toBeGreaterThanOrEqual(5);
          expect(/[a-zA-Z]/.test(message)).toBe(true);

          return true;
        }
      ),
      { numRuns: 50 } // Reduced iterations to avoid DOM buildup
    );
  });
});
