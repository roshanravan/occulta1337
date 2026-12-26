// Private galleries live inside #private-controls, outside the global search index.
function button(label, action) {
  const element = document.createElement('button')
  element.type = 'button'
  element.textContent = label
  element.onclick = action
  return element
}

export function thumbnail(item, open) {
  const trigger = button('', open)
  trigger.className = 'shot-thumb'
  trigger.setAttribute('aria-label', 'Enlarge ' + item.title)
  const image = document.createElement('img')
  image.loading = 'lazy'
  image.decoding = 'async'
  image.alt = item.alt
  image.src = item.src
  trigger.append(image)
  return trigger
}

export function gallery(root,wrap) {
  const list = document.createElement('div')
  list.className = 'shot-list'
  const modal = document.createElement('dialog')
  modal.className = 'shot-view'
  modal.setAttribute('aria-label','Historical screenshot viewer')
  const caption = document.createElement('p')
  caption.setAttribute('aria-live','polite')
  const image = document.createElement('img')
  const close = button('Close',()=>modal.close())
  const previous = button('Previous',()=>show(index-1))
  const next = button('Next',()=>show(index+1))
  const record = button('View configuration',()=>{
    const details = items[index].details
    modal.close()
    details.open = true
    details.querySelector('summary').focus()
    details.scrollIntoView({block:'center'})
  })
  modal.append(close,caption,image,previous,next,record)
  root.append(list,modal)
  let items = [], index = 0
  function show(i) {
    index = (i+items.length)%items.length
    const item = items[index]
    caption.textContent = (index+1)+' / '+items.length+' Â· '+item.title+' Â· Historical capture'
    image.src = item.src
    image.alt = item.alt
    previous.disabled = next.disabled = items.length<2
    if (!modal.open) modal.showModal()
  }
  function clear() {
    image.removeAttribute('src')
    image.alt = ''
    caption.textContent = ''
  }
  modal.onclose = ()=>{if(!modal.open) clear()}
  modal.onkeydown = e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      show(index+(e.key==='ArrowLeft'?-1:1))
    }
  }
  return entries=>{
    if(modal.open) modal.close()
    clear()
    items = entries
    list.replaceChildren(...items.map((item,i)=>{
      const trigger = thumbnail(item,()=>show(i))
      const label = document.createElement('span')
      label.textContent = item.title
      trigger.append(label)
      return wrap ? wrap(item,trigger) : trigger
    }))
    root.hidden = !items.length
  }
}

// A comparison may include a configuration hidden by the current filters.
export function comparisonPhotos(table, groups) {
  if(!groups.some(group=>group.length)) return
  const row = table.tBodies[0].insertRow()
  const label = document.createElement('th')
  label.scope = 'row'
  label.textContent = 'Historical screenshots'
  row.append(label)
  for(const group of groups){
    const cell = row.insertCell()
    if(!group.length) cell.textContent = 'No image'
    for(const item of group){
      const img = document.createElement('img')
      img.className = 'shot-compare'
      img.alt = item.alt
      img.loading = 'lazy'
      img.src = item.src
      cell.append(img)
    }
  }
}
