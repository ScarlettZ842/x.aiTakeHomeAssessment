import React from "react";
import { Lead } from "../types";

type LeadFormProps = {
  form: Lead;
  setForm: (form: Lead) => void;
  createLead: () => void;
};

function LeadForm({ form, setForm, createLead }: LeadFormProps) {
  return (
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
  );
}

export default LeadForm;
