export const fmt = (v, dec = 2) => {
  if (v === null || v === undefined || isNaN(v)) return '—';
  return Number(v).toLocaleString('pt-BR', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
};

export const parseBrNumber = (v) => {
  if (!v) return 0;
  const s = String(v).trim().replace(/\./g, '').replace(',', '.').replace(/-$/, '');
  const n = Number(s);
  if (Number.isNaN(n)) return 0;
  return /-$/.test(String(v).trim()) ? -Math.abs(n) : n;
};

export const nums = (line) =>
  (line.match(/-?\d[\d\.,]*-?/g) || []).map(parseBrNumber);

export const lastNum = (line) => {
  const n = nums(line);
  return n.length ? n[n.length - 1] : 0;
};

export const firstNum = (line) => {
  const n = nums(line);
  return n.length ? n[0] : 0;
};

export const numbersAfterKwh = (line) => {
  if (!line) return [];
  const idx = line.toLowerCase().lastIndexOf('kwh');
  if (idx < 0) return nums(line);
  return nums(line.slice(idx + 3));
};

export const MES_MAP = {
  JAN: '01', FEV: '02', FEB: '02', MAR: '03', ABR: '04',
  MAI: '05', JUN: '06', JUL: '07', AGO: '08', SET: '09',
  OUT: '10', NOV: '11', DEZ: '12',
};

export const normMes = (s) =>
  s
    ? s.replace(
        /\b(JAN|FEV|FEB|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)\b/gi,
        (m) => MES_MAP[m.toUpperCase()] || m,
      )
    : '';

export const isoDate = (ddmmyyyy) => {
  if (!ddmmyyyy) return null;
  const [d, m, y] = ddmmyyyy.split('/');
  if (!d || !m || !y) return null;
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
};
