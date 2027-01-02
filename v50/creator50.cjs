// Start at the loaded title screen of an empty browser context. Leave it in the village.
const assert = require('node:assert/strict')
async function create(page,variant=0,snap=async()=>{}) {
 const act=k=>page.locator('[data-act="'+k+'"]')
 const press=k=>act(k).click()
 const snap49=key=>snap('draft-'+variant+'-'+key)
 const [name,soul,move,age,origin,path,trait,mark,points]=variant
    ? ['砺山','昊天锤','振地',10,1,0,24,'力透千钧',[7,9,5,3,5,6,7,6]]
    : ['青禾','蓝银草','结草',8,2,2,26,'飞鸿踏影',[6,4,10,4,6,5,4,9]]
 await page.locator('.titleCard .choices button').filter({hasText:'开始旅程'}).first().click()
 await page.locator('.creator49').waitFor({state:'visible'})
 await press('name')
 await page.locator('#name18').fill(name)
 await page.locator('#name18').press('Enter')
 await press('look/'+(variant?2:1))
 await press('age/'+age)
 await press('book')
 const query=page.locator('.atlas49 input')
 await query.fill(soul)
 const item=act('soul/plain29-'+(variant?17:16))
 await item.click()
 assert((await page.locator('.atlas49 .note30').innerText()).includes(move))
 await snap49('book')
 await press('confirm')
 assert((await act('book').innerText()).includes(soul))
 await press('tab/3')
 await press('origin/'+origin)
 await press('tab/2')
 const strike=act('plus/0')
 if(await page.evaluate(()=>matchMedia('(hover:hover)').matches)) {
   await strike.hover()
   await page.locator('.results49>b').filter({hasText:'悬停预览'}).waitFor({timeout:1800})
 }
 await strike.click()
 assert.equal((await page.locator('.caption49 strong').textContent()).trim(),'23')
 await press('minus/0')
 await press('path/'+path)
 assert.deepEqual((await page.locator('.stats49 strong').allTextContents()).map(Number),points)
 await snap49('stats')
 // Inspect all 32 new entries. Try a locked trait, auto-allocate and restore the preset.
 const labels=['体魄','力量','身法','魂力','智慧','仁德','诚信','口才']
 assert.deepEqual(await page.locator('.attribute50 b').allTextContents(),labels)
 const names=new Set()
 for(const [j,i] of [1,0,2,4,3,5,6,7].entries()){
   if(j===0||j===4)await press('tab/'+(j===0?6:7))
   await press('filter/'+i)
   const choices=page.locator('.choices50 button')
   assert.equal(await choices.count(),4)
   for(const value of await choices.locator('b').allTextContents()){
     assert.equal(value.length,4)
     names.add(value)
   }
   for(const value of await choices.locator('small').allTextContents())assert(value.includes(labels[j]+' ≥ '))
 }
 assert.equal(names.size,32)
 await press('gift/63')
 await snap49('speech')
 if(variant){
   assert((await act('start').innerText()).includes('配点激活'))
   await press('start')
   const mapped=(await page.locator('.stats49 strong').allTextContents()).map(Number)
   assert.equal(mapped[7],9)
   assert.equal(mapped.slice(4).reduce((a,b)=>a+b,0),24)
   assert.deepEqual(mapped.slice(0,4),points.slice(0,4))
   await press('path/'+path)
 }
 await press('tab/5')
 await press('gift/'+trait)
 assert((await act('start').innerText()).includes('确认开始'))
 await snap49('trait')
 const values=await page.locator('.results49 strong').allTextContents()
 await press('start')
 await page.locator('.world32 canvas.field32').waitFor({state:'visible',timeout:12000})
 await page.locator('.world32 .right48 [aria-label="人物"]').click()
 const profile=page.locator('.world32 .profile46')
 const visible=await profile.innerText()
 for(const text of [name,soul,move,mark,...labels])assert(visible.includes(text),'missing profile detail '+text)
 await snap49('profile')
 await profile.locator('.lifeHead36 button').click()
 await page.locator('.world32 .right48 [aria-label="魂技"]').click()
 const study=page.locator('.world32 .moves49')
 assert((await study.innerText()).includes(move))
 await snap49('ability')
 await study.locator('.lifeHead36 button').click()
 await page.locator('.world32 .right48').waitFor({state:'visible'})
 console.log('CREATION OK',JSON.stringify({name,soul,move,age,mark,points,values}))
 return {name,soul,move,age,mark,points,values}
}
module.exports=create
