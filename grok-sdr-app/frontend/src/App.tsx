import React, { useEffect, useState } from "react";
import "./App.css";
import LeadForm from "./components/LeadForm";
import LeadList from "./components/LeadList";
import OutreachComposer from "./components/OutreachComposer";
import InteractionHistory from "./components/InteractionHistory";
import { Lead, Interaction, EvalResult, Weights } from "./types";

const BASE = "http://localhost:8080/api";

export default function App() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [form, setForm] = useState<Lead>({
    name: "",
    position: "",
    company: "",
  });
  const [leadId, setLeadId] = useState("");
  const [msg, setMsg] = useState("");
  const [out, setOut] = useState("");
  const [loading, setLoading] = useState(false);
  const [evals, setEvals] = useState<EvalResult[]>([]);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [error, setError] = useState("");
  const [weights, setWeights] = useState<Weights>({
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
    } catch (err: any) {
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
      setLeadId(""); // Deselect lead after creating
      setMsg(""); // Reset outreach message
      setOut(""); // Reset output
      setEvals([]); // Reset evaluation results
      loadLeads();
      setError("");
    } catch (err: any) {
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
      // Reload leads to update score
      await loadLeads();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadInteractions(id: string) {
    try {
      const r = await fetch(`${BASE}/interactions?leadId=${id}`);
      if (!r.ok) throw new Error("Failed to load interactions");
      setInteractions(await r.json());
      setError("");
    } catch (err: any) {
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
        <LeadForm form={form} setForm={setForm} createLead={createLead} />
        <LeadList
          leads={leads}
          leadId={leadId}
          setLeadId={setLeadId}
          stage={stage}
          setStage={setStage}
          weights={weights}
          setWeights={setWeights}
          loadLeads={loadLeads}
          setError={setError}
        />
        <OutreachComposer
          msg={msg}
          setMsg={setMsg}
          askGrok={askGrok}
          error={error}
          loading={loading}
          evals={evals}
          leadId={leadId}
        />
        {leadId && <InteractionHistory interactions={interactions} />}
      </main>
    </div>
  );
}
