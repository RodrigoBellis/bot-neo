import * as XLSX from 'xlsx';

export const exportExcel = (results) => {
  const wb = XLSX.utils.book_new();

  results.forEach(({ data, fileName }) => {
    const rows = [
      ['CAMPO', 'VALOR', 'UNIDADE'],
      ['── IDENTIFICAÇÃO ──', '', ''],
      ['Cliente',              data.cliente,             ''],
      ['Endereço',             data.endereco,            ''],
      ['Bairro',               data.bairro,              ''],
      ['Cidade',               data.cidade,              ''],
      ['Estado',               data.estado,              ''],
      ['CEP',                  data.cep,                 ''],
      ['Instalação',           data.instalacao,          ''],
      ['Código Cliente',       data.codigoCliente,       ''],
      ['Referência',           data.referencia,          ''],
      ['Vencimento',           data.vencimento,          ''],
      ['Valor Total',          data.valorTotal,          'R$'],
      ['Tipo Fornecimento',    data.tipoFornecimento,    ''],
      ['Classificação',        data.classificacao,       ''],
      ['', '', ''],
      ['── LEITURAS ──', '', ''],
      ['Leitura Anterior',     data.leituraAnterior,     ''],
      ['Leitura Atual',        data.leituraAtual,        ''],
      ['Nº Dias',              data.numeroDias,          'dias'],
      ['Próxima Leitura',      data.proximaLeitura,      ''],
      ['Medidor',              data.medidor,             ''],
      ['Leit. Ant. (medidor)', data.leituraAnteriorMedidor, ''],
      ['Leit. Atu. (medidor)', data.leituraAtualMedidor,    ''],
      ['', '', ''],
      ['── CONSUMO TE ──', '', ''],
      ['kWh TE',               data.consumoTE?.kwh,      'kWh'],
      ['Tarifa TE',            data.consumoTE?.tarifa,   'R$/kWh'],
      ['Valor TE',             data.consumoTE?.valor,    'R$'],
      ['', '', ''],
      ['── CONSUMO TUSD ──', '', ''],
      ['kWh TUSD',             data.consumoTUSD?.kwh,    'kWh'],
      ['Tarifa TUSD',          data.consumoTUSD?.tarifa, 'R$/kWh'],
      ['Valor TUSD',           data.consumoTUSD?.valor,  'R$'],
      ['', '', ''],
      ['── ENERGIA INJETADA TE ──', '', ''],
      ['kWh injetado TE',      data.energiaInjetadaTE?.kwh,   'kWh'],
      ['Valor crédito TE',     data.energiaInjetadaTE?.valor, 'R$'],
      ['', '', ''],
      ['── ENERGIA INJETADA TUSD ──', '', ''],
      ['kWh injetado TUSD',    data.energiaInjetadaTUSD?.kwh,   'kWh'],
      ['Valor crédito TUSD',   data.energiaInjetadaTUSD?.valor, 'R$'],
      ['', '', ''],
    ];

    // Detalhamento da injetada
    if (data.detalhesInjetada?.length) {
      rows.push(['── DETALHES INJETADA ──', '', '']);
      rows.push(['Descrição', 'kWh', 'Valor R$']);
      data.detalhesInjetada.forEach((it) =>
        rows.push([it.descricao, it.kwh, it.valor]),
      );
      rows.push(['', '', '']);
    }

    // Impostos
    rows.push(
      ['── TRIBUTOS ──', '', ''],
      ['ICMS — Base',          data.icms?.base,      'R$'],
      ['ICMS — Alíquota',      data.icms?.aliquota,  '%'],
      ['ICMS — Valor',         data.icms?.valor,     'R$'],
      ['COFINS — Base',        data.cofins?.base,    'R$'],
      ['COFINS — Alíquota',    data.cofins?.aliquota,'%'],
      ['COFINS — Valor',       data.cofins?.valor,   'R$'],
      ['PIS — Base',           data.pis?.base,       'R$'],
      ['PIS — Alíquota',       data.pis?.aliquota,   '%'],
      ['PIS — Valor',          data.pis?.valor,      'R$'],
      ['', '', ''],
      ['── SALDO GD ──', '', ''],
      ['Saldo do Mês',         data.saldoMes,        'kWh'],
      ['Saldo Acumulado',      data.saldoAcumulado,  'kWh'],
      ['A Expirar Próx. Mês',  data.saldoAExpirarProxMes, 'kWh'],
      ['Bandeira Tarifária',   data.bandeiraTarifaria, '(informativo)'],
      ['', '', ''],
    );

    // Histórico
    if (data.historicoConsumo?.length) {
      rows.push(['── HISTÓRICO DE CONSUMO ──', '', '']);
      rows.push(['Mês', 'kWh', 'Dias']);
      data.historicoConsumo.forEach((h) => rows.push([h.mes, h.kWh, h.dias]));
    }

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 30 }, { wch: 22 }, { wch: 14 }];
    const sheetName = (data.instalacao || data.cliente || fileName || 'NEO').slice(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  });

  XLSX.writeFile(wb, `extrato_neo_${new Date().toISOString().slice(0, 10)}.xlsx`);
};
