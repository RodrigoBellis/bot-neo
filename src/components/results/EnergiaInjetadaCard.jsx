import Card from '../ui/Card.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import Field from '../ui/Field.jsx';
import { fmt } from '../../utils/formatters.js';

export default function EnergiaInjetadaCard({ data }) {
  const te   = data.energiaInjetadaTE;
  const tusd = data.energiaInjetadaTUSD;
  const det  = data.detalhesInjetada;
  if (!te && !tusd) return null;

  return (
    <Card className="neo-fade-up neo-fade-up-3">
      <SectionTitle icon="☀️" title="Energia Injetada — GD / Solar" />

      {/* ── Resumo TE / TUSD ─────────────────────────────────────────── */}
      <table style={{ width: '100%', borderCollapse: 'collapse' }} aria-label="Energia injetada — resumo">
        <tbody>
          {te && (
            <>
              <Field label="kWh injetado TE"    value={fmt(te.kwh, 0)}         unit="kWh"    highlight="var(--info)" />
              <Field label="Tarifa unit. TE"     value={fmt(te.tarifa, 6)}      unit="R$/kWh" />
              <Field label="Crédito total TE"    value={`R$ ${fmt(te.valor)}`}               highlight="var(--primary)" />
            </>
          )}
          {tusd && (
            <>
              <Field label="kWh injetado TUSD"   value={fmt(tusd.kwh, 0)}      unit="kWh"    highlight="var(--info)" />
              <Field label="Tarifa unit. TUSD"   value={fmt(tusd.tarifa, 6)}   unit="R$/kWh" />
              <Field label="Crédito total TUSD"  value={`R$ ${fmt(tusd.valor)}`}              highlight="var(--primary)" />
            </>
          )}
        </tbody>
      </table>

      {/* ── Detalhamento por período ─────────────────────────────────── */}
      {det?.length > 0 && (
        <>
          {/* Cabeçalho da seção */}
          <div style={{
            padding: 'var(--sp-3) var(--sp-4) var(--sp-2)',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--fw-bold)',
            color: 'var(--text-faint)',
            textTransform: 'uppercase',
            letterSpacing: 'var(--tracking-wider)',
            borderTop: '1px solid var(--border)',
          }}>
            Detalhamento por período
          </div>

          {/* Cabeçalho da tabela */}
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderTop: '1px solid var(--border)' }}>
                {['Descrição', 'Qtd', 'Tarifa unit.', 'Valor'].map((h, i) => (
                  <th key={h} style={{
                    padding: '6px var(--sp-4)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--fw-semibold)',
                    color: 'var(--text-faint)',
                    textTransform: 'uppercase',
                    letterSpacing: 'var(--tracking-wide)',
                    textAlign: i === 0 ? 'left' : 'right',
                    background: 'var(--surface-2)',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {det.map((it, i) => (
                <tr key={i} className="neo-row" style={{ borderTop: '1px solid var(--border)' }}>

                  {/* Descrição */}
                  <td style={{
                    padding: '9px var(--sp-4)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-muted)',
                    fontWeight: 'var(--fw-medium)',
                    lineHeight: 1.4,
                  }}>
                    {it.descricao}
                  </td>

                  {/* kWh */}
                  <td style={{
                    padding: '9px var(--sp-4)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-base)',
                    color: 'var(--info)',
                    fontWeight: 'var(--fw-semibold)',
                    textAlign: 'right',
                    whiteSpace: 'nowrap',
                  }}>
                    {fmt(it.kwh, 0)}
                    <span style={{ color: 'var(--text-faint)', fontWeight: 'var(--fw-regular)', marginLeft: 3, fontSize: 9 }}>kWh</span>
                  </td>

                  {/* Tarifa unitária */}
                  <td style={{
                    padding: '9px var(--sp-4)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-base)',
                    color: 'var(--text-3)',
                    fontWeight: 'var(--fw-semibold)',
                    textAlign: 'right',
                    whiteSpace: 'nowrap',
                  }}>
                    {fmt(it.tarifa, 6)}
                    <span style={{ color: 'var(--text-faint)', fontWeight: 'var(--fw-regular)', marginLeft: 3, fontSize: 9 }}>R$/kWh</span>
                  </td>

                  {/* Valor R$ */}
                  <td style={{
                    padding: '9px var(--sp-4)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-base)',
                    color: 'var(--primary)',
                    fontWeight: 'var(--fw-bold)',
                    textAlign: 'right',
                    whiteSpace: 'nowrap',
                  }}>
                    R$ {fmt(it.valor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Card>
  );
}
