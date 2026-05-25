<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,100:0a2a0a&height=180&section=header&text=NEO+Reader&fontSize=48&fontColor=4ade80&animation=fadeIn&fontAlignY=40&desc=Extrator+de+Contas+NEO+Energia+Elektro+SP&descColor=8b949e&descSize=17&descAlignY=62" />

<br/>

<p>
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black"/>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
  <img alt="pdfjs" src="https://img.shields.io/badge/PDF.js-5-FF0000?style=for-the-badge&logo=adobe&logoColor=white"/>
  <img alt="xlsx" src="https://img.shields.io/badge/Excel-xlsx-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white"/>
</p>
<p>
  <img alt="License" src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge"/>
  <img src="https://img.shields.io/github/last-commit/RodrigoBellis/bot-neo?style=flat-square&color=4ade80&label=ultimo%20commit"/>
  <img src="https://img.shields.io/github/repo-size/RodrigoBellis/bot-neo?style=flat-square&color=8b949e"/>
</p>

</div>

---

## Sobre o Projeto

O **NEO Reader** extrai automaticamente todos os dados de faturas de energia da **NEO ENERGIA Elektro SP** a partir de PDFs, apresenta em formato organizado e permite exportar para Excel.

> Processamento 100% local no navegador — nenhum PDF e enviado a servidores externos.

**Problema que resolve:** contas NEO ENERGIA tem layout colunar complexo (consumo TE/TUSD, energia injetada solar, ICMS, PIS/COFINS, saldo GD). Copiar esses dados manualmente para planilhas leva minutos por fatura. O NEO Reader faz isso em menos de 1 segundo.

---

## Funcionalidades

| Funcionalidade | Descricao |
|---------------|-----------|
| Upload multiplo | Drag & drop ou selecao de varios PDFs ao mesmo tempo |
| Extracao automatica | Parsing completo da fatura em < 1s por arquivo |
| Energia injetada | Suporte a sistemas fotovoltaicos (TUSD/TE por mes) |
| Impostos detalhados | ICMS, PIS e COFINS (base, aliquota e valor) |
| Bandeira tarifaria | Deteccao de bandeira (Verde, Amarela, Vermelha) |
| Saldo GD | Saldo mensal, acumulado e a expirar |
| Export Excel | Gera `.xlsx` com uma aba por instalacao |
| Copy JSON | Copia o JSON extraido direto para a area de transferencia |
| Historico consumo | Grafico de barras com 12 meses de consumo |
| Privacidade | CPF/CNPJ lido internamente, nunca exibido na tela |

---

## Parser (neoParser.js)

O parser foi projetado para o layout colunar da NEO ENERGIA, onde o pdfjs extrai cada coluna verticalmente. Sete modulos independentes:

| Modulo | Campos extraidos |
|--------|-----------------|
| `parseHeader` | Cliente, endereco (logradouro, bairro, cidade, UF, CEP), instalacao, codigo cliente, referencia, valor total, vencimento, classificacao, tipo fornecimento, leituras |
| `parseConsumo` | Consumo TE, Consumo TUSD, Energia Injetada TE e TUSD (agrupadas e detalhadas por mes) |
| `parseTaxes` | ICMS, COFINS, PIS (base, aliquota, valor) |
| `parseMedidor` | Numero do medidor, leitura anterior e atual |
| `parseHistorico` | 12 meses de consumo (mes, kWh, dias) |
| `parseSaldo` | Saldo do mes, acumulado e a expirar proximo mes |
| `parseBandeira` | Bandeira tarifaria vigente |

---

## Arquitetura

