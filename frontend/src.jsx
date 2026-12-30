import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Layers,Search,Plus,Trash2,Check,NotebookPen,ArrowLeft} from 'lucide-react'
import './style.css'

const base=(import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/,'')
async function api(method='GET',id='',data){
  let key=localStorage.getItem('folio.key')
  if(!key){key=crypto.randomUUID();localStorage.setItem('folio.key',key)}
  const r=await fetch(base+'/api/notes'+(id?'/'+id:''),{
    method, headers:{'Content-Type':'application/json','X-Notebook':key},body:JSON.stringify(data)
  })
  if(!r.ok) throw Error('Request failed ('+r.status+').')
  return r.status===204?null:r.json()
}
const empty={title:'',body:''}
const date=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'})
function App(){
  const [notes,setNotes]=useState([]),[draft,setDraft]=useState(empty),[q,search]=useState('')
  const [busy,setBusy]=useState(true),[error,warn]=useState(''),[ready,start]=useState(false)
  const [editing,edit]=useState(false), title=useRef()
  const original=notes.find(n=>n.id===draft.id)||empty
  const dirty=original.title!==draft.title||original.body!==draft.body
  async function run(action){
    setBusy(true);warn('')
    try{await action()}catch(e){warn(e instanceof TypeError?'Cannot reach the notes server. Check the connection and retry.':e.message)}
    finally{setBusy(false)}
  }
  function load(){run(async()=>{const list=await api();setNotes(list);setDraft(list[0]||empty);start(true);if(!list.length)edit(true)})}
  useEffect(()=>{load()},[])
  useEffect(()=>{
    function guard(e){e.preventDefault();e.returnValue=true}
    if(dirty)window.addEventListener('beforeunload',guard)
    return ()=>window.removeEventListener('beforeunload',guard)
  },[dirty])
  function open(n){
    if(dirty&&!confirm('Discard unsaved changes?'))return
    setDraft(n);edit(true);warn('')
    if(!n.id){search('');requestAnimationFrame(()=>title.current.focus())}
  }
  function save(e){
    e.preventDefault()
    if(busy||!dirty||!draft.title.trim())return
    run(async()=>{
      const n=await api(draft.id?'PUT':'POST',draft.id,{title:draft.title.trim(),body:draft.body})
      setNotes([n,...notes.filter(x=>x.id!==n.id)]);setDraft(n);search('')
    })
  }
  function remove(){
    if(!confirm('Permanently delete “'+original.title+'”?'))return
    run(async()=>{await api('DELETE',draft.id);const rest=notes.filter(n=>n.id!==draft.id)
      setNotes(rest);setDraft(rest[0]||empty);edit(false);search('')})
  }
  const shown=notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes(q.trim().toLowerCase()))
  const words=draft.body.trim().split(/\s+/).filter(Boolean).length
  return <main className={editing?'editing':''}>
    <header><Layers size={28}/>Folio <small>My Personal notebook</small></header>
    {error&&<div role="alert">{error} {!ready&&<button onClick={load}>Retry</button>}</div>}
    {!ready? <p>{busy?'Opening notebook…':'Notebook offline'}</p>:<section>
      <aside>
        <div className="row"><strong>All notes <span>{notes.length}</span></strong>
        <button disabled={busy} onClick={()=>open(empty)}><Plus/>New note</button></div>
        <label><Search/><input placeholder="Search notes" aria-label="Search notes" value={q} onChange={e=>search(e.target.value)}/></label>
        {shown.map(n=><button disabled={busy} key={n.id} className={'card '+(draft.id===n.id?'active':'')} onClick={()=>open(n)}>
          <b>{n.title}</b><div>{n.body||'No text'}</div><small>{date(n.updated)}</small></button>)}
        {!shown.length&&<center><NotebookPen size={32}/><p>{notes.length?'No matching notes':'Your saved notes will appear here.'}</p></center>}
      </aside>
      <form onSubmit={save} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==='s')save(e)}}>
        <div className="row"><button type="button" className="back" onClick={()=>edit(false)}><ArrowLeft/>Notes</button>
        <small>{busy?'Working…':dirty?'Unsaved changes':draft.id?'Saved · '+date(draft.updated):'New note'}</small>
        {draft.id&&<button className="delete" type="button" aria-label="Delete note" disabled={busy} onClick={remove}><Trash2/></button>}
        <button disabled={busy||!dirty||!draft.title.trim()}><Check/>Save</button></div>
        <input ref={title} disabled={busy} aria-label="Title" placeholder="Untitled note" maxLength={120} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/>
        <textarea disabled={busy} aria-label="Note content" placeholder="Start writing…" maxLength={20000} value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})}/>
        <footer>{words} {words===1?'word':'words'} · {draft.body.length.toLocaleString()} / 20,000 characters</footer>
      </form>
    </section>}
    <p>Access is tied to this browser. Clearing site data loses access to your notes.</p>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
