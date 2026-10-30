import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.mjs',import.meta.url).href;
export async function open(data){return pdfjs.getDocument({data,isEvalSupported:false,useSystemFonts:true,cMapUrl:new URL('./pdf-cmaps/',import.meta.url).href,cMapPacked:true,standardFontDataUrl:new URL('./pdf-fonts/',import.meta.url).href}).promise;}
