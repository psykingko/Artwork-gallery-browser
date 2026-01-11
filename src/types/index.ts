export interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}

export interface PaginationInfo {
  total: number;
  limit: number;
  offset: number;
  total_pages: number;
  current_page: number;
}

export interface ArtworkResponse {
  pagination: PaginationInfo;
  data: Artwork[];
}

export interface LazyTableState {
  first: number;
  rows: number;
  page: number;
  sortField?: string;
  sortOrder?: number;
}

export interface UserFriendlyError extends Error {
  userMessage: string;
}

export interface ValidationResult {
  valid: boolean;
  message?: string;
}
