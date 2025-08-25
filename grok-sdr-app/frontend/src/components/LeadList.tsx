import React from "react";
import { Lead, Weights } from "../types";

type LeadListProps = {
  leads: Lead[];
  leadId: string;
  setLeadId: (id: string) => void;
  stage: string;
  setStage: (stage: string) => void;
  weights: Weights;
  setWeights: (weights: Weights) => void;
  loadLeads: () => void;
  setError: (err: string) => void;
};

const BASE = "http://localhost:8080/api";

function LeadList({
  leads,
  leadId,
  setLeadId,
  stage,
  setStage,
  weights,
  setWeights,
  loadLeads,
  setError,
}: LeadListProps) {
  return (
    <section className="xai-card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <h2 className="xai-title" style={{ marginBottom: 0 }}>
          Leads
        </h2>
        <select
          className="xai-select"
          value={leadId}
          onChange={(e) => {
            setLeadId(e.target.value);
            const lead = leads.find((l) => l._id === e.target.value);
            setStage(lead?.stage || "");
            setWeights(
              lead?.weights || {
                length: 1,
                personalization: 1,
                safety_pii: 1,
              }
            );
          }}
        >
          <option value="">choose attach lead</option>
          {leads.map((l) => (
            <option key={l._id} value={l._id!}>
              {l.name} — {l.company || "—"}
            </option>
          ))}
        </select>
      </div>
      <div style={{ marginTop: 8 }} />
      <div className="xai-leads-list">
        {(leadId ? leads.filter((l) => l._id === leadId) : leads).map((l) => (
          <div
            key={l._id}
            className="xai-lead-row"
            style={{
              display: "flex",
              alignItems: "center",
              position: "relative",
            }}
          >
            <span className="xai-lead-name">{l.name}</span> —{" "}
            <span>{l.company || "—"}</span>
            <span style={{ margin: "0 20px" }}>|</span>
            <span className="xai-lead-stage">Stage: {l.stage || "New"}</span>
            <span className="xai-lead-score">Score: {l.score}</span>
            <button
              className="xai-remove-button"
              onClick={async () => {
                if (window.confirm(`Remove lead '${l.name}'?`)) {
                  try {
                    const r = await fetch(`${BASE}/leads/${l._id}`, {
                      method: "DELETE",
                    });
                    if (!r.ok) throw new Error("Failed to delete lead");
                    loadLeads();
                    setError("");
                  } catch (err: any) {
                    setError(err.message);
                  }
                }
              }}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      {leadId && (
        <div className="xai-lead-panel">
          <h4 className="xai-lead-panel-title">Lead Scoring & Pipeline</h4>
          <div>
            <label>Stage:</label>
            <select
              className="xai-select"
              value={stage}
              onChange={(e) => setStage(e.target.value)}
            >
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Converted">Converted</option>
              <option value="Lost">Lost</option>
            </select>
            <button
              className="xai-button"
              onClick={async () => {
                try {
                  const r = await fetch(`${BASE}/leads/${leadId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ stage }),
                  });
                  if (!r.ok) throw new Error("Failed to update stage");
                  loadLeads();
                  setError("");
                } catch (err: any) {
                  setError(err.message);
                }
              }}
            >
              Update Stage
            </button>
          </div>
          <div>
            <label>Weights:</label>
            {Object.keys(weights).map((k) => (
              <span key={k}>
                {k}:{" "}
                <input
                  className="xai-input"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={weights[k as keyof Weights]}
                  onChange={(e) =>
                    setWeights({ ...weights, [k]: Number(e.target.value) })
                  }
                />
              </span>
            ))}
            <button
              className="xai-button"
              onClick={async () => {
                try {
                  const r = await fetch(`${BASE}/leads/${leadId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ weights }),
                  });
                  if (!r.ok) throw new Error("Failed to update weights");
                  
                  loadLeads();
                  setError("");
                } catch (err: any) {
                  setError(err.message);
                }
              }}
            >
              Update Weights
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default LeadList;
