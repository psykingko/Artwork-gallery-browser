import React, { useMemo } from "react";
import { Message } from "primereact/message";
import { Button } from "primereact/button";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  severity?: "error" | "warn" | "info";
}

export const ErrorMessage: React.FC<ErrorMessageProps> = React.memo(
  ({ message, onRetry, severity = "error" }) => {
    const retryButton = useMemo(() => {
      if (!onRetry) return null;

      return (
        <Button
          label="Retry"
          icon="pi pi-refresh"
          onClick={onRetry}
          className="retry-button"
          size="small"
        />
      );
    }, [onRetry]);

    return (
      <div
        className="error-message-container"
        role="alert"
        aria-live="assertive"
      >
        <Message
          severity={severity}
          text={message}
          className="error-message"
          aria-describedby="error-description"
        />
        <span id="error-description" className="sr-only">
          An error has occurred. Please review the message and take appropriate
          action.
        </span>
        {retryButton}
      </div>
    );
  }
);
