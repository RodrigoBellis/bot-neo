/**
 * Parser para contas NEO ENERGIA ELEKTRO São Paulo.
 *
 * O PDF usa layout colunar: pdfjs extrai cada coluna verticalmente,
 * então os nomes dos itens aparecem todos juntos, depois os kWh,
 * depois as tarifas, depois os valores — cada grupo com N linhas (N = nº de itens).
 *
 * Mapeamento verificado contra o PDF real 202610133390468.pdf.
 */

import { parseBrNumber } from './formatters.js';

// ─── HELPERS ───────────────────────────────────────────────────────────────

/** Linhas não-vazias e sem espaços extras */
const ls = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean);

const parsePct = (s) => parseBrNumber(String(s).replace('%', '').trim());

// ─── 1. CABEÇALHO ──────────────────────────────────────────────────────────
//
// Estrutura esperada após o endereço da distribuidora:
//   <instalacao>         → 7-10 dígitos
//   <codigoCliente>      → 7-10 dígitos
//   <NOME DO CLIENTE>
//   CNPJ - ****...       → interno
//   <Logradouro>
//   <Bairro>
//   <Cidade> - <UF> - CEP <xxxxx-xxx>
//   <Classificacao>   <TipoFornecimento>      (3+ espaços como separador)
//   <Referencia>   R$<valor>   <Vencimento>
//   <LeitAnt>   <LeitAtu>   <Dias>   <ProxLeit>

const parseHeader = (lines) => {
  // Localiza instalação: linha com 7-10 dígitos seguida de outra linha 7-10 dígitos
  let instalacaoIdx = -1;
  for (let i = 0; i < lines.length - 2; i++) {
    if (/^\d{7,10}$/.test(lines[i]) && /^\d{7,10}$/.test(lines[i + 1])) {
      instalacaoIdx = i;
      break;
    }
  }
  if (instalacaoIdx < 0) return {};

  const instalacao    = lines[instalacaoIdx];
  const codigoCliente = lines[instalacaoIdx + 1];
  const cliente       = lines[instalacaoIdx + 2] || null;
  const _cnpj         = lines[instalacaoIdx + 3] || null; // interno — nunca exposto

  // Endereço: linhas após o CNPJ interno até a linha de classificação
  const classLineIdx = lines.findIndex((l) =>
    /CONVENCIONAL|BIFASICO|TRIFASICO|MONOFASICO/i.test(l),
  );
  const addrLines = classLineIdx > instalacaoIdx + 4
    ? lines.slice(instalacaoIdx + 4, classLineIdx)
    : lines.slice(instalacaoIdx + 4, instalacaoIdx + 8);

  const logradouro = addrLines[0] || null;
  const bairro     = addrLines[1] || null;

  // "LIMEIRA - SP - CEP 13480-182"
  const cityLine = addrLines[2] || addrLines[1] || '';
  const cityM = cityLine.match(/^(.+?)\s*[-–]\s*([A-Z]{2})\s*[-–]\s*CEP\s*([\d-]+)/i);
  const cidade = cityM ? cityM[1].trim() : null;
  const estado = cityM ? cityM[2].trim() : null;
  const cep    = cityM ? cityM[3].trim() : null;

  // Classificação + Tipo de fornecimento (separados por 2+ espaços na mesma linha)
  const classLine = classLineIdx >= 0 ? lines[classLineIdx] : '';
  const classParts = classLine.split(/\s{2,}/);
  const tipoIdx = classParts.findIndex((p) =>
    /CONVENCIONAL|BIFASICO|TRIFASICO|MONOFASICO/i.test(p),
  );
  const tipoFornecimento = tipoIdx >= 0 ? classParts[tipoIdx].trim() : null;
  const classificacao =
    tipoIdx > 0
      ? classParts.slice(0, tipoIdx).join(' ').trim() || null
      : classParts[0]?.trim() || null;

  // "Abril/2026   R$1.001,19   16/05/2026"
  const refLine = lines.find((l) =>
    /[A-Za-záàãâéêíóôõúçÁ]+\/\d{4}\s+R\$[\d.,]+\s+\d{2}\/\d{2}\/\d{4}/.test(l),
  ) || '';
  const refM = refLine.match(
    /([A-Za-záàãâéêíóôõúçÁ]+\/\d{4})\s+R\$([\d.,]+)\s+(\d{2}\/\d{2}\/\d{4})/,
  );
  const referencia = refM ? refM[1] : null;
  const valorTotal = refM ? parseBrNumber(refM[2]) : null;
  const vencimento = refM ? refM[3] : null;

  // "06/03/2026   06/04/2026   32   06/05/2026"
  const leitLine = lines.find((l) =>
    /\d{2}\/\d{2}\/\d{4}\s+\d{2}\/\d{2}\/\d{4}\s+\d+\s+\d{2}\/\d{2}\/\d{4}/.test(l),
  ) || '';
  const leitM = leitLine.match(
    /(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})\s+(\d+)\s+(\d{2}\/\d{2}\/\d{4})/,
  );
  const leituraAnterior = leitM ? leitM[1] : null;
  const leituraAtual    = leitM ? leitM[2] : null;
  const numeroDias      = leitM ? parseInt(leitM[3], 10) : null;
  const proximaLeitura  = leitM ? leitM[4] : null;

  return {
    instalacao, codigoCliente, cliente, _cnpj,
    logradouro, bairro, cidade, estado, cep,
    classificacao, tipoFornecimento,
    referencia, valorTotal, vencimento,
    leituraAnterior, leituraAtual, numeroDias, proximaLeitura,
  };
};

