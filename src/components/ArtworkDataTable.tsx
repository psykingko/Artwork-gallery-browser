import React, { useMemo, useCallback } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ProgressSpinner } from "primereact/progressspinner";
import type { Artwork } from "../types";
import type { UseSelectionManager } from "../hooks/useSelectionManager";
import type { UsePaginationController } from "../hooks/usePaginationController";

interface ArtworkDataTableProps {
  paginationController: UsePaginationController;
  selectionManager: UseSelectionManager;
}

export const ArtworkDataTable: React.FC<ArtworkDataTableProps> = React.memo(
  ({ paginationController, selectionManager }) => {
    const { artworks, totalRecords, loading, handlePageChange, firstRowIndex } =
      paginationController;

    const { selectedRowsForCurrentPage, handleSelectionChange } =
      selectionManager;

    const titleBodyTemplate = useCallback((artwork: Artwork) => {
      return artwork.title || "Untitled";
    }, []);

    const originBodyTemplate = useCallback((artwork: Artwork) => {
      return artwork.place_of_origin || "Unknown";
    }, []);

    const artistBodyTemplate = useCallback((artwork: Artwork) => {
      return artwork.artist_display || "Unknown Artist";
    }, []);

    const inscriptionsBodyTemplate = useCallback((artwork: Artwork) => {
      return artwork.inscriptions || "None";
    }, []);

    const startDateBodyTemplate = useCallback((artwork: Artwork) => {
      return artwork.date_start || "Unknown";
    }, []);

    const endDateBodyTemplate = useCallback((artwork: Artwork) => {
      return artwork.date_end || "Unknown";
    }, []);

    const loadingComponent = useMemo(
      () => (
        <div
          className="loading-container"
          style={{ textAlign: "center", padding: "2rem" }}
        >
          <ProgressSpinner />
          <p>Loading artworks...</p>
        </div>
      ),
      []
    );

    if (loading) {
      return loadingComponent;
    }

    return (
      <DataTable
        value={artworks}
        lazy
        paginator
        first={firstRowIndex}
        rows={12}
        totalRecords={totalRecords}
        onPage={handlePageChange}
        loading={loading}
        selection={selectedRowsForCurrentPage}
        onSelectionChange={handleSelectionChange}
        selectionMode="multiple"
        dataKey="id"
        className="artwork-table"
        responsiveLayout="scroll"
        role="table"
        aria-label="Artwork collection data table"
        aria-describedby="table-description"
      >
        <Column
          selectionMode="multiple"
          headerStyle={{ width: "3rem" }}
          exportable={false}
        />
        <Column
          field="title"
          header="Title"
          body={titleBodyTemplate}
          sortable={false}
          style={{ minWidth: "200px" }}
        />
        <Column
          field="place_of_origin"
          header="Origin"
          body={originBodyTemplate}
          sortable={false}
          style={{ minWidth: "150px" }}
        />
        <Column
          field="artist_display"
          header="Artist"
          body={artistBodyTemplate}
          sortable={false}
          style={{ minWidth: "200px" }}
        />
        <Column
          field="inscriptions"
          header="Inscriptions"
          body={inscriptionsBodyTemplate}
          sortable={false}
          style={{ minWidth: "150px" }}
        />
        <Column
          field="date_start"
          header="Start Date"
          body={startDateBodyTemplate}
          sortable={false}
          style={{ minWidth: "100px" }}
        />
        <Column
          field="date_end"
          header="End Date"
          body={endDateBodyTemplate}
          sortable={false}
          style={{ minWidth: "100px" }}
        />
      </DataTable>
    );
  }
);
