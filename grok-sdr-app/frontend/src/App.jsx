
import React, { useEffect, useState } from 'react'

const BASE = 'http://localhost:8080/api'

export default function App(){
  const [leads, setLeads] = useState([])
  const [form, setForm] = useState({name:'',email:'',company:''})
  const [leadId, setLeadId] = useState('')
  const [msg, setMsg] = useState('')
  const [out, setOut] = useState('')

  async function loadLeads(){
    const r = await fetch(`${BASE}/leads`)
    setLeads(await r.json())
  }
  useEffect(()=>{ loadLeads() }, [])

  async function createLead(){
    const r = await fetch(`${BASE}/leads`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(form)
    })
    if(r.ok){ setForm({name:'',email:'',company:''}); loadLeads() }
  }

  async function askGrok(){
    const r = await fetch(`${BASE}/grok/chat`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ message: msg, leadId: leadId || null })
    })
    const data = await r.json()
    setOut(data.message || JSON.stringify(data,null,2))
  }

  return (
    <div style={{padding:20, fontFamily:'system-ui, sans-serif'}}>
      <h2>Grok‑powered SDR (Starter)</h2>

      <section style={{marginTop:20}}>
        <h3>Create Lead</h3>
        <input placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
        <input placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
        <input placeholder="Company" value={form.company} onChange={e=>setForm({...form, company:e.target.value})} />
        <button onClick={createLead}>Create</button>
      </section>

      <section style={{marginTop:20}}>
        <h3>Leads</h3>
        <select value={leadId} onChange={e=>setLeadId(e.target.value)}>
          <option value="">(optional) attach lead</option>
          {leads.map(l => <option key={l._id} value={l._id}>{l.name} — {l.company||'—'}</option>)}
        </select>
        <div style={{marginTop:10}}>
          {leads.map(l => <div key={l._id}>{l.name} — {l.company||'—'}</div>)}
        </div>
      </section>

      <section style={{marginTop:20}}>
        <h3>Compose AI Outreach</h3>
        <textarea rows={6} cols={80} value={msg} onChange={e=>setMsg(e.target.value)} placeholder="What do you want to say?" />
        <div><button onClick={askGrok}>Ask Grok</button></div>
        <pre style={{whiteSpace:'pre-wrap'}}>{out}</pre>
      </section>
    </div>
  )
}
