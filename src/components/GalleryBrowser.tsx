import React, { useMemo } from "react";
import { usePaginationController } from "../hooks/usePaginationController";
import { useSelectionManager } from "../hooks/useSelectionManager";
import { ArtworkDataTable } from "./ArtworkDataTable";
import { CustomSelectionPanel } from "./CustomSelectionPanel";
import { SelectionSummary } from "./SelectionSummary";
import { LoadingSpinner } from "./LoadingSpinner";
import { ErrorMessage } from "./ErrorMessage";
import { ErrorBoundary } from "./ErrorBoundary";

export const GalleryBrowser: React.FC = React.memo(() => {
  const paginationController = usePaginationController();
  const selectionManager = useSelectionManager(
    paginationController.artworks,
    paginationController.currentPage
  );

  const { error, loading } = paginationController;
  const { handleCustomSelection, clearAllSelections, getSelectionCount } =
    selectionManager;

  const selectionCount = useMemo(
    () => getSelectionCount(),
    [getSelectionCount]
  );

  const errorFallback = useMemo(
    () => (
      <ErrorMessage message="Failed to load the data table. Please refresh the page." />
    ),
    []
  );

  const loadingComponent = useMemo(
    () => (
      <LoadingSpinner message="Loading artworks from the Art Institute of Chicago..." />
    ),
    []
  );

  if (error) {
    return (
      <div className="gallery-error">
        <ErrorMessage message={error} />
      </div>
    );
  }

  return (
    <div className="gallery-browser">
      <header className="gallery-header" role="banner">
        <div className="gallery-title-section">
          <h2 id="gallery-title">Art Institute of Chicago Collection</h2>
          <p className="gallery-subtitle" aria-describedby="gallery-title">
            Browse and select artworks from the museum's extensive collection
          </p>
        </div>

        <div
          className="gallery-controls"
          role="toolbar"
          aria-label="Gallery controls"
        >
          <SelectionSummary
            selectionCount={selectionCount}
            onClearAll={clearAllSelections}
          />
          <CustomSelectionPanel onCustomSelection={handleCustomSelection} />
        </div>
      </header>

      <section className="gallery-content" aria-labelledby="gallery-title">
        <ErrorBoundary fallback={errorFallback}>
          {loading ? (
            loadingComponent
          ) : (
            <ArtworkDataTable
              paginationController={paginationController}
              selectionManager={selectionManager}
            />
          )}
        </ErrorBoundary>
      </section>
    </div>
  );
});
