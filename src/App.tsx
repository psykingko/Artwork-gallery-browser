import "./App.css";
import { GalleryBrowser } from "./components/GalleryBrowser";
import { ErrorBoundary } from "./components/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary
      fallback={
        <div className="app-container">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <header className="app-header">
            <h1 className="app-title">Artwork Gallery Browser</h1>
            <p className="app-subtitle">
              Browse the Art Institute of Chicago Collection
            </p>
          </header>
          <main id="main-content" className="app-main">
            <div className="gallery-error">
              <div
                style={{
                  textAlign: "center",
                  padding: "2rem",
                  background: "white",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                  border: "1px solid #e5e7eb",
                }}
                role="alert"
                aria-live="assertive"
              >
                <h2 style={{ color: "#dc2626", marginBottom: "1rem" }}>
                  Application Error
                </h2>
                <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
                  Something went wrong with the application. Please refresh the
                  page to try again.
                </p>
                <button
                  onClick={() => window.location.reload()}
                  style={{
                    background: "#3b82f6",
                    color: "white",
                    border: "none",
                    padding: "0.75rem 1.5rem",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "1rem",
                  }}
                  aria-label="Refresh the page to reload the application"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </main>
        </div>
      }
    >
      <div className="app-container">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <header className="app-header" role="banner">
          <h1 className="app-title">Artwork Gallery Browser</h1>
          <p className="app-subtitle">
            Browse the Art Institute of Chicago Collection
          </p>
        </header>

        <main id="main-content" className="app-main" role="main">
          <GalleryBrowser />
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;
