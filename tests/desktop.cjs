'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'..','LXRowGleaner.html'))).href;
const evidence=process.argv[3];
const fixture=name=>({name,mimeType:'text/plain',buffer:Buffer.from('Key|Amount\n-|-\n'+Array.from({length:105},(_,i)=>i+'|'+(300-i)).join('\n'))});
async function test(channel) {
  const browser=await chromium.launch({channel});
  try{
    const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:940}});
    const p=await ctx.newPage(),other=await ctx.newPage();
    const errs=[];
    p.on('pageerror',e=>errs.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errs.push(r.url())});
    p.setDefaultTimeout(6000);
    await p.goto(url);await other.goto(url);
    const el=s=>p.locator(s).first(),click=s=>el(s).click();
    const upload=async a=>{await el('#files').setInputFiles(a);await p.waitForFunction(()=>!document.body.hasAttribute('aria-busy'))};
    const geometry=async()=>p.evaluate(()=>{
      const code=document.querySelector('#code'),line=code.querySelector('.hit');
      const center=line.getBoundingClientRect().top-code.getBoundingClientRect().top;
      const height=line.getBoundingClientRect().height;
      return {center,height,box:code.clientHeight,rows:code.clientHeight/height,overflow:document.querySelector('main').scrollHeight-document.querySelector('main').clientHeight};
    });
    console.log(channel,browser.version(),await geometry());
    const geo=await geometry();
    assert.equal(geo.rows%2,1,'source viewport should fit an odd number of whole lines');
    await click('#zh');await other.waitForFunction(()=>document.documentElement.lang==='zh-CN');
    await click('#en');await click('#all');assert.ok(await el('#export').isDisabled());
    await click('#all');assert.equal(await p.locator('#notes input:checked').count(),3);
    await click('#toggle');assert.ok(await el('#code').isHidden());await click('#toggle');
    await click('#issues');await click('#problems button');
    assert.match(await el('#source .hit').innerText(),/Basil/);
    if(evidence&&channel==='chrome')await p.screenshot({path:path.join(evidence,'issue.png')});
    await upload([fixture('list.md'),fixture('list.md')]);
    assert.match(await el('#notice').innerText(),/Repeated/);
    assert.equal(await p.locator('#sheet tbody tr').count(),50);
    await click('#next');await click('#next');
    await click('#sheet tbody tr:nth-child(6) button');
    assert.match(await el('#sourceName').innerText(),/list.md \(2\)/);
    await click('#zh');assert.match(await el('#sourceName').innerText(),/list.md \(2\)/);
    await click('#prev');assert.match(await el('#shown').innerText(),/51–100/);
    await click('#en');await click('#notes .close');assert.equal(await p.locator('#notes input').count(),1);
    await click('#undo');assert.equal(await p.locator('#notes input').count(),2);
    await click('#clear');
    await p.evaluate(()=>{
      const dt=new DataTransfer();
      dt.items.add(new File(['a|b\n-|-\n1|2\n3|4|5\n6|7|8\n9|1|2\n3|4|5'],'dropped.md'));
      document.body.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true}));
    });
    await p.waitForSelector('#sheet tbody tr');
    await click('#issues');
    for(const [width,height] of [[1280,720],[1366,768],[1440,831],[1440,900],[1024,670],[1920,1080]]){
      await p.setViewportSize({width,height});
      for(const id of ['zh','en']){
        await click('#'+id);
        const metrics=await geometry();
        assert.ok(metrics.overflow<2,JSON.stringify({width,height,id,metrics}));
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
    }
    await upload([{name:'too-large.md',mimeType:'text/plain',buffer:Buffer.alloc(2097153)}]);
    assert.match(await el('#notice').innerText(),/limit/);
    assert.match(await el('#sourceName').innerText(),/dropped/);
    await upload([fixture('next.md'),fixture('bad.exe')]);
    assert.match(await el('#notice').innerText(),/Skipped 1/);
    assert.equal(await p.locator('#notes .note').count(),2);
    await click('#clear');
    const sample=path.join(__dirname,'fixture.md');
    const before=fs.readFileSync(sample);
    const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click('#open')]);
    await chooser.setFiles(sample);
    await p.waitForSelector('#sheet tbody tr');
    assert.match(await el('#sheet').innerText(),/Linen/);
    assert.equal(await p.locator('#sheet tbody tr').count(),2);
    const [download]=await Promise.all([p.waitForEvent('download'),click('#export')]);
    const csv=fs.readFileSync(await download.path(),'utf8');
    assert.equal(csv,'\ufeff"Source file","Source line","Material","Pieces"\r\n"fixture.md","5","Linen","4"\r\n"fixture.md","13","Wool","10"\r\n');
    assert.deepEqual(fs.readFileSync(sample),before);
    await download.delete();
    assert.deepEqual(errs,[]);
    console.log('PASS multi-window language, source, all, paging, repeated names, drop, remove, undo, desktop geometry, limits, partial batch, disk input and download');
  }finally{await browser.close()}
}
(async()=>{for(const channel of ['msedge','chrome'])await test(channel)})().catch(e=>{console.error(e);process.exitCode=1});
