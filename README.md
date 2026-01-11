# Artwork Gallery Browser

A modern React application for browsing artworks from the Art Institute of Chicago's collection. Features intelligent pagination, persistent selection across pages, and custom bulk selection capabilities.

## Features

- **Server-side Pagination**: Efficient browsing through thousands of artworks
- **Persistent Selection**: Selections are remembered when navigating between pages
- **Custom Bulk Selection**: Select the first N artworks with a single action
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Feedback**: Loading states and error handling

## Technology Stack

- React 19 with TypeScript
- Vite for build tooling
- PrimeReact for UI components
- Vitest for testing
- Property-based testing with fast-check

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Running Tests

```bash
npm test
```

## API Integration

This application uses the Art Institute of Chicago's public API:

- Base URL: https://api.artic.edu/api/v1/artworks
- No authentication required
- Supports pagination with `?page=` parameter

## Project Structure

```
src/
├── components/     # React components
├── hooks/         # Custom React hooks
├── services/      # API client and services
├── types/         # TypeScript type definitions
└── test/          # Test files
```

## License

This project is for educational purposes. The Art Institute of Chicago API is used under their terms of service.
