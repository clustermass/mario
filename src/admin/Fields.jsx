import {ArrowDown, ArrowUp, Camera, Eye, EyeOff, Trash2} from 'lucide-react'
import {request} from './api.js'

export function Pair({label, data, field, update, multiline = false, max = 90, optional = false}) {
  const Element = multiline ? 'textarea' : 'input'
  return <div className="pair">
    {['ru', 'en'].map(lang => <label key={lang}>
      <span>{label} <small>{lang.toUpperCase()}</small></span>
      <Element value={data[field][lang]} lang={lang} required={!optional} maxLength={max}
        rows={multiline ? 4 : undefined}
        onChange={e => update({[field]: {...data[field], [lang]:e.target.value}})} />
    </label>)}
  </div>
}

export function Picture({id, label, onUploaded, setBusy, notify}) {
  async function upload(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 8 * 1024 * 1024) return notify('Файл больше 8 МБ. Выберите фото поменьше.')
    setBusy(true)
    try {
      const result = await request('images', 'POST', file)
      onUploaded(result.id)
      notify('')
    } catch (error) {
      notify(error.message)
    } finally {
      setBusy(false)
    }
  }
  return <label className="picture">
    {id ? <img src={'/images/' + id + '?size=small'} alt="" /> : <Camera />}
    <span>{label}<strong>{id ? 'Заменить фото' : 'Загрузить фото'}</strong>
      <small>JPEG, PNG, WebP · до 8 МБ</small></span>
    <input aria-label={label} type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} />
  </label>
}

export function Visibility({value, onChange}) {
  return <button type="button" className={'visibility' + (value ? ' shown' : '')} aria-pressed={value}
    onClick={() => onChange(!value)}>
    {value ? <Eye size={17} /> : <EyeOff size={17} />}{value ? 'Видно' : 'Скрыто'}
  </button>
}

export function Ordering({index, list, onList, onRemove}) {
  function move(step) {
    const next = list.slice()
    next.splice(index + step, 0, ...next.splice(index, 1))
    onList(next)
  }
  return <div className="ordering">
    <button type="button" title="Выше" onClick={() => move(-1)} disabled={index === 0}><ArrowUp size={18}/></button>
    <button type="button" title="Ниже" onClick={() => move(1)} disabled={index === list.length - 1}><ArrowDown size={18}/></button>
    <button type="button" className="danger" title="Удалить" onClick={() => {
      if (confirm('Удалить этот блок со всем содержимым? Изменение вступит в силу после сохранения.')) {
        onList(list.filter((_, i) => i !== index))
        onRemove?.()
      }
    }}><Trash2 size={18}/></button>
  </div>
}
