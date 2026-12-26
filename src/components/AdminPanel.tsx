import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Copy, Pencil, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { CardTarget, CardType, ClothingCategory, DeckCategory } from '../types/game'

type AdminCard = {
  id: string
  card_type: CardType
  category: DeckCategory | ClothingCategory
  prompt: string
  target_category: CardTarget
  player_category: ClothingCategory | null
  enabled: boolean
}

type Props = { onClose: () => void }

const blank = {
  id: '',
  card_type: 'truth' as CardType,
  category: 'flirty' as DeckCategory | ClothingCategory,
  prompt: '',
  target_category: 'choice' as CardTarget,
  player_category: null as ClothingCategory | null,
  enabled: true,
}

export default function AdminPanel({ onClose }: Props) {
  const [email, setEmail] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [cards, setCards] = useState<AdminCard[]>([])
  const [draft, setDraft] = useState(blank)
  const [editing, setEditing] = useState(false)
  const [filterType, setFilterType] = useState<'all' | CardType>('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  async function refresh() {
    if (!supabase) return
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || user.is_anonymous) { setUserId(null); setIsAdmin(false); setCards([]); return }
    setUserId(user.id)
    const { data: allowed, error: adminError } = await supabase.rpc('is_game_admin')
    if (adminError) { setNotice(adminError.message); setIsAdmin(false); return }
    setIsAdmin(Boolean(allowed))
    if (allowed) {
      const { data, error } = await supabase.from('game_cards').select('*').order('card_type').order('category').order('created_at')
      if (error) setNotice(error.message)
      else setCards((data ?? []) as AdminCard[])
    }
  }

  useEffect(() => {
    if (!supabase) return
    void refresh()
    const { data: listener } = supabase.auth.onAuthStateChange(() => { window.setTimeout(() => void refresh(), 0) })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function sendLink() {
    if (!supabase || !email.trim()) return
    setBusy(true); setNotice('')
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin, shouldCreateUser: true },
    })
    setNotice(error ? error.message : 'Check your email for the secure admin sign-in link.')
    setBusy(false)
  }

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    setUserId(null); setIsAdmin(false); setCards([])
    setNotice('Signed out.')
  }

  async function saveCard() {
    if (!supabase || !draft.prompt.trim()) return
    setBusy(true); setNotice('')
    const payload = {
      card_type: draft.card_type,
      category: draft.category,
      prompt: draft.prompt.trim(),
      target_category: draft.target_category,
      player_category: draft.player_category,
      enabled: draft.enabled,
    }
    const result = editing
      ? await supabase.from('game_cards').update(payload).eq('id', draft.id)
      : await supabase.from('game_cards').insert(payload)
    if (result.error) setNotice(result.error.message)
    else {
      setNotice(editing ? 'Card updated.' : 'Card added.')
      setDraft(blank); setEditing(false); await refresh()
    }
    setBusy(false)
  }

  function editCard(card: AdminCard) {
    setDraft({ ...card }); setEditing(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function toggleCard(card: AdminCard) {
    if (!supabase) return
    const { error } = await supabase.from('game_cards').update({ enabled: !card.enabled }).eq('id', card.id)
    if (error) setNotice(error.message)
    else { setNotice(card.enabled ? 'Card disabled.' : 'Card enabled.'); await refresh() }
  }

  async function deleteCard(card: AdminCard) {
    if (!supabase || !window.confirm('Permanently delete this card?')) return
    const { error } = await supabase.from('game_cards').delete().eq('id', card.id)
    if (error) setNotice(error.message)
    else { setNotice('Card deleted.'); await refresh() }
  }

  async function copyBootstrap() {
    if (!userId) return
    const sql = `insert into private.game_admins (user_id) values ('${userId}') on conflict (user_id) do nothing;`
    await navigator.clipboard.writeText(sql)
    setCopied(true); window.setTimeout(() => setCopied(false), 1500)
  }

  const filtered = cards.filter(card =>
    (filterType === 'all' || card.card_type === filterType) &&
    (filterCategory === 'all' || card.category === filterCategory) &&
    (!search || card.prompt.toLowerCase().includes(search.toLowerCase()))
  )
  const categoryOptions = draft.card_type === 'punishment'
    ? [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]
    : [{ value: 'flirty', label: 'Flirty' }, { value: 'sexy', label: 'Sexy' }, { value: 'funny', label: 'Funny' }, { value: 'group', label: 'Group' }]

  return <section className="panel page-width admin-panel">
    <button className="back-link" onClick={onClose}><ArrowLeft size={14}/> Back to game</button>
    <div className="panel-heading"><div className="eyebrow"><ShieldCheck size={14}/> PRIVATE ADMIN AREA</div><h2>Card manager</h2><p>Manage the persistent Truth, Dare and Punishment decks.</p></div>
    {!supabase ? <p className="notice">Configure the After Hours Supabase project before using admin tools.</p> : !userId ? <div className="admin-login">
      <h3>Admin sign in</h3><p>Use your admin email. Supabase will send a one-time secure sign-in link.</p>
      <label className="field-label">ADMIN EMAIL</label><input className="text-input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
      <button className="primary-btn full-btn" disabled={busy || !email.trim()} onClick={()=>void sendLink()}>{busy?'Sending…':'Send sign-in link'}</button>
    </div> : !isAdmin ? <div className="admin-bootstrap">
      <h3>One-time admin authorization</h3><p>You are signed in, but this account is not yet on the game's admin allowlist. Copy the SQL below and run it in the After Hours Supabase SQL Editor.</p>
      <div className="bootstrap-id"><small>YOUR AUTH USER ID</small><code>{userId}</code></div>
      <button className="secondary-btn full-btn" onClick={()=>void copyBootstrap()}><Copy size={15}/>{copied?'Copied':'Copy admin authorization SQL'}</button>
      <button className="secondary-btn full-btn" onClick={()=>void refresh()}><RefreshCw size={15}/> I ran the SQL — check access</button>
      <button className="back-link" onClick={()=>void signOut()}>Sign out</button>
    </div> : <>
      <div className="admin-toolbar"><span className="admin-status"><ShieldCheck size={14}/> Admin verified</span><button className="secondary-btn" onClick={()=>void signOut()}>Sign out</button></div>
      <div className="admin-editor">
        <div className="card-title">{editing?'EDIT CARD':'ADD A CARD'} <button className="back-link" onClick={()=>{setDraft(blank);setEditing(false)}}>Clear</button></div>
        <div className="admin-form-grid">
          <label><span className="field-label">CARD TYPE</span><select className="text-input" value={draft.card_type} onChange={e=>{const type=e.target.value as CardType;setDraft(v=>({...v,card_type:type,category:type==='punishment'?'male':'flirty',player_category:null}))}}><option value="truth">Truth</option><option value="dare">Dare</option><option value="punishment">Punishment</option></select></label>
          <label><span className="field-label">DECK</span><select className="text-input" value={draft.category} onChange={e=>setDraft(v=>({...v,category:e.target.value as DeckCategory|ClothingCategory}))}>{categoryOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
          <label><span className="field-label">TARGET</span><select className="text-input" value={draft.target_category} onChange={e=>setDraft(v=>({...v,target_category:e.target.value as CardTarget}))}><option value="self">Self</option><option value="partner">Partner</option><option value="group">Group</option><option value="choice">Choice</option></select></label>
          <label><span className="field-label">PLAYER CATEGORY (OPTIONAL)</span><select className="text-input" value={draft.player_category ?? ''} onChange={e=>setDraft(v=>({...v,player_category:(e.target.value||null) as ClothingCategory|null}))}><option value="">Any</option><option value="male">Male</option><option value="female">Female</option></select></label>
        </div>
        <label className="field-label spaced">CARD PROMPT</label><textarea className="text-input admin-prompt" value={draft.prompt} onChange={e=>setDraft(v=>({...v,prompt:e.target.value}))} rows={4} maxLength={1000} placeholder="Write the card prompt…"/>
        <label className="admin-enabled"><input type="checkbox" checked={draft.enabled} onChange={e=>setDraft(v=>({...v,enabled:e.target.checked}))}/> Enabled in games</label>
        <button className="primary-btn full-btn" disabled={busy || draft.prompt.trim().length<5} onClick={()=>void saveCard()}>{editing?<Check size={16}/>:<Plus size={16}/>} {busy?'Saving…':editing?'Save changes':'Add card'}</button>
      </div>
      <div className="admin-list">
        <div className="card-title">CARD LIBRARY <b>{filtered.length} / {cards.length}</b></div>
        <input className="text-input" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search card prompts…"/>
        <div className="admin-filters"><select className="text-input" value={filterType} onChange={e=>setFilterType(e.target.value as 'all'|CardType)}><option value="all">All types</option><option value="truth">Truth</option><option value="dare">Dare</option><option value="punishment">Punishment</option></select><select className="text-input" value={filterCategory} onChange={e=>setFilterCategory(e.target.value)}><option value="all">All decks</option><option value="flirty">Flirty</option><option value="sexy">Sexy</option><option value="funny">Funny</option><option value="group">Group</option><option value="male">Male</option><option value="female">Female</option></select></div>
        {filtered.map(card=><article className={card.enabled?'admin-card':'admin-card disabled-card'} key={card.id}><div><div className="admin-card-meta">{card.card_type.toUpperCase()} · {card.category.toUpperCase()} · {card.target_category.toUpperCase()}</div><p>{card.prompt}</p>{card.player_category&&<small>For {card.player_category} players</small>}</div><div className="admin-card-actions"><button title="Edit" onClick={()=>editCard(card)}><Pencil size={15}/></button><button title={card.enabled?'Disable':'Enable'} onClick={()=>void toggleCard(card)}>{card.enabled?'Disable':'Enable'}</button><button title="Delete" onClick={()=>void deleteCard(card)}><Trash2 size={15}/></button></div></article>)}
      </div>
    </>}
    {notice&&<p className="notice">{notice}</p>}
  </section>
}
