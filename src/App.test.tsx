// src/App.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

const getInputs = () =>
  Array.from(
    { length: 6 },
    (_, i) => screen.getByLabelText(`Digit ${i + 1}`) as HTMLInputElement,
  );

describe("AuthCodeInput (App)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders 6 inputs and buttons", () => {
    render(<App />);

    const inputs = getInputs();
    expect(inputs).toHaveLength(6);

    expect(screen.getByRole("button", { name: /reset/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit/i })).toBeInTheDocument();
  });

  it("auto-advances focus when typing digits", async () => {
    const user = userEvent.setup();
    render(<App />);

    const inputs = getInputs();
    inputs[0].focus();
    await user.type(inputs[0], "1");

    expect(inputs[0].value).toBe("1");
    expect(document.activeElement).toBe(inputs[1]);

    await user.type(inputs[1], "2");
    expect(inputs[1].value).toBe("2");
    expect(document.activeElement).toBe(inputs[2]);
  });

  it("ignores non-digits", async () => {
    const user = userEvent.setup();
    render(<App />);

    const inputs = getInputs();
    inputs[0].focus();
    await user.type(inputs[0], "a");

    expect(inputs[0].value).toBe("");
    expect(document.activeElement).toBe(inputs[0]);
  });

  it("backspace clears current if it has a value; if empty, moves left and clears previous", async () => {
    const user = userEvent.setup();
    render(<App />);

    const inputs = getInputs();

    inputs[0].focus();
    await user.type(inputs[0], "1");
    await user.type(inputs[1], "2");
    await user.type(inputs[2], "3");

    inputs[2].focus();
    await user.keyboard("{Backspace}");
    expect(inputs[2].value).toBe("");
    expect(document.activeElement).toBe(inputs[2]);

    await user.keyboard("{Backspace}");
    expect(document.activeElement).toBe(inputs[1]);
    expect(inputs[1].value).toBe("");
  });
});
