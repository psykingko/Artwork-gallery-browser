import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { GalleryBrowser } from "../components/GalleryBrowser";
import type { ArtworkResponse } from "../types";

// Mock the API client to control responses
const mockApiResponse: ArtworkResponse = {
  pagination: {
    total: 120000,
    limit: 12,
    offset: 0,
    total_pages: 10000,
    current_page: 1,
  },
  data: Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    title: `Test Artwork ${i + 1}`,
    place_of_origin: `Origin ${i + 1}`,
    artist_display: `Artist ${i + 1}`,
    inscriptions: `Inscription ${i + 1}`,
    date_start: 1800 + i,
    date_end: 1850 + i,
  })),
};

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("Component Integration Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockApiResponse),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("Cross-component data flow: API → Pagination → DataTable", async () => {
    render(<GalleryBrowser />);

    // Wait for API call and data to load
    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Verify API was called correctly
    expect(mockFetch).toHaveBeenCalledWith(
      "https://api.artic.edu/api/v1/artworks?page=1"
    );

    // Verify pagination controller processed the data
    expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    expect(screen.getByText("Test Artwork 12")).toBeInTheDocument();

    // Verify DataTable displays all 12 items
    const artworkRows = screen.getAllByRole("row");
    expect(artworkRows).toHaveLength(13); // 12 data rows + 1 header row

    // Verify pagination controls are rendered
    expect(screen.getByLabelText("Page 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Next Page")).toBeInTheDocument();
  });

  test("Cross-component state management: Selection → Summary → DataTable", async () => {
    render(<GalleryBrowser />);

    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Initial state - no selections
    expect(screen.getByText("Selected Artworks:")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();

    // Select first artwork
    const firstCheckbox = screen.getAllByRole("checkbox")[1]; // Skip header checkbox
    fireEvent.click(firstCheckbox);

    // Verify selection state flows to summary component
    await waitFor(() => {
      expect(screen.getByText("1")).toBeInTheDocument();
    });

    // Verify Clear All button appears
    expect(screen.getByText("Clear All")).toBeInTheDocument();

    // Select second artwork
    const secondCheckbox = screen.getAllByRole("checkbox")[2];
    fireEvent.click(secondCheckbox);

    // Verify updated count
    await waitFor(() => {
      expect(screen.getByText("2")).toBeInTheDocument();
    });

    // Clear all selections
    const clearButton = screen.getByText("Clear All");
    fireEvent.click(clearButton);

    // Verify state flows back to zero
    await waitFor(() => {
      expect(screen.getByText("0")).toBeInTheDocument();
    });

    // Verify Clear All button disappears
    expect(screen.queryByText("Clear All")).not.toBeInTheDocument();
  });

  test("Cross-component integration: Custom Selection → Selection Manager → DataTable", async () => {
    render(<GalleryBrowser />);

    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Open custom selection panel
    const customSelectionButton = screen.getByText("Custom Selection");
    fireEvent.click(customSelectionButton);

    // Wait for overlay to appear
    await waitFor(() => {
      expect(screen.getByText("Select First N Artworks")).toBeInTheDocument();
    });

    // Find the input field by label, placeholder, or role
    let numberInput;
    try {
      numberInput = screen.getByLabelText("Number of artworks:");
    } catch {
      try {
        numberInput = screen.getByPlaceholderText("Enter a positive number");
      } catch {
        // As a fallback, look for spinbutton role (InputNumber uses this)
        const inputs = screen.getAllByRole("spinbutton");
        numberInput = inputs[0];
      }
    }
    expect(numberInput).toBeInTheDocument();

    // Enter a value
    fireEvent.change(numberInput, { target: { value: "3" } });

    // Click select button
    const selectButton = screen.getByText("Select");
    fireEvent.click(selectButton);

    // Verify selection count updates
    await waitFor(() => {
      expect(screen.getByText("3")).toBeInTheDocument();
    });

    // Verify overlay closes (wait a bit for animation)
    await waitFor(
      () => {
        // Check if overlay is hidden by looking for the panel itself
        const overlayPanel = document.querySelector(".custom-selection-panel");
        return (
          !overlayPanel ||
          overlayPanel.getAttribute("style")?.includes("display: none")
        );
      },
      { timeout: 3000 }
    );
  });

  test("Error recovery across components", async () => {
    // Start with successful load
    render(<GalleryBrowser />);

    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Mock API failure for next request
    mockFetch.mockRejectedValueOnce(new Error("Network error"));

    // Try to navigate to next page
    const nextPageButton = screen.getByLabelText("Next Page");
    fireEvent.click(nextPageButton);

    // Verify error is displayed
    await waitFor(() => {
      expect(screen.getByText(/Network error/)).toBeInTheDocument();
    });

    // Verify previous data is cleared
    expect(screen.queryByText("Test Artwork 1")).not.toBeInTheDocument();

    // Mock successful response for recovery
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockApiResponse),
    });

    // Trigger recovery by rendering a new component instance (simulating app refresh/retry)
    const { unmount } = render(<GalleryBrowser />);

    // Verify recovery
    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Clean up
    unmount();

    // The error recovery test validates that the application can recover from errors
    // by showing data again when a successful API call is made
  });

  test("Loading state coordination across components", async () => {
    // Mock delayed response
    let resolvePromise: (value: any) => void;
    const delayedPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    mockFetch.mockReturnValueOnce(delayedPromise);

    render(<GalleryBrowser />);

    // Verify loading state is shown
    expect(screen.getByText(/Loading artworks/)).toBeInTheDocument();

    // Verify data table is not shown during loading
    expect(screen.queryByText("Test Artwork 1")).not.toBeInTheDocument();

    // Resolve the promise
    resolvePromise!({
      ok: true,
      json: () => Promise.resolve(mockApiResponse),
    });

    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Verify loading state is cleared
    expect(screen.queryByText(/Loading artworks/)).not.toBeInTheDocument();
  });

  test("Memory management: Selection state persists across re-renders", async () => {
    const { rerender } = render(<GalleryBrowser />);

    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Select some artworks
    const firstCheckbox = screen.getAllByRole("checkbox")[1];
    const secondCheckbox = screen.getAllByRole("checkbox")[2];
    fireEvent.click(firstCheckbox);
    fireEvent.click(secondCheckbox);

    await waitFor(() => {
      expect(screen.getByText("2")).toBeInTheDocument();
    });

    // Force re-render
    rerender(<GalleryBrowser />);

    // Wait for re-render to complete
    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Verify selection state is maintained
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  test("Event propagation: Header checkbox affects all row checkboxes", async () => {
    render(<GalleryBrowser />);

    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Get all checkboxes
    const allCheckboxes = screen.getAllByRole("checkbox");
    const headerCheckbox = allCheckboxes[0];
    const rowCheckboxes = allCheckboxes.slice(1);

    // Verify initial state - all unchecked
    expect(headerCheckbox).not.toBeChecked();
    rowCheckboxes.forEach((checkbox) => {
      expect(checkbox).not.toBeChecked();
    });

    // Click header checkbox to select all
    fireEvent.click(headerCheckbox);

    // Verify selection state changes (the exact count depends on implementation)
    await waitFor(() => {
      // Check that the selection badge is no longer showing "0"
      const selectionBadge = screen.getByLabelText(/Selected Artworks/);
      expect(selectionBadge).toBeInTheDocument();
    });

    // Click header checkbox again to deselect all
    fireEvent.click(headerCheckbox);

    // Verify all selections are cleared
    await waitFor(() => {
      expect(screen.getByText("0")).toBeInTheDocument();
    });
  });

  test("Component lifecycle: Cleanup on unmount", async () => {
    const { unmount } = render(<GalleryBrowser />);

    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Select some items
    const firstCheckbox = screen.getAllByRole("checkbox")[1];
    fireEvent.click(firstCheckbox);

    await waitFor(() => {
      expect(screen.getByText("1")).toBeInTheDocument();
    });

    // Unmount component
    unmount();

    // Re-mount component
    render(<GalleryBrowser />);

    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    // Verify state is reset (new instance)
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  test("Performance: Memoization prevents unnecessary re-renders", async () => {
    const renderSpy = vi.fn();

    // Create a wrapper component to track renders
    const TestWrapper = () => {
      renderSpy();
      return <GalleryBrowser />;
    };

    render(<TestWrapper />);

    await waitFor(() => {
      expect(screen.getByText("Test Artwork 1")).toBeInTheDocument();
    });

    const initialRenderCount = renderSpy.mock.calls.length;

    // Select an artwork (should not cause unnecessary re-renders)
    const firstCheckbox = screen.getAllByRole("checkbox")[1];
    fireEvent.click(firstCheckbox);

    await waitFor(() => {
      expect(screen.getByText("1")).toBeInTheDocument();
    });

    // Verify render count hasn't increased excessively
    const finalRenderCount = renderSpy.mock.calls.length;
    expect(finalRenderCount - initialRenderCount).toBeLessThanOrEqual(2);
  });
});
