/* Local static-site browser smoke tests; no live traffic, credentials or backend. */
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const base = 'http://127.0.0.1:8765';
const pages = ['/', '/stack/', '/cas-etude-reporting.html', '/cas-etude-acquisition.html', '/cas-etude-recrutement.html', '/simulateur.html'];
const server = spawn('python3', ['-m','http.server','8765','--bind','127.0.0.1'], {stdio:'ignore'});
const delay = ms => new Promise(r=>setTimeout(r,ms));
async function ready(){for(let i=0;i<50;i++){try{if((await fetch(base)).ok)return}catch{}await delay(100)}throw Error('Local server unavailable')}
async function openMobileNav(page){
  for(const id of ['nav-check','stack-nav-check']){
    const input=page.locator('#'+id);
    if(await input.count() && !(await input.isChecked())){
      const label=page.locator('label[for="'+id+'"]').first();
      if(await label.isVisible())await label.click();
    }
  }
}
async function run(){
  await ready();
  const browser=await chromium.launch();
  try{
    for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      const context=await browser.newContext({viewport,reducedMotion:'reduce'});
      // Avoid external fonts/services during deterministic local tests.
      await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
      const page=await context.newPage();const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      let current='';
      try{
        for(const path of pages){
          current=path;
          const response=await page.goto(base+path);
          assert.equal(response.status(),200,path);
          await page.locator('h1').first().waitFor({state:'visible'});
          assert.equal(await page.locator('html').getAttribute('data-theme'),'dark',path);
          if(viewport.width<600)await openMobileNav(page);
          const theme=page.locator('.theme-toggle').first();
          await theme.click();
          assert.equal(await page.locator('html').getAttribute('data-theme'),'light',path);
          await theme.click();
          assert.equal(await page.locator('html').getAttribute('data-theme'),'dark',path);
          const trigger=page.locator('.case-dropdown-trigger').first();
          await trigger.click();
          assert.equal(await trigger.getAttribute('aria-expanded'),'true',path);
          await page.keyboard.press('Escape');
          assert.equal(await trigger.getAttribute('aria-expanded'),'false',path);
          const lang=page.locator('.lang-trigger').first();
          await lang.click();
          await page.locator('.lang-btn[data-lang="en"]').click();
          assert.equal(await page.locator('html').getAttribute('lang'),'en',path);
          if(path==='/simulateur.html')assert.equal(await page.locator('#sim-language-note').isVisible(),true);
          if(viewport.width<600)await openMobileNav(page);
          await lang.click();
          await page.locator('.lang-btn[data-lang="fr"]').click();
          assert.equal(await page.locator('html').getAttribute('lang'),'fr',path);
          // Close mobile drawer before checking page width.
          await page.keyboard.press('Escape');
          const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
          assert.ok(overflow<=2,path+' horizontal overflow: '+overflow+'px');
          assert.deepEqual(errors,[],path+' uncaught script errors');
          console.log('PASS',viewport.width,path);
        }
        current='/simulateur.html';
        await page.goto(base+'/simulateur.html?s=comptabilite&v=-100&a_eta=0.71');
        assert.equal(await page.locator('#sl-volume').inputValue(),'10');
        assert.equal(await page.locator('#as-eta').inputValue(),'0.71');
        assert.ok(page.url().includes('a_eta=0.71'));
        await page.reload();
        assert.equal(await page.locator('#as-eta').inputValue(),'0.71');
        console.log('PASS',viewport.width,'simulator URL round-trip');
      }catch(e){
        fs.mkdirSync('test-results',{recursive:true});
        await page.screenshot({path:'test-results/failure-'+viewport.width+'.png',fullPage:true}).catch(()=>{});
        throw new Error(viewport.width+' '+current+': '+e.message);
      }finally{await context.close()}
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