```
src/
├── components/
│   ├── ui/
│   │   ├── Card.jsx            # Container visual reutilizavel
│   │   ├── Field.jsx           # Linha label + valor padronizada
│   │   └── SectionTitle.jsx    # Cabecalho de secao com icone
│   ├── upload/
│   │   └── UploadZone.jsx      # Area de drag & drop e selecao
│   └── results/
│       ├── ClientHeader.jsx    # Dados do cliente e total da fatura
│       ├── ConsumoCard.jsx     # TE e TUSD de consumo
│       ├── EnergiaInjetadaCard.jsx # Energia injetada (fotovoltaico)
│       ├── LeituraCard.jsx     # Medidor e ciclo de leituras
│       ├── ImpostosCard.jsx    # ICMS, PIS e COFINS
│       ├── HistoricoCard.jsx   # Grafico de barras 12 meses
│       └── EncargosCard.jsx    # Saldo GD e bandeira
├── hooks/
│   └── useNeoProcessor.js     # Estado e orquestracao do processamento
├── services/
│   ├── pdfExtractor.js        # Extracao de texto via pdfjs-dist
│   └── excelExporter.js       # Geracao de .xlsx
├── utils/
│   ├── neoParser.js           # Parser principal — layout colunar
│   └── formatters.js          # Formatacoes numericas e de data
├── styles/
│   ├── globals.css            # Estilos globais
│   └── tokens.css             # Design tokens (cores, espacamentos)
├── App.jsx
└── main.jsx
```

---

## Stack Tecnologica

| Tecnologia | Versao | Finalidade |
|-----------|--------|-----------|
| React | 18.x | Interface e componentes |
| Vite | 6.x | Bundler e servidor de desenvolvimento |
| pdfjs-dist | 5.x | Extracao de texto de PDFs |
| xlsx | 0.18 | Geracao de arquivos Excel |

---

## Como Executar

### Pre-requisitos

- Node.js 18+
- npm 9+

### Instalacao

```bash
# Clone o repositorio
git clone https://github.com/RodrigoBellis/bot-neo.git
cd bot-neo

# Instale as dependencias
npm install

# Inicie em modo desenvolvimento
npm run dev
```

Acesse: **http://localhost:5173**

### Build de producao

```bash
npm run build
npm run preview
```

---

## Como Funciona

```
PDF NEO ENERGIA  ->  pdfjs-dist (extracao de texto bruto)
                 ->  neoParser.js (7 modulos p/ layout colunar)
                 ->  React State (dados estruturados)
                 ->  Componentes de visualizacao
                 ->  excelExporter.js -> .xlsx
```

**Detalhes tecnicos:**
- O layout colunar do PDF faz com que pdfjs extraia nomes de itens, kWh, tarifas e valores como colunas verticais separadas — o parser agrupa em blocos de N itens
- `parseConsumo` mapeia grupos sequenciais: kWh -> tarifa -> valor, um por item
- `parseHistorico` agrupa meses, kWh e dias que pdfjs extrai como 3 colunas separadas
- `getPublicData()` remove o campo `_cnpj` antes de exibir/copiar JSON

---

## Campos Extraidos

```
Cliente              -> nome do titular, endereco, bairro, cidade, estado, CEP
Conta                -> instalacao, codigo cliente, referencia, vencimento, valor total
                        classificacao, tipo fornecimento
Leituras             -> leitura anterior, atual, numero de dias, proxima leitura
Medidor              -> numero, leitura anterior, leitura atual
Consumo              -> TE:   kWh, tarifa, valor
                        TUSD: kWh, tarifa, valor
Energia injetada     -> TE e TUSD (total e detalhado por mes)
Impostos             -> ICMS: base, aliquota, valor
                        COFINS: base, aliquota, valor
                        PIS: base, aliquota, valor
Saldo GD             -> saldo do mes, acumulado, a expirar proximo mes
Bandeira             -> Verde / Amarela / Vermelha (informativo)
Historico            -> 12 meses de consumo (mes, kWh, dias)
```

---

## Deploy

### Vercel (recomendado)

```bash
npm i -g vercel
vercel --prod
```

### Netlify

```bash
npm run build
# Arraste a pasta dist/ para app.netlify.com/drop
```

---

## Proximas Melhorias

- [ ] Suporte a outras distribuidoras (CPFL, Enel, Light)
- [ ] Dashboard com grafico de evolucao de consumo
- [ ] Comparacao entre faturas (mes a mes)
- [ ] API REST para integracao com outros sistemas
- [ ] Modo CLI para processamento em lote
- [ ] Suporte a OCR para PDFs escaneados

---

## Licenca

Distribuido sob a licenca **MIT**. Veja [`LICENSE`](./LICENSE) para mais informacoes.

---

<div align="center">

Desenvolvido por **[Rodrigo Bellis](https://github.com/RodrigoBellis)** &middot; 2026

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0a2a0a,100:0d1117&height=100&section=footer" />

</div>
