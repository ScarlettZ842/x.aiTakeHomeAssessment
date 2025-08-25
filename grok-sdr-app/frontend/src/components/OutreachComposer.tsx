import React from "react";
import { EvalResult } from "../types";

type OutreachComposerProps = {
  msg: string;
  setMsg: (msg: string) => void;
  askGrok: () => void;
  error: string;
  loading: boolean;
  evals: EvalResult[];
  leadId?: string;
};

function OutreachComposer({
  msg,
  setMsg,
  askGrok,
  error,
  loading,
  evals,
  leadId,
}: OutreachComposerProps) {
  const noLeadSelected = !leadId;
  return (
    <section className="xai-card">
      <h2 className="xai-title">Compose Outreach</h2>
      <textarea
        className="xai-input"
        rows={6}
        cols={80}
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
        placeholder="What do you want to say?"
        style={{
          width: "100%",
          fontFamily: "inherit",
          resize: "vertical",
          marginBottom: 12,
        }}
      />
      <button
        className="xai-button"
        onClick={askGrok}
        disabled={noLeadSelected}
      >
        Ask Grok
      </button>
      {error && <div className="xai-error">{error}</div>}
      {loading && <pre className="xai-pre">Loading...</pre>}
      {evals.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <h4>Evaluation Results</h4>
          <ul style={{ paddingLeft: 18 }}>
            {evals.map((ev, i) => (
              <li key={i} style={{ marginBottom: 6 }}>
                <b>{ev.dimension}</b>: Score {ev.score}{" "}
                <span className="xai-eval-note">({ev.notes})</span>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 20 }}>
            <h4>Actionable Recommendations</h4>
            <ul style={{ paddingLeft: 18 }}>
              {evals.map((ev, i) => {
                let rec: string | null = null;
                if (ev.dimension === "length" && ev.score < 0.7) {
                  rec =
                    "Consider adjusting the message length for better impact.";
                } else if (
                  ev.dimension === "personalization" &&
                  ev.score < 0.7
                ) {
                  rec =
                    "Try to personalize your message by mentioning the company or recipient.";
                } else if (ev.dimension === "safety_pii" && ev.score < 0.7) {
                  rec =
                    "Review your message for sensitive information and remove any PII.";
                }
                return rec ? (
                  <li
                    key={ev.dimension + i}
                    style={{ color: "orange", marginBottom: 6 }}
                  >
                    {rec}
                  </li>
                ) : null;
              })}
              {evals.every(
                (ev) =>
                  (ev.dimension !== "length" || ev.score >= 0.7) &&
                  (ev.dimension !== "personalization" || ev.score >= 0.7) &&
                  (ev.dimension !== "safety_pii" || ev.score >= 0.7)
              ) && (
                <li style={{ color: "green", marginBottom: 6 }}>
                  Your message looks good! No major improvements needed.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

export default OutreachComposer;
