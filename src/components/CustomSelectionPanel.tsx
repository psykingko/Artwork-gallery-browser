import React, { useState, useRef, useCallback, useMemo } from "react";
import { OverlayPanel } from "primereact/overlaypanel";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";
import { Message } from "primereact/message";

interface CustomSelectionPanelProps {
  onCustomSelection: (count: number) => void;
}

export const CustomSelectionPanel: React.FC<CustomSelectionPanelProps> =
  React.memo(({ onCustomSelection }) => {
    const [selectionCount, setSelectionCount] = useState<number | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);
    const overlayRef = useRef<OverlayPanel>(null);

    const validateInput = useCallback((value: number | null): boolean => {
      if (value === null || value === undefined) {
        setValidationError("Please enter a number");
        return false;
      }

      if (isNaN(value)) {
        setValidationError("Please enter a valid number");
        return false;
      }

      if (value <= 0) {
        setValidationError("Please enter a positive number");
        return false;
      }

      if (value > 10000) {
        setValidationError("Maximum selection limit is 10,000");
        return false;
      }

      setValidationError(null);
      return true;
    }, []);

    const handleCustomSelection = useCallback(() => {
      if (validateInput(selectionCount) && selectionCount !== null) {
        try {
          onCustomSelection(selectionCount);
          setSelectionCount(null);
          setValidationError(null);
          overlayRef.current?.hide();
        } catch (error) {
          setValidationError(
            "Failed to perform custom selection. Please try again."
          );
        }
      }
    }, [selectionCount, validateInput, onCustomSelection]);

    const isValidInput = useMemo(() => {
      return (
        selectionCount !== null &&
        selectionCount > 0 &&
        selectionCount <= 10000 &&
        !isNaN(selectionCount) &&
        validationError === null
      );
    }, [selectionCount, validationError]);

    const handleInputChange = useCallback(
      (e: any) => {
        const value =
          e.value !== undefined
            ? e.value
            : e.target
            ? parseInt(e.target.value) || null
            : null;
        setSelectionCount(value);
        if (value !== null && value !== undefined && !isNaN(value)) {
          validateInput(value);
        } else {
          setValidationError("Please enter a number");
        }
      },
      [validateInput]
    );

    const handleRawInput = useCallback(
      (e: React.FormEvent<HTMLInputElement>) => {
        const rawValue = (e.target as HTMLInputElement).value;
        const numValue = parseInt(rawValue) || null;

        if (
          rawValue === "0" ||
          (numValue !== null && (numValue <= 0 || numValue > 10000))
        ) {
          setSelectionCount(numValue);
          validateInput(numValue);
        }
      },
      [validateInput]
    );

    const toggleOverlay = useCallback((event: React.MouseEvent) => {
      if (overlayRef.current) {
        overlayRef.current.toggle(event);
      }
    }, []);

    const triggerButton = useMemo(
      () => (
        <Button
          label="Custom Selection"
          icon="pi pi-list"
          onClick={toggleOverlay}
          className="p-button-outlined"
          severity="info"
          aria-haspopup="dialog"
          aria-expanded="false"
          aria-describedby="custom-selection-description"
          style={{
            backgroundColor: "#0ea5e9",
            borderColor: "#0ea5e9",
            color: "white",
          }}
        />
      ),
      [toggleOverlay]
    );

    const errorMessage = useMemo(() => {
      if (!validationError) return null;
      return (
        <Message
          severity="error"
          text={validationError}
          className="mb-3"
          role="alert"
        />
      );
    }, [validationError]);

    return (
      <>
        {triggerButton}
        <span id="custom-selection-description" className="sr-only">
          Opens a dialog to select the first N artworks from the collection
        </span>

        <OverlayPanel
          ref={overlayRef}
          className="custom-selection-panel"
          role="dialog"
          aria-labelledby="custom-selection-title"
          aria-describedby="custom-selection-instructions"
        >
          <div className="p-fluid">
            <h4 id="custom-selection-title">Select First N Artworks</h4>
            <p
              id="custom-selection-instructions"
              className="text-sm text-gray-600 mb-3"
            >
              Enter the number of artworks to select from the beginning of the
              collection.
            </p>

            <div className="field">
              <label htmlFor="selection-count">Number of artworks:</label>
              <InputNumber
                id="selection-count"
                value={selectionCount}
                onValueChange={handleInputChange}
                onChange={handleInputChange}
                onInput={handleRawInput}
                placeholder="Enter a positive number"
                min={1}
                max={10000}
                showButtons={false}
                className={validationError ? "p-invalid" : ""}
                aria-describedby={
                  validationError ? "selection-error" : undefined
                }
                aria-invalid={validationError ? "true" : "false"}
              />
            </div>

            {errorMessage}

            <div className="flex justify-content-end gap-2">
              <Button
                label="Cancel"
                icon="pi pi-times"
                onClick={() => overlayRef.current?.hide()}
                severity="secondary"
                outlined
                aria-label="Cancel custom selection"
                style={{
                  backgroundColor: "#6b7280",
                  borderColor: "#6b7280",
                  color: "white",
                }}
              />
              <Button
                label="Select"
                icon="pi pi-check"
                onClick={handleCustomSelection}
                disabled={!isValidInput}
                severity="success"
                aria-label={`Select first ${selectionCount || 0} artworks`}
                style={{
                  backgroundColor: isValidInput ? "#10b981" : "#9ca3af",
                  borderColor: isValidInput ? "#10b981" : "#9ca3af",
                  color: "white",
                }}
              />
            </div>
          </div>
        </OverlayPanel>
      </>
    );
  });
