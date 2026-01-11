import { useState, useEffect, useCallback, useMemo } from "react";
import type { Artwork, ArtworkResponse } from "../types";
import { ArtworkApiClient } from "../services/ArtworkApiClient";

export interface UsePaginationController {
  artworks: Artwork[];
  currentPage: number;
  totalRecords: number;
  loading: boolean;
  error: string | null;
  handlePageChange: (event: any) => void;
  firstRowIndex: number;
}

export const usePaginationController = (): UsePaginationController => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const apiClient = useMemo(() => new ArtworkApiClient(), []);

  const firstRowIndex = (currentPage - 1) * 12;

  const fetchArtworks = useCallback(
    async (page: number) => {
      setLoading(true);
      setError(null);

      try {
        const response: ArtworkResponse = await apiClient.fetchArtworksFromPage(
          page
        );

        setArtworks(response.data);
        setTotalRecords(response.pagination.total);
        setCurrentPage(response.pagination.current_page);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to fetch artworks";
        setError(errorMessage);
        setArtworks([]);
      } finally {
        setLoading(false);
      }
    },
    [apiClient]
  );

  const handlePageChange = useCallback(
    (event: any) => {
      const newPage = event.page + 1;
      fetchArtworks(newPage);
    },
    [fetchArtworks]
  );

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response: ArtworkResponse = await apiClient.fetchArtworksFromPage(
          1
        );
        setArtworks(response.data);
        setTotalRecords(response.pagination.total);
        setCurrentPage(response.pagination.current_page);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to fetch artworks";
        setError(errorMessage);
        setArtworks([]);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [apiClient]);

  return {
    artworks,
    currentPage,
    totalRecords,
    loading,
    error,
    handlePageChange,
    firstRowIndex,
  };
};
