import {useState} from 'react'
import {ChevronDown, Plus} from 'lucide-react'
import {newItem} from './api.js'
import {Pair, Visibility, Picture, Ordering} from './Fields.jsx'

const labelNames = {
  telegram:'Кнопка Telegram', call:'Звонок', top:'Наверх', close:'Закрытие окна',
  menu:'Навигация', details:'Подробнее', message:'Текст Telegram, {service} заменится названием услуги',
  language:'Выбор языка', ru:'Русский язык', en:'Английский язык',
  vnd:'Знак донга', rub:'Знак рубля', usd:'Знак доллара',
}

export function Settings({page, update, uploadProps}) {
  const {hero, footer} = page
  const updateHero = patch => update({hero: {...hero,...patch}})
  const updateFooter = patch => update({footer: {...footer,...patch}})
  return <>
    <div className="panel">
      <h2>Сайт и контакты</h2>
      <Pair label="Название сайта" data={page} update={update} field="title"/>
      <label>Телефон и Telegram
        <input type="tel" required pattern="\+[1-9][0-9]{6,14}" value={page.phone} onChange={e => update({phone:e.target.value})}/>
        <small>Международный формат с плюсом, без пробелов</small>
      </label>
    </div>
    <div className="panel">
      <div className="panel-title"><h2>Обо мне</h2><Visibility value={hero.visible} onChange={visible => updateHero({visible})}/></div>
      <div className="pair">
        <Picture {...uploadProps} label="Портрет" id={hero.portrait} onUploaded={portrait => updateHero({portrait})}/>
        <Picture {...uploadProps} label="Фон" id={hero.background} onUploaded={background => updateHero({background})}/>
      </div>
      {Object.entries({location:'Место', greeting:'Приветствие', name:'Имя', caption:'Подпись на фото', description:'Обо мне'})
        .map(([field, label]) => <Pair key={field} {...{label,field}} data={hero} update={updateHero}
          multiline={field === 'description'} max={field === 'description' ? 1200 : 90}/>)}
    </div>
    <div className="panel">
      <div className="panel-title"><h2>Подвал сайта</h2><Visibility value={footer.visible} onChange={visible => updateFooter({visible})}/></div>
      <Pair field="nav" label="В меню" data={footer} update={updateFooter}/>
      <Pair field="title" label="Заголовок" data={footer} update={updateFooter}/>
      <Pair field="description" label="Текст" data={footer} update={updateFooter} multiline max={1200}/>
    </div>
  </>
}

export function LabelEditor({labels, update}) {
  return <div className="panel">
    <h2>Подписи и кнопки</h2>
    {Object.entries(labelNames).map(([field, label]) => <Pair key={field} {...{field,label}} data={labels}
      update={patch => update({labels:{...labels,...patch}})} multiline={field === 'message'} max={field === 'message' ? 1200 : 90}/>)}
  </div>
}

function ItemEditor({item, update, index, items, onList, uploadProps}) {
  const [expanded, setExpanded] = useState(!item.image)
  return <div className="panel item-editor">
    <div className="panel-title">
      <button type="button" className="expand" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
        {item.image && <img src={'/images/' + item.image + '?size=small'} alt=""/>}
        <span>{item.title.ru || 'Новая услуга'}</span><ChevronDown size={18}/>
      </button>
      <Visibility value={item.visible} onChange={visible => update({visible})} />
    </div>
    <div className="price-fields">
      {['usd', 'vnd', 'rub'].map(currency => <label key={currency}>{currency.toUpperCase()}
        <input required type="number" inputMode="numeric" min="0" max="9999999999" step="1"
          value={item.price[currency]}
          onChange={e => update({price:{...item.price,[currency]:e.target.value === '' ? '' : Number(e.target.value)}})}/>
      </label>)}
    </div>
    {expanded && <>
      <Picture label="Фото услуги" id={item.image} onUploaded={image => update({image})} {...uploadProps}/>
      <Pair field="title" label="Название" data={item} update={update}/>
      <Pair field="description" label="Краткое описание" data={item} update={update} multiline max={1200}/>
      <Pair field="details" label="Подробности" data={item} update={update} multiline optional max={2000}/>
      <Ordering list={items} index={index} onList={onList}/>
    </>}
  </div>
}

export function SectionEditor({section, sections, update, go, uploadProps}) {
  const index = sections.indexOf(section)
  const setSection = patch => update({sections: sections.map(s => s === section ? {...s,...patch} : s)})
  const setItems = items => setSection({items})
  const {items} = section
  return <>
    <div className="panel">
      <div className="panel-title">
        <h2>Раздел {index + 1}</h2>
        <Visibility value={section.visible} onChange={visible => setSection({visible})} />
      </div>
      <Pair field="title" label="Заголовок" data={section} update={setSection}/>
      <Pair field="nav" label="В меню" data={section} update={setSection}/>
      <Pair field="badge" label="Пометка у заголовка" data={section} update={setSection} optional max={60}/>
      <Pair field="unit" label="Подпись у цены" data={section} update={setSection} optional max={40}/>
      <div className="panel-title">
        <label>Фон
          <select value={section.theme} onChange={e => setSection({theme:e.target.value})}>
            <option value="white">Белый</option><option value="mint">Мятный</option>
            <option value="sand">Песочный</option><option value="sky">Голубой</option>
          </select>
        </label>
        <Ordering list={sections} index={index} onList={sections => update({sections})} onRemove={() => go('settings')}/>
      </div>
    </div>
    <div className="panel-heading">
      <h2>Услуги</h2>
      <p>Нажмите на название для редактирования. Раздел без видимых услуг не появится на сайте.</p>
    </div>
    {items.map((item, i) => <ItemEditor key={item.id} {...{item,items,uploadProps}} index={i} onList={setItems}
      update={patch => setItems(items.map(s => s === item ? {...s,...patch} : s))} />)}
    <button className="add-item" type="button" onClick={() => setItems([...items,newItem()])}><Plus size={19}/>Добавить услугу</button>
  </>
}
