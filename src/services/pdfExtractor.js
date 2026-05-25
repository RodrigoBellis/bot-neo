import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const extractPdfText = async (file) => {
  const buffer = await file.arrayBuffer();
  const pdf    = await getDocument({ data: buffer }).promise;
  const pages  = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page    = await pdf.getPage(i);
    const content = await page.getTextContent();
    const lines   = [];
    let current   = '';

    for (const it of content.items) {
      current += `${it.str} `;
      if (it.hasEOL) {
        lines.push(current.trim());
        current = '';
      }
    }

    if (current.trim()) lines.push(current.trim());
    pages.push(lines.join('\n'));
  }

  return pages.join('\n');
};
