import {useEffect, useState} from 'react'
import {ArrowUpRight, Check, EyeOff, LogOut, Plus, Save} from 'lucide-react'
import {Brand} from '../sections/Header.jsx'
import {newSection, request} from './api.js'
import {Settings, LabelEditor, SectionEditor} from './Editors.jsx'
import './admin.css'

function SignIn({onLogin, expired = false}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function login(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const password = new FormData(e.currentTarget).get('password')
      onLogin(await request('login', 'POST', {password}))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return <main className="admin login">
    <form className="panel" onSubmit={login}>
      <a className="site-link" href="/"><img src="/favicon.svg" width="52" height="52" alt=""/>На сайт <ArrowUpRight size={18}/></a>
      <h1>{expired ? 'Войдите снова' : 'Управление сайтом'}</h1>
      {expired && <p>Время сеанса истекло. После входа вы сможете сохранить свои правки.</p>}
      <label>Пароль<input required name="password" type="password" autoComplete="current-password" maxLength={256} /></label>
      {error && <p role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>Войти</button>
    </form>
  </main>
}

function Editor({initial, logout}) {
  const [data, setData] = useState(initial)
  const [tab, setTab] = useState('settings')
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [expired, setExpired] = useState(false)
  const [error, notify] = useState('')
  const [saved, setSaved] = useState(false)
  const {page} = data
  useEffect(() => {
    if (!dirty) return
    const leave = e => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', leave)
    return () => window.removeEventListener('beforeunload', leave)
  }, [dirty])
  function go(id) {
    setTab(id)
    window.scrollTo({top:0, behavior:'instant'})
  }
  function update(patch) {
    setData(current => ({...current, page:{...current.page,...patch}}))
    setDirty(true)
    setSaved(false)
    notify('')
  }
  async function save(e) {
    e.preventDefault()
    if (!dirty || busy) return
    setBusy(true)
    try {
      const result = await request('page', 'PUT', data)
      setData(result)
      setDirty(false)
      setSaved(true)
      notify('')
    } catch (error) {
      if (error.status === 401) return setExpired(true)
      let hint = ''
      if (error.field) {
        const [part, i, , j, key] = error.field.split('.')
        const section = page.sections[i]
        go(part === 'sections' && section ? section.id : part === 'labels' ? 'labels' : 'settings')
        if (section && section.items[j]) {
          hint = ' ' + (section.items[j].title.ru || 'Услуга №' + (+j + 1)) + '.'
          if (key === 'image') hint += ' Загрузите фото.'
        }
      }
      notify(error.message + hint)
    } finally {
      setBusy(false)
    }
  }
  async function exit() {
    if (dirty && !confirm('Выйти без сохранения изменений?')) return
    try {
      await request('logout', 'POST')
      logout()
    } catch (error) {
      if (error.status === 401) logout()
      else notify(error.message)
    }
  }
  function addSection() {
    const section = newSection()
    update({sections: [...page.sections, section]})
    go(section.id)
  }
  const tabs = [
    {id:'settings', text:'Общие настройки'},
    ...page.sections.map(s => ({id:s.id, text:s.nav.ru || s.title.ru || 'Новый раздел', hidden:!s.visible})),
    {id:'labels', text:'Подписи и кнопки'},
  ]
  const section = page.sections.find(s => s.id === tab)
  const uploadProps = {setBusy, notify}
  if (expired) return <SignIn expired onLogin={() => setExpired(false)} />
  return <div className="admin">
    <div className="admin-bar">
      <Brand title={page.title.ru} />
      <div className="toolbar">
        <a href="/" target="_blank" rel="noreferrer">Открыть сайт <ArrowUpRight size={18}/></a>
        <button onClick={exit}><LogOut size={17}/> Выйти</button>
      </div>
    </div>
    <div className="admin-tools">
      <div>
        <select aria-label="Перейти в раздел" value={tab} onChange={e => go(e.target.value)} disabled={busy}>
          {tabs.map(({id,text}) => <option key={id} value={id}>{text}</option>)}
        </select>
        <button className="add-section" disabled={busy} type="button" onClick={addSection}><Plus size={19}/>Добавить раздел</button>
        <div className="save-group">
          <span role="status">{busy ? 'Подождите…' : dirty ? 'Есть изменения' : ''}</span>
          <button className="btn primary" type="submit" form="editor" disabled={busy || !dirty}>
            {saved ? <Check size={18}/> : <Save size={18}/>} {saved ? 'Сохранено' : 'Сохранить'}
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
    <div className="admin-layout">
      <aside>
        {tabs.map(({id,text,hidden}) => <button key={id} type="button" disabled={busy}
          aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>{text} {hidden && <EyeOff size={16}/>}</button>)}
      </aside>
      <form id="editor" onSubmit={save}>
        <fieldset disabled={busy}>
          {tab === 'settings' && <Settings {...{page, update, uploadProps}}/>}
          {tab === 'labels' && <LabelEditor labels={page.labels} update={update}/>}
          {section && <SectionEditor key={section.id} {...{section,update,go,uploadProps}} sections={page.sections} />}
          <button disabled={busy} className="mobile-add" type="button" onClick={addSection}><Plus size={18}/>Добавить раздел</button>
        </fieldset>
      </form>
    </div>
  </div>
}

export default function Admin() {
  const [session, setSession] = useState(undefined)
  useEffect(() => {request('page').then(setSession).catch(() => setSession(null))}, [])
  if (session === undefined) return <main className="admin login">Загрузка…</main>
  return session ? <Editor initial={session} logout={() => setSession(null)} /> : <SignIn onLogin={setSession}/>
}