// ─── 2. ITENS DE CONSUMO ────────────────────────────────────────────────────
//
// O PDF tem layout colunar. pdfjs extrai as colunas verticalmente:
//   [bloco de nomes]  →  [N × "kWh"]  →  [N kWh]  →  [N tarifas]
//   →  [N valores R$]  →  [N tributos]  →  [N base líquida]
//   →  [N alíq ICMS %]  →  [N ICMS R$]  →  [N tarifa c/trib]
//
// Portanto: grupos[0]=kWh, grupos[1]=tarifas, grupos[2]=valores brutos

const isItemName = (line) => {
  const u = line.toUpperCase();
  return u === 'CONSUMO TE' || u === 'CONSUMO TUSD' || u.startsWith('ENERGIA INJ');
};

const parseConsumo = (lines) => {
  const startIdx = lines.findIndex((l) => l.toUpperCase() === 'CONSUMO TE');
  if (startIdx < 0) return {};

  // Coleta nomes dos itens
  const nomes = [];
  let i = startIdx;
  while (i < lines.length && isItemName(lines[i])) {
    nomes.push(lines[i]);
    i++;
  }

  const N = nomes.length;
  if (N === 0) return {};

  // Pula labels "kWh"
  while (i < lines.length && lines[i] === 'kWh') i++;

  // Coleta todas as linhas numéricas até a seção de impostos (ICMS/COFINS/PIS)
  const numLines = [];
  while (i < lines.length) {
    const l = lines[i];
    if (l === 'ICMS' || l === 'COFINS' || l === 'PIS') break;
    if (/^-?[\d.,]+%?$/.test(l)) numLines.push(l);
    i++;
  }

  // Grupos de N: [0]=kWh, [1]=tarifa1, [2]=valor, [3]=trib, [4]=base, [5]=icms%, [6]=icmsVal, [7]=tarifa2
  const group = (g) => numLines.slice(g * N, (g + 1) * N);
  const kwhGrp   = group(0);
  const tarifaGrp = group(1);
  const valorGrp  = group(2);

  const items = nomes.map((nome, idx) => ({
    nome,
    kwh:    parseBrNumber(kwhGrp[idx]    || '0'),
    tarifa: parseBrNumber(tarifaGrp[idx] || '0'),
    valor:  parseBrNumber(valorGrp[idx]  || '0'),
  }));

  const consumoTE   = items.find((it) => it.nome.toUpperCase() === 'CONSUMO TE')   || null;
  const consumoTUSD = items.find((it) => it.nome.toUpperCase() === 'CONSUMO TUSD') || null;

  const injetadaItems = items.filter((it) => it.nome.toUpperCase().startsWith('ENERGIA INJ'));

  // TE: itens que contêm "TE" mas NÃO "TUS"
  const injetadaTE   = injetadaItems.filter(
    (it) => / TE[ \/]/.test(it.nome) || it.nome.toUpperCase().endsWith(' TE'),
  );
  // TUS: itens que contêm "TUS" (abreviação de TUSD no layout NEO)
  const injetadaTUS  = injetadaItems.filter((it) => /TUS/.test(it.nome.toUpperCase()));

  const sumKwh = (arr) => arr.reduce((s, x) => s + x.kwh, 0);
  const sumVal = (arr) => parseFloat(arr.reduce((s, x) => s + x.valor, 0).toFixed(2));
  // Tarifa do período mais recente (último item) — NEO ENERGIA aplica a mesma tarifa
  // independente do mês sendo compensado, então o valor é representativo do ciclo.
  const lastTarifa = (arr) => arr.length ? arr[arr.length - 1].tarifa : null;

  return {
    consumoTE:    consumoTE   ? { kwh: consumoTE.kwh,   tarifa: consumoTE.tarifa,   valor: consumoTE.valor }   : null,
    consumoTUSD:  consumoTUSD ? { kwh: consumoTUSD.kwh, tarifa: consumoTUSD.tarifa, valor: consumoTUSD.valor } : null,
    energiaInjetadaTE:   injetadaTE.length  ? { kwh: sumKwh(injetadaTE),  tarifa: lastTarifa(injetadaTE),  valor: sumVal(injetadaTE)  } : null,
    energiaInjetadaTUSD: injetadaTUS.length ? { kwh: sumKwh(injetadaTUS), tarifa: lastTarifa(injetadaTUS), valor: sumVal(injetadaTUS) } : null,
    detalhesInjetada: injetadaItems.length
      ? injetadaItems.map((it) => ({ descricao: it.nome, kwh: it.kwh, tarifa: it.tarifa, valor: it.valor }))
      : null,
  };
};

