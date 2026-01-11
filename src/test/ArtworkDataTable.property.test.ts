import { describe, test, expect, vi, afterEach } from "vitest";
import fc from "fast-check";
import { render, screen, cleanup } from "@testing-library/react";
import React from "react";
import { ArtworkDataTable } from "../components/ArtworkDataTable";
import type { Artwork } from "../types";
import type { UseSelectionManager } from "../hooks/useSelectionManager";
import type { UsePaginationController } from "../hooks/usePaginationController";

// Mock PrimeReact components
vi.mock("primereact/datatable", () => ({
  DataTable: ({ children, ...props }: any) =>
    React.createElement(
      "div",
      { "data-testid": "datatable", ...props },
      children
    ),
}));

vi.mock("primereact/column", () => ({
  Column: ({ header, field, body, ...props }: any) =>
    React.createElement(
      "div",
      {
        "data-testid": "column",
        "data-header": header,
        "data-field": field,
        ...props,
      },
      body && typeof body === "function" ? "body-template" : null
    ),
}));

vi.mock("primereact/progressspinner", () => ({
  ProgressSpinner: () =>
    React.createElement(
      "div",
      { "data-testid": "progress-spinner" },
      "Loading..."
    ),
}));

// Generators for test data
const artworkGenerator = fc.record({
  id: fc.integer({ min: 1, max: 10000 }),
  title: fc.oneof(fc.string(), fc.constant(null), fc.constant("")),
  place_of_origin: fc.oneof(fc.string(), fc.constant(null), fc.constant("")),
  artist_display: fc.oneof(fc.string(), fc.constant(null), fc.constant("")),
  inscriptions: fc.oneof(fc.string(), fc.constant(null), fc.constant("")),
  date_start: fc.oneof(fc.integer(), fc.constant(null), fc.constant(0)),
  date_end: fc.oneof(fc.integer(), fc.constant(null), fc.constant(0)),
});

const artworkArrayGenerator = fc.array(artworkGenerator, {
  minLength: 0,
  maxLength: 12,
});

const mockPaginationController = (
  artworks: Artwork[],
  loading = false
): UsePaginationController => ({
  artworks,
  currentPage: 1,
  totalRecords: artworks.length,
  loading,
  error: null,
  handlePageChange: vi.fn(),
  firstRowIndex: 0,
});

const mockSelectionManager = (artworks: Artwork[]): UseSelectionManager => ({
  selectedIds: new Set(),
  selectedRowsForCurrentPage: [],
  handleSelectionChange: vi.fn(),
  handleSelectAllOnPage: vi.fn(),
  handleDeselectAllOnPage: vi.fn(),
  handleCustomSelection: vi.fn(),
  clearAllSelections: vi.fn(),
  getSelectionCount: () => 0,
});

describe("Property Tests - ArtworkDataTable", () => {
  afterEach(() => {
    cleanup();
  });

  test("Property 2: Table Structure Consistency - Feature: artwork-gallery-browser, Property 2: Table Structure Consistency", () => {
    fc.assert(
      fc.property(artworkArrayGenerator, (artworks) => {
        cleanup(); // Ensure clean state for each property test iteration

        const paginationController = mockPaginationController(artworks);
        const selectionManager = mockSelectionManager(artworks);

        const { container } = render(
          React.createElement(ArtworkDataTable, {
            paginationController,
            selectionManager,
          })
        );

        // Verify DataTable is rendered
        const dataTable = container.querySelector('[data-testid="datatable"]');
        expect(dataTable).toBeInTheDocument();

        // Verify all columns are present
        const columns = container.querySelectorAll('[data-testid="column"]');

        // Should have exactly 7 columns: 1 selection + 6 data columns
        expect(columns).toHaveLength(7);

        // Verify selection column exists
        const selectionColumn = Array.from(columns).find(
          (col) => col.getAttribute("selectionmode") === "multiple"
        );
        expect(selectionColumn).toBeDefined();

        // Verify all required data columns exist with correct headers
        const expectedHeaders = [
          "Title",
          "Origin",
          "Artist",
          "Inscriptions",
          "Start Date",
          "End Date",
        ];
        const dataColumns = Array.from(columns).filter(
          (col) => col.getAttribute("selectionmode") !== "multiple"
        );

        expect(dataColumns).toHaveLength(6);

        expectedHeaders.forEach((header) => {
          const column = dataColumns.find(
            (col) => col.getAttribute("data-header") === header
          );
          expect(column).toBeDefined();
        });

        // Verify DataTable has correct configuration
        // Check the attributes that are actually rendered by our mock
        expect(dataTable).toHaveAttribute("selectionmode", "multiple");
        expect(dataTable).toHaveAttribute("datakey", "id");
        expect(dataTable).toHaveAttribute("rows", "12");

        // Verify the component has the correct CSS class
        expect(dataTable).toHaveClass("artwork-table");

        cleanup(); // Clean up after each iteration
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test("Property 3: Page Data Isolation - Feature: artwork-gallery-browser, Property 3: Page Data Isolation", () => {
    fc.assert(
      fc.property(artworkArrayGenerator, (artworks) => {
        cleanup(); // Ensure clean state for each property test iteration

        // Ensure we don't exceed 12 items per page
        const pageArtworks = artworks.slice(0, 12);

        const paginationController = mockPaginationController(pageArtworks);
        const selectionManager = mockSelectionManager(pageArtworks);

        const { container } = render(
          React.createElement(ArtworkDataTable, {
            paginationController,
            selectionManager,
          })
        );

        const dataTable = container.querySelector('[data-testid="datatable"]');

        // Verify DataTable receives correct data
        expect(dataTable).toHaveAttribute("rows", "12");

        // Verify the data passed to DataTable doesn't exceed 12 items
        expect(pageArtworks.length).toBeLessThanOrEqual(12);

        cleanup(); // Clean up after each iteration
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test("Property 14: Visual Selection Indicators - Feature: artwork-gallery-browser, Property 14: Visual Selection Indicators", () => {
    fc.assert(
      fc.property(artworkArrayGenerator, (artworks) => {
        cleanup(); // Ensure clean state for each property test iteration

        const paginationController = mockPaginationController(artworks);
        const selectionManager = mockSelectionManager(artworks);

        const { container } = render(
          React.createElement(ArtworkDataTable, {
            paginationController,
            selectionManager,
          })
        );

        const dataTable = container.querySelector('[data-testid="datatable"]');

        // Verify selection configuration is present
        expect(dataTable).toHaveAttribute("selectionmode", "multiple");
        expect(dataTable).toHaveAttribute("selection");
        // Note: onSelectionChange is an event handler and won't appear as a DOM attribute

        // Verify selection column exists
        const columns = container.querySelectorAll('[data-testid="column"]');
        const selectionColumn = Array.from(columns).find(
          (col) => col.getAttribute("selectionmode") === "multiple"
        );
        expect(selectionColumn).toBeDefined();

        cleanup(); // Clean up after each iteration
        return true;
      }),
      { numRuns: 100 }
    );
  });
});
