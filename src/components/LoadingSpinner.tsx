import React, { useMemo } from "react";
import { ProgressSpinner } from "primereact/progressspinner";

interface LoadingSpinnerProps {
  message?: string;
  size?: "small" | "medium" | "large";
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = React.memo(
  ({ message = "Loading...", size = "medium" }) => {
    const spinnerSize = useMemo(() => {
      return size === "small" ? "2rem" : size === "large" ? "4rem" : "3rem";
    }, [size]);

    const spinnerStyle = useMemo(
      () => ({
        width: spinnerSize,
        height: spinnerSize,
      }),
      [spinnerSize]
    );

    return (
      <div
        className="loading-spinner-container"
        role="status"
        aria-live="polite"
      >
        <ProgressSpinner
          style={spinnerStyle}
          strokeWidth="4"
          animationDuration="1s"
          aria-label="Loading content"
        />
        <p className="loading-message" aria-describedby="loading-description">
          {message}
        </p>
        <span id="loading-description" className="sr-only">
          Please wait while the content is loading
        </span>
      </div>
    );
  }
);