// ─── 3. IMPOSTOS ───────────────────────────────────────────────────────────
//
// Estrutura colunar:
//   ICMS          ← nome
//   COFINS
//   PIS
//   2561,24       ← base ICMS
//   540,19        ← base COFINS
//   540,19        ← base PIS
//   18%           ← alíq ICMS
//   3,98%
//   0,87%
//   461,02        ← valor ICMS
//   21,50
//   4,69

const parseTaxes = (lines) => {
  const TAX = ['ICMS', 'COFINS', 'PIS'];
  const firstIdx = lines.findIndex((l) => TAX.includes(l));
  if (firstIdx < 0) return {};

  const taxNames = [];
  let i = firstIdx;
  while (i < lines.length && TAX.includes(lines[i])) {
    taxNames.push(lines[i]);
    i++;
  }

  const N = taxNames.length;
  const numLines = [];
  while (i < lines.length && numLines.length < N * 3) {
    const l = lines[i];
    if (/^[\d.,]+%?$/.test(l)) numLines.push(l);
    else if (numLines.length > 0) break;
    i++;
  }

  const bases     = numLines.slice(0, N);
  const aliquotas = numLines.slice(N, 2 * N);
  const valores   = numLines.slice(2 * N, 3 * N);

  const result = {};
  taxNames.forEach((name, idx) => {
    result[name.toLowerCase()] = {
      base:     parseBrNumber(bases[idx]     || '0'),
      aliquota: parsePct(aliquotas[idx]       || '0%'),
      valor:    parseBrNumber(valores[idx]   || '0'),
    };
  });
  return result;
};

// ─── 4. MEDIDOR ────────────────────────────────────────────────────────────
// "3T5991935   CONSUMO kWh   TP   67419   71601   1   4182"

const parseMedidor = (lines) => {
  const line = lines.find((l) => /CONSUMO\s+kWh/i.test(l) && /TP/.test(l));
  if (!line) return {};
  const parts = line.split(/\s+/);
  const tpIdx = parts.indexOf('TP');
  if (tpIdx < 0) return {};
  return {
    medidor:                parts[0] || null,
    leituraAnteriorMedidor: parseBrNumber(parts[tpIdx + 1] || '0') || null,
    leituraAtualMedidor:    parseBrNumber(parts[tpIdx + 2] || '0') || null,
  };
};

// ─── 5. HISTÓRICO ──────────────────────────────────────────────────────────
//
// Estrutura colunar (pdfjs extrai verticalmente):
//   APR26   ← meses (todos juntos)
//   MAR26
//   ...
//   4182    ← kWh de cada mês (todos juntos)
//   4171
//   ...
//   31      ← dias de cada mês (todos juntos)
//   30
//   ...
//   Fat  Dias   ← cabeçalho (ignorado)

const MON_RX = /^(JAN|FEB|FEV|MAR|APR|ABR|MAY|MAI|JUN|JUL|AUG|AGO|SEP|SET|OCT|OUT|NOV|DEC|DEZ)\d{2}$/i;

const parseHistorico = (lines) => {
  const firstMonIdx = lines.findIndex((l) => MON_RX.test(l));
  if (firstMonIdx < 0) return null;

  const months = [];
  let i = firstMonIdx;
  while (i < lines.length && MON_RX.test(lines[i])) {
    months.push(lines[i].toUpperCase());
    i++;
  }

  const N = months.length;

  // kWh: inteiros de 3-5 dígitos (ex: 4182, 738)
  const kwhVals = [];
  while (i < lines.length && kwhVals.length < N) {
    const l = lines[i];
    if (/^\d{3,6}$/.test(l)) kwhVals.push(parseInt(l, 10));
    else if (kwhVals.length > 0) break;
    i++;
  }

  // Dias: inteiros de exatamente 2 dígitos (28-32)
  const daysVals = [];
  while (i < lines.length && daysVals.length < N) {
    const l = lines[i];
    if (/^\d{2}$/.test(l)) daysVals.push(parseInt(l, 10));
    else if (daysVals.length > 0) break;
    i++;
  }

  return months.map((mes, idx) => ({
    mes,
    kWh:  kwhVals[idx]  ?? null,
    dias: daysVals[idx] ?? null,
  }));
};

