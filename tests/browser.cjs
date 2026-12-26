'use strict';
// Run with Node and an externally available Playwright installation.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'..','LXRowGleaner.html'))).href;
const evidence=process.argv[3];
const doc=(name,txt)=>({name,mimeType:'text/markdown',buffer:Buffer.from(txt)});
const batch=Array.from({length:10},(_,i)=>doc('样本'+i+'.md',
  '# Note\nID|Price\n-|-\n'+i+'|7\n\nPrice|ID\n-|-\n8|X'+i+'\n'));
async function run(channel){
  const browser=await chromium.launch({channel,headless:true});
  console.log(process.platform,channel,browser.version());
  try {
    const ctx=await browser.newContext({offline:true,locale:'zh-CN',viewport:{width:1440,height:940}});
    const p=await ctx.newPage();
    p.setDefaultTimeout(4500);
    const errors=[],requests=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(!/^(data:|file:|blob:)/.test(r.url())) requests.push(r.url())});
    await p.goto(url);
    const el=s=>p.locator(s).first(), click=s=>el(s).click(), txt=s=>el(s).innerText();
    const lang=()=>p.locator('html').getAttribute('lang');
    const rows=()=>p.locator('#sheet tbody tr').count();
    const upload=async files=>{await el('#files').setInputFiles(files); await p.waitForFunction(()=>!document.body.hasAttribute('aria-busy'))};
    const download=async()=>{
      const pending=p.waitForEvent('download');
      await click('#export');
      const d=await pending;
      assert.match(d.suggestedFilename(),/\.csv$/);
      const b=fs.readFileSync(await d.path(),'utf8');
      await d.delete();
      return b;
    };
    const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const shot=async name=>{if(evidence&&channel==='msedge')await p.screenshot({path:path.join(evidence,name+'.png')})};
    assert.equal(await lang(),'en');
    assert.ok(await rows()>=6);
    await fit(); await shot('en');
    await click('#zh'); assert.equal(await lang(),'zh-CN'); await shot('zh');
    await p.reload();assert.equal(await lang(),'zh-CN');
    await click('#en');
    await p.evaluate(()=>localStorage.setItem('LXRowGleaner.lang','unknown'));
    await p.reload();assert.equal(await lang(),'en');
    await p.keyboard.press('Tab');
    assert.ok(await p.evaluate(()=>document.activeElement.matches(':focus-visible')));
    await click('#help'); assert.ok(await el('dialog[open]').isVisible());
    await p.keyboard.press('Escape');assert.equal(await p.locator('dialog[open]').count(),0);
    console.log('PASS offline sample, locale, reopen, keyboard, guide');
    await upload(batch);
    assert.equal(await rows(),20);
    assert.equal(await p.locator('#notes input:checked').count(),20);
    await el('#sheet tbody tr:nth-child(2) button').focus();
    await p.keyboard.press('Enter');
    assert.match(await txt('#source'),/8\|X0/);
    const csv=await download();
    assert.ok(csv.startsWith('\ufeff"Source file","Source line","ID","Price"\r\n'));
    const records=csv.trimEnd().split('\r\n').slice(1);
    assert.equal(records.length,20);
    for(let i=0;i<10;i++){
      assert.equal(records[i*2],'"样本'+i+'.md","4","'+i+'","7"');
      assert.equal(records[i*2+1],'"样本'+i+'.md","8","X'+i+'","8"');
    }
    await el('#notes input:checked').focus(); await p.keyboard.press('Space');
    assert.equal(await rows(),19);
    await el('#search').fill('X3');
    assert.equal(await rows(),1);await click('#zh');
    assert.equal(await rows(),1);assert.equal(await el('#search').inputValue(),'X3');
    assert.equal(await p.locator('#notes input:checked').count(),19);
    const cn=await download(); assert.match(cn,/来源文件/);assert.equal(cn.trimEnd().split('\r\n').length,20);
    await click('#en');await el('#search').fill('');assert.equal(await rows(),19);
    await click('#clear');assert.equal(await rows(),0);assert.ok(await el('#export').isDisabled());
    await click('#undo');assert.equal(await rows(),19);
    await click('#clear');
    console.log('PASS 10 files/20 tables, all CSV rows, trace, selection, view filter, undo');
    const longName='long-note-'.repeat(15)+'.md';
    await upload([doc(longName,'A|B\n-|-\n=1|<img src=x>\nwrong|width|row\n\nA|A\n-|-\n1|2\n\nOther|Count\n-|-\na|9')]);
    assert.equal(await rows(),1);
    assert.equal(await p.locator('#sheet img').count(),0);
    assert.match(await download(),/"'=1","<img src=x>"/);
    await click('#issues');assert.match(await txt('#problems'),/Duplicate/i);
    await click('#problems button[data-line="4"]');
    assert.match(await txt('#source'),/wrong\|width\|row/);
    await el('#schema').selectOption({index:1});
    assert.match(await txt('#sheet'),/Other/);
    for(const [width,height] of [[1280,720],[960,600],[720,470]]){
      await p.setViewportSize({width,height});await fit();
      await click('#zh');await fit();await click('#en');
    }
    await p.setViewportSize({width:1440,height:940});
    await p.evaluate(()=>document.body.style.zoom='1.25');await fit();
    await p.evaluate(()=>document.body.style.zoom='');
    await upload([doc('broken.md',[255])]);assert.match(await txt('#notice'),/UTF-8/);
    assert.equal(await rows(),1);
    await click('#clear'); await upload([doc('empty.md','Hello')]);assert.equal(await rows(),0);
    assert.ok(await el('#export').isDisabled());
    await click('#undo');await click('#example');assert.ok(await rows()>=6);
    assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage)),['LXRowGleaner.lang']);
    console.log('PASS mismatches, formula and markup, schema, invalid bytes, long name, desktop sizing');
    const alt=await ctx.newPage();
    await alt.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('storage disabled')}}));
    await alt.goto(url);assert.equal(await alt.locator('html').getAttribute('lang'),'en');
    await alt.locator('#zh').click();assert.equal(await alt.locator('html').getAttribute('lang'),'zh-CN');
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log('PASS blocked storage, zero external requests and page errors');
  }finally{await browser.close()}
}
(async()=>{for(const channel of ['msedge','chrome'])await run(channel)})().catch(e=>{console.error(e);process.exitCode=1});
