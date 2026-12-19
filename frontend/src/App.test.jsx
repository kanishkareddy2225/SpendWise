
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "./App";

describe("SpendWise Dashboard", () => {
  it("displays the SpendWise brand", () => {
    render(<App />);
    expect(screen.getByText("SpendWise")).toBeInTheDocument();
  });

  it("displays the expense overview", () => {
    render(<App />);
    expect(screen.getByText("Expense Overview")).toBeInTheDocument();
  });

  it("opens the Add Expense form", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Add Expense/i }));

    expect(screen.getByText("Add New Expense")).toBeInTheDocument();
    expect(screen.getByLabelText("Expense Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Amount (₹)")).toBeInTheDocument();
  });

  it("adds a new expense to the transaction list", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Add Expense/i }));

    fireEvent.change(screen.getByLabelText("Expense Name"), {
      target: { value: "Coffee" },
    });

    fireEvent.change(screen.getByLabelText("Amount (₹)"), {
      target: { value: "120" },
    });

    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Food" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save Expense" }));

    expect(screen.getByText("Coffee")).toBeInTheDocument();
    expect(screen.getByText("-₹120")).toBeInTheDocument();
  });
});
