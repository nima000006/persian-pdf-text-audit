import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const url=pathToFileURL(resolve('dist/index.html')).href;
let n=0;
try {
 for(const width of [1440,390,320]){
  const page=await b.newPage({viewport:{width,height:900},offline:true});
  const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(/^https?:/.test(req.url()))external.push(req.url())});
  await page.goto(url); await page.getByRole('heading',{name:'Persian PDF Text Audit'}).waitFor();
  for(const name of ['Persian text','Mixed direction','Half-space']){
   await page.getByRole('button',{name:new RegExp(name)}).click();await page.getByText(/1 page\(s\).*text item\(s\)/).waitFor({timeout:20000});
   const actual=await page.getByLabel('PDF.js extraction').inputValue(), expected=await page.getByLabel('Expected logical reference').inputValue();
   assert.ok(actual.length>0,`${name} has no extracted text`);
   const verdict=await page.locator('.verdict').innerText();
   assert.equal(verdict==='EXACT MATCH',actual===expected);
   console.log(JSON.stringify({width,name,expected,actual,verdict}));
   n++;
  }
  await page.getByRole('button',{name:/Text-layer control/}).click();await page.getByText(/1 page\(s\).*text item\(s\)/).waitFor({timeout:20000});assert.equal(await page.getByLabel('PDF.js extraction').inputValue(),'نان');assert.equal(await page.locator('.verdict').innerText(),'EXACT MATCH');n++;
  await page.getByRole('button',{name:/Negative control/}).click();await page.getByText(/1 page\(s\).*text item\(s\)/).waitFor({timeout:20000});assert.notEqual(await page.locator('.verdict').innerText(),'EXACT MATCH');
  assert.ok(await page.locator('tbody tr').count()>0);n++;
  await page.getByLabel('Expected logical reference').fill(await page.getByLabel('PDF.js extraction').inputValue());assert.equal(await page.locator('.verdict').innerText(),'EXACT MATCH');n++;
  await page.getByLabel('Choose PDF file').setInputFiles('fixtures/simple.pdf');await page.getByText(/1 page\(s\).*text item\(s\)/).waitFor();assert.equal(await page.getByLabel('Expected logical reference').inputValue(),'');assert.ok(await page.getByLabel('PDF.js extraction').inputValue());n++;
  await page.getByLabel('Choose PDF file').setInputFiles('fixtures/textless.pdf');await page.getByText(/No text was extracted/).waitFor();assert.equal(await page.getByLabel('PDF.js extraction').inputValue(),'');n++;
  await page.getByLabel('Choose PDF file').setInputFiles({name:'invalid.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a PDF')});await page.getByRole('alert').getByText(/Extraction failed/).waitFor({timeout:20000}).catch(()=>page.getByRole('alert').waitFor({timeout:20000}));assert.equal(await page.getByLabel('PDF.js extraction').inputValue(),'');n++;
  await page.getByRole('button',{name:'Toggle color theme'}).click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  const outer=await page.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(outer.scroll<=outer.w,`overflow ${width}: ${JSON.stringify(outer)}`);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);n++;
  await page.close();
 }
 console.log(`${n} browser scenarios passed across 1440/390/320 px; Chromium ${b.version()}`);
}finally{await b.close()}
