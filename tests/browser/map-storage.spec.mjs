import {test,expect} from '@playwright/test'

test('map notes retain drafts on blocked writes and recover after storage returns',async({page})=>{
  await page.goto('/occulta1337/?view=maps')
  const note=page.getByRole('textbox',{name:'Notes for Operation Firestorm',includeHidden:true})
  await note.locator('..').locator('summary').click()
  await note.fill('original')
  await expect(note).toHaveAccessibleDescription('Saved locally.')
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      if(k.startsWith('occulta-map-note:'))throw new DOMException('Full','QuotaExceededError')
      return write.call(this,k,v)
    }
    window.restoreWrites=()=>{Storage.prototype.setItem=write}
  })
  await note.fill('local draft')
  await expect(note).toHaveAccessibleDescription(/Not saved/)
  await page.locator('#map-notes-import').setInputFiles({name:'notes.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schemaVersion:1,notes:{'Operation Firestorm':'import'}}))})
  await expect(page.locator('#map-notes-status')).toContainText('storage unavailable')
  await expect(note).toHaveValue('local draft')
  expect(await page.evaluate(()=>localStorage.getItem('occulta-map-note:Operation Firestorm'))).toBe('original')
  await page.evaluate(()=>window.restoreWrites())
  await note.fill('recovered')
  await expect(note).toHaveAccessibleDescription('Saved locally.')
  await page.reload()
  await expect(note).toHaveValue('recovered')
})
