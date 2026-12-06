'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const playwright = require('playwright');
const engine = process.env.USBRIN_BROWSER || 'chromium';
assert.ok(['chromium','firefox','webkit'].includes(engine));
const dist = path.resolve(__dirname,'../dist');
const out = path.resolve(__dirname,'artifacts/compatibilidade',engine);
fs.mkdirSync(out,{recursive:true});
const mime = {'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.jpeg':'image/jpeg','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.txt':'text/plain'};
const rules = fs.readFileSync(path.join(dist,'_headers'),'utf8').trim().split(/\r?\n\s*\r?\n/).map(block=>{
  const [route,...fields]=block.split(/\r?\n/);
  return [route.trim(),Object.fromEntries(fields.filter(Boolean).map(line=>{const i=line.indexOf(':');return [line.slice(0,i).trim(),line.slice(i+1).trim()]}))];
});
function headersFor(route) {
  return Object.assign({},...rules.filter(([p])=>p==='/*'||p===route).map(([,h])=>h));
}
let protectedProbeDelivered=false;
const server=http.createServer((req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const route=url.pathname;
    if(route==='/showroom'&&url.searchParams.has('frame-probe'))res.once('finish',()=>{protectedProbeDelivered=res.statusCode===200});
    if(route==='/frame-test'){
      res.writeHead(200,{'Content-Type':mime['.html']});
      return res.end('<!doctype html><title>Test only</title><main id="harness">Frame test</main>');
    }
    if(route==='/frame-control'){
      res.writeHead(200,{'Content-Type':mime['.html']});
      return res.end('<!doctype html><title>Control</title><main id="frame-control">Allowed</main>');
    }
    let file=path.resolve(dist,'.'+(route==='/'?'/index.html':decodeURIComponent(route)));
    if(!file.startsWith(dist+path.sep))throw Error('path');
    if(!fs.existsSync(file))file+='.html';
    if(!fs.statSync(file).isFile())throw Error('not file');
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream',...headersFor(route)});
    fs.createReadStream(file).pipe(res);
  }catch{res.writeHead(404);res.end()}
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const results={engine,checks:[],modelCount:0};
  const record=(name,detail={})=>{results.checks.push({name,ok:true,...detail});fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify(results,null,2));};
  const deadline=setTimeout(()=>{
    results.error='Tempo máximo de 180 segundos excedido; a validação não foi aprovada.';
    fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify(results,null,2));
    console.error(results.error);process.exit(1);
  },180000);
  let browser,context,offline,folder;
  try{
    browser=await playwright[engine].launch({headless:true});
    results.version=browser.version();
    context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',acceptDownloads:true});
    await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',dialog=>dialog.accept());
    await page.goto(base+'/');
    await page.locator('.hero-actions--studio a').first().waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const layout=await page.evaluate(()=>{const h=document.querySelector('.hero').getBoundingClientRect(),n=document.querySelector('#problema').getBoundingClientRect();const a=[...document.querySelectorAll('.hero-actions--studio a')].map(el=>el.getBoundingClientRect());return {hero:h.bottom,next:n.top,viewport:innerHeight,aligned:Math.abs(a[0].width-a[1].width)<1&&Math.abs(a[0].left-a[2].left)<1&&Math.abs(a[1].right-a[2].right)<1,overflow:document.documentElement.scrollWidth>innerWidth+1}});
    assert.ok(layout.hero>=layout.viewport-1&&layout.next>=layout.viewport-1&&layout.aligned&&!layout.overflow,JSON.stringify(layout));
    await page.screenshot({path:path.join(out,'home-desktop.png'),animations:'disabled'});
    record('home desktop',layout);
    await page.setViewportSize({width:390,height:844});
    await page.goto(base+'/');
    await page.locator('.nav-toggle').press('Enter');
    await page.locator('#mobile-menu').getByRole('link',{name:'Crie seu site',exact:true}).click();
    await page.waitForURL(/\/showroom(?:\.html)?$/);
    await page.locator('#start').waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.screenshot({path:path.join(out,'studio-mobile.png'),animations:'disabled'});
    record('menu mobile e entrada do Studio');
    await page.setViewportSize({width:1440,height:900});
    await page.locator('#start').click();
    assert.equal(await page.locator('#modelGrid article').count(),50);
    results.modelCount=50;
    record('galeria de 50 modelos');
    for(const route of ['/showroom','/showroom.html']){
      const response=await page.goto(base+route+'?demo=linho-interiores');
      assert.equal(response.headers()['content-security-policy'],"frame-ancestors 'none'");
      assert.equal(response.headers()['x-frame-options'],'DENY');
      assert.equal(response.headers()['strict-transport-security'],'max-age=300');
      await page.locator('[data-tool=layers]').click();
      await page.locator('.layerlist button').first().waitFor({timeout:20000});
      assert.equal(await page.locator('#modelFrame').getAttribute('sandbox'),'allow-scripts');
      await page.frameLocator('#modelFrame').locator('h1').first().waitFor({state:'visible'});
    }
    record('cabeçalhos do pacote e iframe legítimo');
    for(const slug of ['aurea-joias','essencia-cosmeticos']){
      await page.goto(base+'/showroom.html?demo='+slug);
      await page.locator('[data-tool=layers]').click();
      await page.locator('.layerlist button').first().waitFor({timeout:20000});
      const imgs=await page.frameLocator('#modelFrame').locator('#atelier-cards .product img').evaluateAll(async nodes=>Promise.all(nodes.map(async img=>{img.loading='eager';await img.decode();return img.currentSrc.startsWith('data:image/webp;base64,')&&img.dataset.fallback!=='1'})));
      assert.equal(imgs.length,6);assert.ok(imgs.every(Boolean),slug);
      record('catálogo '+slug,{photos:imgs.length});
    }
    await page.goto(base+'/showroom.html?demo=linho-interiores');
    const name=page.getByLabel('Nome da marca');
    await name.fill('USBRIN teste '+engine);
    await name.blur();
    await page.locator('#save').click();
    await page.reload();
    assert.equal(await name.inputValue(),'USBRIN teste '+engine);
    await page.locator('#finish').click();
    folder=fs.mkdtempSync(path.join(os.tmpdir(),'usbrin-compat-'));
    const jsonPath=path.join(folder,'project.json');
    let dl=page.waitForEvent('download');
    await page.locator('#downloadProject').click();
    await (await dl).saveAs(jsonPath);
    assert.equal(JSON.parse(fs.readFileSync(jsonPath,'utf8')).project.name,'USBRIN teste '+engine);
    await page.locator('#importProject').setInputFiles(jsonPath);
    await page.locator('#finishDialog').waitFor({state:'hidden'});
    assert.equal(await name.inputValue(),'USBRIN teste '+engine);
    record('salvamento, download e importação JSON');
    await page.locator('#finish').click();
    dl=page.waitForEvent('download',{timeout:60000});
    await page.locator('#downloadHtml').click();
    const htmlPath=path.join(folder,'index.html');
    await (await dl).saveAs(htmlPath);
    // Chromium valida file:// offline diretamente. WebKit/Firefox em Linux apresentaram
    // erro interno / bloqueio de navegação nesse modo. Nos dois engines, entrega somente
    // os bytes do arquivo inicial por interceptação e bloqueia absolutamente toda rede.
    const direct=engine==='chromium';
    const documentURL='http://offline.invalid/index.html';
    offline=await browser.newContext({offline:direct});
    const requests=[];
    if(!direct){
      await offline.route('**/*',route=>{
        const req=route.request();
        if(req.url()===documentURL&&req.isNavigationRequest())return route.fulfill({path:htmlPath,contentType:'text/html; charset=utf-8'});
        return route.abort();
      });
    }
    const exported=await offline.newPage();
    exported.on('request',r=>{if(/^https?:/i.test(r.url())&&(direct||r.url()!==documentURL||!r.isNavigationRequest()))requests.push(r.url())});
    await exported.goto(direct?pathToFileURL(htmlPath).href:documentURL,{timeout:20000});
    await exported.locator('h1').first().waitFor({state:'visible',timeout:10000});
    const media=await exported.locator('img').evaluateAll(async imgs=>Promise.all(imgs.filter(i=>i.getAttribute('src')?.startsWith('data:')).map(async img=>{img.loading='eager';await img.decode();return img.naturalWidth>0})));
    assert.ok(media.length>0&&media.every(Boolean),'Imagens incorporadas devem decodificar');
    assert.deepEqual(requests,[]);
    record('exportação HTML sem rede',{mode:direct?'file:// offline':'documento inicial interceptado; toda rede bloqueada',directFile:direct,embeddedImages:media.length});
    assert.deepEqual(errors,[]);
    // Never enter a denied frame via Playwright: Firefox can stall in that frame.
    // Test from a fresh, already-loaded parent and keep all observations bounded.
    const probeContext=await browser.newContext();
    const probe=await probeContext.newPage();
    const probeFailures=[];
    probe.on('requestfailed',r=>{if(r.url().includes('frame-probe=1'))probeFailures.push(r.failure()?.errorText||'request failed')});
    await probe.goto(base+'/frame-test',{waitUntil:'domcontentloaded',timeout:10000});
    await probe.evaluate(()=>{
      window.probeLoaded=false;
      const frame=document.createElement('iframe');
      frame.id='probe';
      frame.addEventListener('load',()=>{window.probeLoaded=true});
      frame.src='/frame-control';
      document.body.append(frame);
    });
    await probe.waitForFunction(()=>document.querySelector('#probe').contentDocument?.querySelector('#frame-control')!==null&&Boolean(document.querySelector('#probe').contentDocument?.querySelector('#frame-control')),{},{timeout:10000});
    await probe.evaluate(()=>{
      window.probeLoaded=false;
      document.querySelector('#probe').src='/showroom?frame-probe=1';
    });
    let state;
    for(let i=0;i<40;i++){
      await new Promise(resolve=>setTimeout(resolve,200));
      state=await probe.evaluate(()=>{
        const frame=document.querySelector('#probe');
        const doc=frame.contentDocument;
        let href=null;
        try{href=frame.contentWindow.location.href}catch{}
        return {loaded:window.probeLoaded,accessible:!!doc,editor:!!doc?.querySelector('#welcome'),control:!!doc?.querySelector('#frame-control'),href};
      });
      assert.equal(state.editor,false,'Documento superior do editor não pode ser incorporado');
      if(protectedProbeDelivered&&!state.control&&(state.loaded||!state.accessible||probeFailures.length>0))break;
    }
    assert.ok(protectedProbeDelivered,'Resposta protegida não foi entregue');
    assert.ok(!state.control&&!state.editor&&(state.loaded||!state.accessible||probeFailures.length>0),'Bloqueio não comprovado: '+JSON.stringify(state));
    record('bloqueio de enquadramento do editor',{positiveControl:true,protectedResponseDelivered:true,observation:state,requestFailures:probeFailures});
    await probeContext.close();
    console.log(JSON.stringify(results));
  }catch(error){
    results.error=String(error.stack||error);
    throw error;
  }finally{
    fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify(results,null,2));
    await offline?.close();await context?.close();await browser?.close();
    if(folder)fs.rmSync(folder,{recursive:true,force:true});
    server.close();
    clearTimeout(deadline);
  }
})().catch(e=>{console.error(e);process.exitCode=1});
