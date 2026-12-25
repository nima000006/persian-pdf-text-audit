// Run with installed Playwright and a Chromium executable capable of printing PDFs.
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
const samples=[{file:'simple.pdf',reference:'سلام ایران'},{file:'mixed.pdf',reference:'شماره A-۱۲۳ ثبت شد'},{file:'zwnj.pdf',reference:'می‌روم به تهران'}];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox']});
await mkdir('fixtures',{recursive:true});
try {
 for(const sample of samples){
  const page=await browser.newPage();
  await page.setContent('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><style>body{font-family:"Noto Sans Arabic",sans-serif; font-size:30px; margin:60px}</style><body></body></html>');
  await page.evaluate(text=>{document.body.textContent=text},sample.reference);
  await page.evaluate(()=>document.fonts.ready);
  await page.pdf({path:'fixtures/'+sample.file,format:'A6',printBackground:false});
  await page.close();
 }
 const blank=await browser.newPage(); await blank.setContent("<!doctype html><svg width=200 height=100><rect x=10 y=10 width=100 height=60 fill=black/></svg>"); await blank.pdf({path:"fixtures/textless.pdf",format:"A6"}); await blank.close();
 await writeFile('fixtures/reference.json',JSON.stringify(samples,null,2)+'\n');
} finally { await browser.close(); }
