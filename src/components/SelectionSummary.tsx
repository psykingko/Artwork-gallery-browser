import React, { useMemo } from "react";
import { Badge } from "primereact/badge";
import { Button } from "primereact/button";

interface SelectionSummaryProps {
  selectionCount: number;
  onClearAll: () => void;
}

export const SelectionSummary: React.FC<SelectionSummaryProps> = React.memo(
  ({ selectionCount, onClearAll }) => {
    const badgeSeverity = useMemo(() => {
      return selectionCount > 0 ? "info" : "secondary";
    }, [selectionCount]);

    const clearButton = useMemo(() => {
      if (selectionCount === 0) return null;

      return (
        <Button
          label="Clear All"
          icon="pi pi-times"
          size="small"
          severity="danger"
          outlined
          onClick={onClearAll}
          className="clear-all-button"
          style={{
            backgroundColor: "#ef4444",
            borderColor: "#ef4444",
            color: "white",
          }}
        />
      );
    }, [selectionCount, onClearAll]);

    return (
      <div className="selection-summary" role="status" aria-live="polite">
        <div className="selection-count">
          <span id="selection-label">Selected Artworks: </span>
          <Badge
            value={selectionCount}
            severity={badgeSeverity}
            aria-labelledby="selection-label"
            aria-describedby="selection-count-description"
          />
          <span id="selection-count-description" className="sr-only">
            {selectionCount === 0
              ? "No artworks selected"
              : `${selectionCount} artwork${
                  selectionCount === 1 ? "" : "s"
                } selected`}
          </span>
        </div>
        {clearButton}
      </div>
    );
  }
);
