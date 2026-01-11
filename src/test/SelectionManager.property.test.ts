import { describe, test, expect } from "vitest";
import fc from "fast-check";
import { renderHook, act } from "@testing-library/react";
import { useSelectionManager } from "../hooks/useSelectionManager";

type Artwork = {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
};

describe("Property Tests - Selection Manager", () => {
  test("Property 6: Selection State Persistence - Feature: artwork-gallery-browser, Property 6: Selection State Persistence", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            pageArtworks: fc.array(
              fc.record({
                id: fc.integer({ min: 1, max: 1000 }),
                title: fc.string(),
                place_of_origin: fc.string(),
                artist_display: fc.string(),
                inscriptions: fc.string(),
                date_start: fc.integer({ min: 1800, max: 2000 }),
                date_end: fc.integer({ min: 1800, max: 2000 }),
              }),
              { minLength: 1, maxLength: 12 }
            ),
            selectionsToMake: fc.array(fc.integer({ min: 0, max: 11 }), {
              maxLength: 12,
            }),
          }),
          { minLength: 2, maxLength: 5 }
        ),
        (pageSequence) => {
          // Track selections across all pages
          const globalSelections = new Set<number>();

          // Process each page in sequence
          for (
            let pageIndex = 0;
            pageIndex < pageSequence.length;
            pageIndex++
          ) {
            const { pageArtworks, selectionsToMake } = pageSequence[pageIndex];

            const { result } = renderHook(
              ({ artworks }) => useSelectionManager(artworks),
              { initialProps: { artworks: pageArtworks } }
            );

            // If this is not the first page, restore previous selections
            if (pageIndex > 0) {
              act(() => {
                // Simulate restoring selections by manually setting the selected IDs
                const selectedArtworks = pageArtworks.filter((artwork) =>
                  globalSelections.has(artwork.id)
                );
                if (selectedArtworks.length > 0) {
                  result.current.handleSelectionChange({
                    value: selectedArtworks,
                  });
                }
              });
            }

            // Make new selections on this page
            act(() => {
              const artworksToSelect = selectionsToMake
                .filter((index) => index < pageArtworks.length)
                .map((index) => pageArtworks[index]);

              artworksToSelect.forEach((artwork) => {
                globalSelections.add(artwork.id);
              });

              // Update the hook with all selected artworks from current page
              const currentPageSelected = pageArtworks.filter((artwork) =>
                globalSelections.has(artwork.id)
              );
              result.current.handleSelectionChange({
                value: currentPageSelected,
              });
            });

            // Verify that selections are correctly reflected
            const expectedSelectedOnCurrentPage = pageArtworks.filter(
              (artwork) => globalSelections.has(artwork.id)
            );

            expect(result.current.selectedRowsForCurrentPage).toEqual(
              expect.arrayContaining(expectedSelectedOnCurrentPage)
            );
            expect(result.current.selectedRowsForCurrentPage.length).toBe(
              expectedSelectedOnCurrentPage.length
            );

            // Verify that the Set contains the correct IDs
            expectedSelectedOnCurrentPage.forEach((artwork) => {
              expect(result.current.selectedIds.has(artwork.id)).toBe(true);
            });
          }

          // Test returning to a previous page - simulate going back to first page
          if (pageSequence.length > 1) {
            const firstPage = pageSequence[0];
            const { result } = renderHook(
              ({ artworks }) => useSelectionManager(artworks),
              { initialProps: { artworks: firstPage.pageArtworks } }
            );

            // Restore selections for first page
            act(() => {
              const selectedArtworks = firstPage.pageArtworks.filter(
                (artwork) => globalSelections.has(artwork.id)
              );
              if (selectedArtworks.length > 0) {
                result.current.handleSelectionChange({
                  value: selectedArtworks,
                });
              }
            });

            // Verify that the exact selection state is restored
            const expectedSelectedOnFirstPage = firstPage.pageArtworks.filter(
              (artwork) => globalSelections.has(artwork.id)
            );

            expect(result.current.selectedRowsForCurrentPage).toEqual(
              expect.arrayContaining(expectedSelectedOnFirstPage)
            );
            expect(result.current.selectedRowsForCurrentPage.length).toBe(
              expectedSelectedOnFirstPage.length
            );
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test("Property 7: Selection Data Efficiency - Feature: artwork-gallery-browser, Property 7: Selection Data Efficiency", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.integer({ min: 1, max: 1000 }),
            title: fc.string(),
            place_of_origin: fc.string(),
            artist_display: fc.string(),
            inscriptions: fc.string(),
            date_start: fc.integer({ min: 1800, max: 2000 }),
            date_end: fc.integer({ min: 1800, max: 2000 }),
          }),
          { minLength: 1, maxLength: 12 }
        ),
        fc.array(fc.integer({ min: 0, max: 11 }), { maxLength: 12 }),
        (artworks, selectionIndices) => {
          const { result } = renderHook(() => useSelectionManager(artworks));

          // Make selections
          act(() => {
            const artworksToSelect = selectionIndices
              .filter((index) => index < artworks.length)
              .map((index) => artworks[index]);

            result.current.handleSelectionChange({ value: artworksToSelect });
          });

          // Verify that selectedIds contains only IDs (numbers), not full objects
          result.current.selectedIds.forEach((id) => {
            expect(typeof id).toBe("number");
            expect(id).toBeGreaterThan(0);
          });

          // Verify that the Set size matches the number of unique selections
          const uniqueSelectedIds = new Set(
            selectionIndices
              .filter((index) => index < artworks.length)
              .map((index) => artworks[index].id)
          );
          expect(result.current.selectedIds.size).toBe(uniqueSelectedIds.size);

          // Verify that no full artwork objects are stored in the selection state
          // This is implicit in the Set<number> type, but we can verify the IDs exist in artworks
          result.current.selectedIds.forEach((id) => {
            const artworkExists = artworks.some((artwork) => artwork.id === id);
            expect(artworkExists).toBe(true);
          });

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test("Property 8: Selection Behavior Completeness - Feature: artwork-gallery-browser, Property 8: Selection Behavior Completeness", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.integer({ min: 1, max: 1000 }),
            title: fc.string(),
            place_of_origin: fc.string(),
            artist_display: fc.string(),
            inscriptions: fc.string(),
            date_start: fc.integer({ min: 1800, max: 2000 }),
            date_end: fc.integer({ min: 1800, max: 2000 }),
          }),
          { minLength: 1, maxLength: 12 }
        ),
        (generatedArtworks) => {
          // Ensure unique IDs by adding index to each artwork ID
          const artworks = generatedArtworks.map((artwork, index) => ({
            ...artwork,
            id: artwork.id + index * 10000, // Ensure uniqueness
          }));
          const { result } = renderHook(() => useSelectionManager(artworks));

          // Test individual row selection
          act(() => {
            const firstArtwork = artworks[0];
            result.current.handleSelectionChange({ value: [firstArtwork] });
          });

          expect(result.current.selectedIds.has(artworks[0].id)).toBe(true);
          expect(result.current.selectedRowsForCurrentPage).toContain(
            artworks[0]
          );

          // Test individual row deselection
          act(() => {
            result.current.handleSelectionChange({ value: [] });
          });

          expect(result.current.selectedIds.has(artworks[0].id)).toBe(false);
          expect(result.current.selectedRowsForCurrentPage).toHaveLength(0);

          // Test select-all functionality
          act(() => {
            result.current.handleSelectAllOnPage(artworks);
          });

          artworks.forEach((artwork) => {
            expect(result.current.selectedIds.has(artwork.id)).toBe(true);
          });
          expect(result.current.selectedRowsForCurrentPage).toHaveLength(
            artworks.length
          );

          // Test deselect-all functionality
          act(() => {
            result.current.handleDeselectAllOnPage(artworks);
          });

          artworks.forEach((artwork) => {
            expect(result.current.selectedIds.has(artwork.id)).toBe(false);
          });
          expect(result.current.selectedRowsForCurrentPage).toHaveLength(0);

          // Test that selection count is accurate
          act(() => {
            const halfArtworks = artworks.slice(
              0,
              Math.ceil(artworks.length / 2)
            );
            result.current.handleSelectionChange({ value: halfArtworks });
          });

          expect(result.current.getSelectionCount()).toBe(
            Math.ceil(artworks.length / 2)
          );

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test("Property 9: Custom Selection Correctness - Feature: artwork-gallery-browser, Property 9: Custom Selection Correctness", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }), // N - number of artworks to select
        fc.array(
          fc.record({
            id: fc.integer({ min: 1, max: 1000 }),
            title: fc.string(),
            place_of_origin: fc.string(),
            artist_display: fc.string(),
            inscriptions: fc.string(),
            date_start: fc.integer({ min: 1800, max: 2000 }),
            date_end: fc.integer({ min: 1800, max: 2000 }),
          }),
          { minLength: 1, maxLength: 12 }
        ),
        (selectionCount, generatedArtworks) => {
          // Ensure unique IDs by using sequential IDs starting from 1
          const artworks = generatedArtworks.map((artwork, index) => ({
            ...artwork,
            id: index + 1, // Sequential IDs starting from 1
          }));

          const currentPage = 1;
          const { result } = renderHook(() =>
            useSelectionManager(artworks, currentPage)
          );

          // Test custom selection functionality
          act(() => {
            result.current.handleCustomSelection(selectionCount);
          });

          // Verify that the selection count matches the requested count
          expect(result.current.getSelectionCount()).toBe(selectionCount);

          // Verify that current page selections are updated appropriately
          // Only artworks on the current page that are in the selected range should be shown as selected
          const expectedCurrentPageSelections = artworks.filter(
            (_, index) => index < selectionCount
          );

          expect(result.current.selectedRowsForCurrentPage).toEqual(
            expect.arrayContaining(expectedCurrentPageSelections)
          );
          expect(result.current.selectedRowsForCurrentPage.length).toBe(
            expectedCurrentPageSelections.length
          );

          // Test that the virtual selection system works correctly
          // The implementation uses virtual selections, so we test the behavior rather than internal state
          const actualSelectedCount = result.current.getSelectionCount();
          expect(actualSelectedCount).toBe(selectionCount);

          // Test that selections persist correctly by checking the current page display
          const currentPageSelectedCount =
            result.current.selectedRowsForCurrentPage.length;
          const expectedCurrentPageSelectedCount = Math.min(
            selectionCount,
            artworks.length
          );
          expect(currentPageSelectedCount).toBe(
            expectedCurrentPageSelectedCount
          );

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
