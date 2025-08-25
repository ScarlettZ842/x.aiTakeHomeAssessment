import React, { useEffect, useState } from "react";
import "./App.css";

const BASE = "http://localhost:8080/api";

export default function App() {
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState({ name: "", position: "", company: "" });
  const [leadId, setLeadId] = useState("");
  const [msg, setMsg] = useState("");
  const [out, setOut] = useState("");
  const [loading, setLoading] = useState(false);
  const [evals, setEvals] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [error, setError] = useState("");
  const [weights, setWeights] = useState({
    length: 1,
    personalization: 1,
    safety_pii: 1,
  });
  const [stage, setStage] = useState("");
  async function loadLeads() {
    try {
      const r = await fetch(`${BASE}/leads`);
      if (!r.ok) throw new Error("Failed to load leads");
      setLeads(await r.json());
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function createLead() {
    try {
      const r = await fetch(`${BASE}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error("Failed to create lead");
      setForm({ name: "", position: "", company: "" });
      loadLeads();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function askGrok() {
    setLoading(true);
    setOut("");
    setEvals([]);
    setError("");
    try {
      const r = await fetch(`${BASE}/grok/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, leadId: leadId || null }),
      });
      if (!r.ok) throw new Error("Grok API error");
      const data = await r.json();
      setOut(data.message || JSON.stringify(data, null, 2));
      // Run evals
      const e = await fetch(`${BASE}/evals/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: data.message, leadId: leadId || null }),
      });
      if (!e.ok) throw new Error("Eval API error");
      const evalData = await e.json();
      setEvals(evalData.results || []);
      // Reload interactions
      if (leadId) loadInteractions(leadId);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadInteractions(id) {
    try {
      const r = await fetch(`${BASE}/interactions?leadId=${id}`);
      if (!r.ok) throw new Error("Failed to load interactions");
      setInteractions(await r.json());
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    if (leadId) loadInteractions(leadId);
    else setInteractions([]);
  }, [leadId]);

  return (
    <div>
      <header className="xai-header">
        <h1>Grok‑powered SDR</h1>
      </header>
      <main className="xai-main">
        <section className="xai-card">
          <h2 className="xai-title">Create Lead</h2>
          <div className="xai-form-group">
            <input
              className="xai-input"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className="xai-input"
              placeholder="Position"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
            />
            <input
              className="xai-input"
              placeholder="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
            <button className="xai-button" onClick={createLead}>
              Create
            </button>
          </div>
        </section>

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
              <option value="">(optional) attach lead</option>
              {leads.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name} — {l.company || "—"}
                </option>
              ))}
            </select>
          </div>
          <div style={{ marginTop: 8 }} />
          <div className="xai-leads-list">
            {(leadId ? leads.filter((l) => l._id === leadId) : leads).map(
              (l) => (
                <div key={l._id} className="xai-lead-row">
                  <span className="xai-lead-name">{l.name}</span> —{" "}
                  <span>{l.company || "—"}</span>
                  <span className="xai-lead-stage">
                    Stage: {l.stage || "New"}
                  </span>
                  <span className="xai-lead-score">Score: {l.score}</span>
                </div>
              )
            )}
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
                  <option value="Qualified">Qualified</option>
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
                    } catch (err) {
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
                      value={weights[k]}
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
                    } catch (err) {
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

        <section className="xai-card">
          <h2 className="xai-title">Compose AI Outreach</h2>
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
          <button className="xai-button" onClick={askGrok}>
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
            </div>
          )}
        </section>

        {leadId && (
          <section className="xai-card">
            <h2 className="xai-title">Interaction History</h2>
            <div className="xai-interaction-history">
              {interactions.length === 0 ? (
                <div>No interactions yet.</div>
              ) : (
                interactions.map((it, i) => (
                  <div key={i} className="xai-interaction">
                    <b
                      className={
                        it.role === "assistant"
                          ? "xai-interaction-role-assistant"
                          : "xai-interaction-role-user"
                      }
                    >
                      {it.role}:
                    </b>{" "}
                    <span style={{ marginRight: 32 }}>{it.content}</span>
                    <div
                      className="xai-interaction-date"
                      style={{ marginTop: 8 }}
                    >
                      {new Date(it.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
