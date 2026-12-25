import { getDocument, GlobalWorkerOptions, version } from 'pdfjs-dist';
import workerSource from 'pdfjs-dist/build/pdf.worker.min.mjs?raw';
import { joinPages, joinParts, limitPdf, MAX_CODEPOINTS, MAX_PAGES } from './audit';
const workerUrl = URL.createObjectURL(new Blob([workerSource], {type:'text/javascript'}));
GlobalWorkerOptions.workerSrc = workerUrl;
export const pdfVersion = version;
export type PdfResult = { text:string; pages:number; itemCount:number; pageTexts:string[] };
export async function extractPdf(bytes:Uint8Array): Promise<PdfResult> {
  limitPdf(bytes.byteLength);
  // No rendering, scripting, upload, external fonts or OCR. PDF.js owns the transferred buffer.
  const loading = getDocument({data: bytes.slice(), enableXfa:false, useSystemFonts:false, stopAtErrors:true, disableFontFace:true});
  try {
    const pdf = await loading.promise;
    if (pdf.numPages>MAX_PAGES) throw new Error(`PDF exceeds ${MAX_PAGES} pages.`);
    const pageTexts:string[]=[]; let itemCount=0, codepoints=0;
    for(let i=1;i<=pdf.numPages;i++) {
      const page=await pdf.getPage(i);
      try {
        const content=await page.getTextContent({disableNormalization:true});
        const items=content.items.filter(item=> 'str' in item);
        itemCount += items.length;
        const text=joinParts(items);
        codepoints+=Array.from(text).length+(i>1?2:0);
        if(codepoints>MAX_CODEPOINTS)throw new Error('Extracted text exceeds the 100,000 code-point limit.');
        pageTexts.push(text);
      } finally { page.cleanup(); }
    }
    return {text:joinPages(pageTexts),pages:pdf.numPages,itemCount,pageTexts};
  } finally { await loading.destroy(); }
}
