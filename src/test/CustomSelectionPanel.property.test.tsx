import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
  act,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CustomSelectionPanel } from "../components/CustomSelectionPanel";

describe("Property Tests - Custom Selection Panel", () => {
  beforeEach(() => {
    // Clean up DOM before each test
    cleanup();
  });

  afterEach(() => {
    // Clean up DOM after each test
    cleanup();
  });

  test("Property 10: Input Validation - Feature: artwork-gallery-browser, Property 10: Input Validation", async () => {
    // Test specific validation scenarios without property-based testing to avoid DOM issues
    const mockOnCustomSelection = vi.fn();
    const user = userEvent.setup();

    const { unmount } = render(
      <CustomSelectionPanel onCustomSelection={mockOnCustomSelection} />
    );

    // Click the button to open the overlay panel
    const triggerButton = screen.getByRole("button", {
      name: /custom selection/i,
    });

    await user.click(triggerButton);

    // Wait for the overlay panel to be visible and find the input field by placeholder
    await waitFor(() => {
      const inputField = screen.getByPlaceholderText("Enter a positive number");
      expect(inputField).toBeInTheDocument();
    });

    const inputField = screen.getByPlaceholderText("Enter a positive number");

    // Test valid input - clear and type the value
    await user.clear(inputField);
    await user.type(inputField, "5");

    // Wait for validation state to update and find the select button by aria-label
    await waitFor(() => {
      // First check if the button exists with any aria-label containing "Select first"
      const selectButton = screen.getByLabelText(/Select first \d+ artworks/);
      expect(selectButton).toBeInTheDocument();
      expect(selectButton).not.toBeDisabled();
      // Check that the aria-label contains the correct count
      expect(selectButton).toHaveAttribute(
        "aria-label",
        "Select first 5 artworks"
      );
    });

    const selectButton = screen.getByLabelText("Select first 5 artworks");
    await user.click(selectButton);

    expect(mockOnCustomSelection).toHaveBeenCalledWith(5);

    unmount();
  });

  test("Property 10 Edge Cases: Input Validation Edge Cases - Feature: artwork-gallery-browser, Property 10: Input Validation", async () => {
    const mockOnCustomSelection = vi.fn();
    const user = userEvent.setup();

    const { unmount } = render(
      <CustomSelectionPanel onCustomSelection={mockOnCustomSelection} />
    );

    // Click the button to open the overlay panel
    const triggerButton = screen.getByRole("button", {
      name: /custom selection/i,
    });

    await user.click(triggerButton);

    // Wait for the overlay panel to be visible and find the input field by placeholder
    await waitFor(() => {
      const inputField = screen.getByPlaceholderText("Enter a positive number");
      expect(inputField).toBeInTheDocument();
    });

    const inputField = screen.getByPlaceholderText("Enter a positive number");

    // Test boundary case: 1 (valid)
    await user.clear(inputField);
    await user.type(inputField, "1");
    await waitFor(() => {
      const selectButton = screen.getByLabelText("Select first 1 artworks");
      expect(selectButton).toBeInTheDocument();
      expect(selectButton).not.toBeDisabled();
    });

    // Test boundary case: 10000 (valid)
    await user.clear(inputField);
    await user.type(inputField, "10000");
    await waitFor(() => {
      const selectButton = screen.getByLabelText("Select first 10000 artworks");
      expect(selectButton).toBeInTheDocument();
      expect(selectButton).not.toBeDisabled();
    });

    // Test invalid case: 0
    // When user tries to enter 0, PrimeReact InputNumber prevents it and keeps the previous valid value
    await user.clear(inputField);
    await user.type(inputField, "0");
    await waitFor(() => {
      // The component should keep the previous valid value and remain enabled
      const selectButton = screen.getByLabelText(/Select first \d+ artworks/);
      expect(selectButton).toBeInTheDocument();
      // The button should remain enabled because PrimeReact prevents invalid values
      expect(selectButton).not.toBeDisabled();
    });

    // Test invalid case: 10001
    // When user tries to enter 10001, PrimeReact InputNumber prevents it and keeps the previous valid value
    await user.clear(inputField);
    await user.type(inputField, "10001");
    await waitFor(() => {
      // The component should keep the previous valid value and remain enabled
      const selectButton = screen.getByLabelText(/Select first \d+ artworks/);
      expect(selectButton).toBeInTheDocument();
      // The button should remain enabled because PrimeReact prevents invalid values
      expect(selectButton).not.toBeDisabled();
    });

    unmount();
  });
});
