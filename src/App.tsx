import React, { useMemo, useRef, useState } from "react";
import "./App.css";

type Status = "idle" | "loading" | "success" | "error";

function App() {
  const [values, setValues] = useState<string[]>(Array(6).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const otp = useMemo(() => values.join(""), [values]);
  const isComplete = useMemo(
    () => values.every((v) => /^\d$/.test(v)),
    [values],
  );
  const hasAnyValue = useMemo(() => values.some((v) => v !== ""), [values]);

  const focusIndex = (i: number) => refs.current[i]?.focus();

  const clearAll = () => {
    setValues(Array(6).fill(""));
    setStatus("idle");
    setMessage("");
    setTimeout(() => focusIndex(0), 0);
  };

  const setAt = (i: number, char: string) => {
    setValues((prev) => {
      const next = prev.slice();
      next[i] = char;
      return next;
    });
  };

  const handleChange = (raw: string, i: number) => {
    const last = raw.length ? raw[raw.length - 1] : "";

    if (last === "") {
      setAt(i, "");
      return;
    }

    if (!/^\d$/.test(last)) return;

    setAt(i, last);

    if (i < 5) focusIndex(i + 1);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    i: number,
  ) => {
    if (e.key !== "Backspace") return;

    const current = values[i];

    if (current !== "") {
      e.preventDefault();
      setAt(i, "");
      return;
    }

    if (i > 0) {
      e.preventDefault();
      setAt(i - 1, "");
      focusIndex(i - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const text = e.clipboardData.getData("text");
    const digits = text.replace(/\D/g, "").slice(0, 6);

    const next = Array(6).fill("");
    for (let i = 0; i < digits.length; i++) next[i] = digits[i];

    setValues(next);
    setStatus("idle");
    setMessage("");

    const idx = Math.min(Math.max(digits.length - 1, 0), 5);
    setTimeout(() => focusIndex(idx), 0);
  };

  const handleReset = () => clearAll();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete || status === "loading") return;

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch(
        "https://auth-code-input.vercel.app/api/auth-code-input",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ otp }),
        },
      );

      if (res.status === 204) {
        setStatus("success");
        setMessage("Code verified successfully.");
        return;
      }

      if (res.status === 403) {
        setStatus("error");
        setMessage("Invalid code. Please try again.");
        return;
      }

      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} aria-label="Authorization code form">
      <div style={{ marginBottom: 8 }}>
        <label htmlFor="otp-0">Enter your 6-digit verification code</label>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        {values.map((v, i) => (
          <input
            key={i}
            id={`otp-${i}`}
            data-testid={`input-${i}`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={v}
            onFocus={(e) => e.currentTarget.select()}
            onClick={(e) => e.currentTarget.select()}
            onChange={(e) => handleChange(e.currentTarget.value, i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onPaste={handlePaste}
            ref={(el) => {
              refs.current[i] = el;
            }}
            aria-label={`Digit ${i + 1}`}
          />
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button
          type="button"
          onClick={handleReset}
          disabled={!hasAnyValue || status === "loading"}
        >
          Reset
        </button>

        <button type="submit" disabled={!isComplete || status === "loading"}>
          {status === "loading" ? "Verifying…" : "Submit"}
        </button>
      </div>

      <div aria-live="polite" style={{ marginTop: 12 }}>
        {message}
      </div>
    </form>
  );
}

export default App;