// ─── 6. SALDO GD ───────────────────────────────────────────────────────────
// "Saldo Mes no (TP) Todos os Periodos 833, Saldo Acumulado no (TP) ... 833"

const parseSaldo = (text) => {
  const mesM  = text.match(/Saldo\s+Mes\s+no[^0-9]*(\d+)/i);
  const acumM = text.match(/Saldo\s+Acumulado\s+no[^0-9]*(\d+)/i);
  const expM  = text.match(/Saldo\s+a\s+Expirar[^0-9]*(\d+)/i);
  return {
    saldoMes:              mesM  ? parseInt(mesM[1],  10) : null,
    saldoAcumulado:        acumM ? parseInt(acumM[1], 10) : null,
    saldoAExpirarProxMes:  expM  ? parseInt(expM[1],  10) : null,
  };
};

// ─── 7. BANDEIRA (informativo) ─────────────────────────────────────────────
// "BandeiraTarifaria Verde:07/03-06/04"

const parseBandeira = (text) => {
  const m = text.match(/BandeiraTarifaria\s+(Verde|Amarela|Vermelha\s*P(?:atamar\s*)?\d?|Vermelha|Escassez\s*H[íi]drica)/i);
  return m ? m[1].trim() : null;
};

// ─── PARSER PRINCIPAL ──────────────────────────────────────────────────────

export const parseNeoText = (text) => {
  const lines    = ls(text);
  const header   = parseHeader(lines);
  const consumo  = parseConsumo(lines);
  const taxes    = parseTaxes(lines);
  const medidor  = parseMedidor(lines);
  const historico = parseHistorico(lines);
  const saldo    = parseSaldo(text);
  const bandeira = parseBandeira(text);

  return {
    // Identificação do cliente
    cliente:           header.cliente           ?? null,
    endereco:          header.logradouro        ?? null,
    bairro:            header.bairro            ?? null,
    cidade:            header.cidade            ?? null,
    estado:            header.estado            ?? null,
    cep:               header.cep               ?? null,

    // Dados da conta
    instalacao:        header.instalacao        ?? null,
    codigoCliente:     header.codigoCliente     ?? null,
    referencia:        header.referencia        ?? null,
    valorTotal:        header.valorTotal        ?? null,
    vencimento:        header.vencimento        ?? null,
    tipoFornecimento:  header.tipoFornecimento  ?? null,
    classificacao:     header.classificacao     ?? null,

    // Leituras (datas de ciclo)
    leituraAnterior:   header.leituraAnterior   ?? null,
    leituraAtual:      header.leituraAtual      ?? null,
    numeroDias:        header.numeroDias        ?? null,
    proximaLeitura:    header.proximaLeitura    ?? null,

    // Medidor
    medidor:                   medidor.medidor                  ?? null,
    leituraAnteriorMedidor:    medidor.leituraAnteriorMedidor   ?? null,
    leituraAtualMedidor:       medidor.leituraAtualMedidor      ?? null,

    // Consumo
    consumoTE:             consumo.consumoTE             ?? null,
    consumoTUSD:           consumo.consumoTUSD           ?? null,
    energiaInjetadaTE:     consumo.energiaInjetadaTE     ?? null,
    energiaInjetadaTUSD:   consumo.energiaInjetadaTUSD   ?? null,
    detalhesInjetada:      consumo.detalhesInjetada      ?? null,

    // Impostos
    icms:   taxes.icms   ?? null,
    cofins: taxes.cofins ?? null,
    pis:    taxes.pis    ?? null,

    // Histórico de consumo
    historicoConsumo: historico ?? null,

    // Saldo GD (compensação)
    saldoMes:             saldo.saldoMes             ?? null,
    saldoAcumulado:       saldo.saldoAcumulado       ?? null,
    saldoAExpirarProxMes: saldo.saldoAExpirarProxMes ?? null,

    // Bandeira tarifária (apenas informativo — não entra em cálculo)
    bandeiraTarifaria: bandeira ?? null,

    // Campo interno — nunca exibido na UI
    _cnpj: header._cnpj ?? null,
  };
};
