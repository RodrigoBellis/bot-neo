import Card from '../ui/Card.jsx';
import Field from '../ui/Field.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import { fmt } from '../../utils/formatters.js';

export default function ImpostosCard({ data }) {
  const { icms, cofins, pis, saldoMes, saldoAcumulado, saldoAExpirarProxMes } = data;
  const hasTax   = icms || cofins || pis;
  const hasSaldo = saldoMes != null || saldoAcumulado != null;
  if (!hasTax && !hasSaldo) return null;

  return (
    <Card>
      <SectionTitle icon="🧾" title="Tributos" />
      {hasTax && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }} aria-label="Tributos">
          <tbody>
            {icms && (
              <>
                <Field label="ICMS — Base"     value={`R$ ${fmt(icms.base)}`}     />
                <Field label="ICMS — Alíquota" value={fmt(icms.aliquota)}          unit="%" />
                <Field label="ICMS — Valor"    value={`R$ ${fmt(icms.valor)}`}     highlight="var(--warning)" />
              </>
            )}
            {cofins && (
              <>
                <Field label="COFINS — Base"   value={`R$ ${fmt(cofins.base)}`}   />
                <Field label="COFINS — Alíq."  value={fmt(cofins.aliquota)}        unit="%" />
                <Field label="COFINS — Valor"  value={`R$ ${fmt(cofins.valor)}`}   />
              </>
            )}
            {pis && (
              <>
                <Field label="PIS — Base"      value={`R$ ${fmt(pis.base)}`}      />
                <Field label="PIS — Alíquota"  value={fmt(pis.aliquota)}           unit="%" />
                <Field label="PIS — Valor"     value={`R$ ${fmt(pis.valor)}`}      />
              </>
            )}
          </tbody>
        </table>
      )}

      {hasSaldo && (
        <>
          <div style={{
            padding: 'var(--sp-3) var(--sp-4) var(--sp-2)',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--fw-bold)',
            color: 'var(--text-faint)',
            textTransform: 'uppercase',
            letterSpacing: 'var(--tracking-wider)',
            borderTop: hasTax ? '1px solid var(--border)' : 'none',
          }}>
            Saldo de Compensação
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {saldoMes != null && (
                <Field label="Saldo do mês"        value={fmt(saldoMes, 0)}            unit="kWh" highlight="var(--primary)" />
              )}
              {saldoAcumulado != null && (
                <Field label="Saldo acumulado"      value={fmt(saldoAcumulado, 0)}      unit="kWh" highlight="var(--primary)" />
              )}
              {saldoAExpirarProxMes != null && (
                <Field label="A expirar próx. mês" value={fmt(saldoAExpirarProxMes, 0)} unit="kWh" />
              )}
            </tbody>
          </table>
        </>
      )}
    </Card>
  );
}
