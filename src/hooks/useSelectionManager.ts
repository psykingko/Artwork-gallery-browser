import { useState, useCallback, useMemo } from "react";
import type { Artwork } from "../types";

export interface UseSelectionManager {
  selectedIds: Set<number>;
  selectedRowsForCurrentPage: Artwork[];
  handleSelectionChange: (event: any) => void;
  handleSelectAllOnPage: (artworks: Artwork[]) => void;
  handleDeselectAllOnPage: (artworks: Artwork[]) => void;
  handleCustomSelection: (count: number) => void;
  clearAllSelections: () => void;
  getSelectionCount: () => number;
}

export const useSelectionManager = (
  currentPageArtworks: Artwork[],
  currentPage: number = 1
): UseSelectionManager => {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [virtualSelections, setVirtualSelections] = useState<Set<string>>(
    new Set()
  );
  const selectedRowsForCurrentPage = useMemo(() => {
    const selected: Artwork[] = [];

    currentPageArtworks.forEach((artwork, index) => {
      const virtualKey = `${currentPage}:${index}`;
      if (selectedIds.has(artwork.id) || virtualSelections.has(virtualKey)) {
        selected.push(artwork);
      }
    });

    return selected;
  }, [currentPageArtworks, selectedIds, virtualSelections, currentPage]);

  const handleSelectionChange = useCallback(
    (event: any) => {
      const { value: selectedArtworks } = event;

      setSelectedIds((prevSelectedIds) => {
        const newSelectedIds = new Set(prevSelectedIds);
        const currentPageIds = new Set(
          currentPageArtworks.map((artwork) => artwork.id)
        );

        currentPageIds.forEach((id) => {
          newSelectedIds.delete(id);
        });

        selectedArtworks.forEach((artwork: Artwork) => {
          newSelectedIds.add(artwork.id);
        });

        return newSelectedIds;
      });

      setVirtualSelections((prev) => {
        const newVirtual = new Set(prev);

        currentPageArtworks.forEach((_, index) => {
          newVirtual.delete(`${currentPage}:${index}`);
        });

        selectedArtworks.forEach((artwork: Artwork) => {
          const index = currentPageArtworks.findIndex(
            (a) => a.id === artwork.id
          );
          if (index !== -1) {
            newVirtual.add(`${currentPage}:${index}`);
          }
        });

        return newVirtual;
      });
    },
    [currentPageArtworks, currentPage]
  );

  const handleSelectAllOnPage = useCallback((artworks: Artwork[]) => {
    setSelectedIds((prevSelectedIds) => {
      const newSelectedIds = new Set(prevSelectedIds);
      artworks.forEach((artwork) => {
        newSelectedIds.add(artwork.id);
      });
      return newSelectedIds;
    });
  }, []);

  const handleDeselectAllOnPage = useCallback((artworks: Artwork[]) => {
    setSelectedIds((prevSelectedIds) => {
      const newSelectedIds = new Set(prevSelectedIds);
      artworks.forEach((artwork) => {
        newSelectedIds.delete(artwork.id);
      });
      return newSelectedIds;
    });
  }, []);

  const handleCustomSelection = useCallback(
    (count: number) => {
      const newVirtualSelections = new Set<string>();
      const itemsPerPage = 12;

      for (let i = 0; i < count; i++) {
        const page = Math.floor(i / itemsPerPage) + 1;
        const index = i % itemsPerPage;
        newVirtualSelections.add(`${page}:${index}`);
      }

      setVirtualSelections(newVirtualSelections);

      const currentPageSelections = new Set<number>();
      currentPageArtworks.forEach((artwork, index) => {
        const virtualKey = `${currentPage}:${index}`;
        if (newVirtualSelections.has(virtualKey)) {
          currentPageSelections.add(artwork.id);
        }
      });

      setSelectedIds(currentPageSelections);
    },
    [currentPageArtworks, currentPage]
  );

  const clearAllSelections = useCallback(() => {
    setSelectedIds(new Set());
    setVirtualSelections(new Set());
  }, []);

  const getSelectionCount = useCallback(() => {
    return virtualSelections.size || selectedIds.size;
  }, [selectedIds, virtualSelections]);

  return {
    selectedIds,
    selectedRowsForCurrentPage,
    handleSelectionChange,
    handleSelectAllOnPage,
    handleDeselectAllOnPage,
    handleCustomSelection,
    clearAllSelections,
    getSelectionCount,
  };
};
