import Card from '../ui/Card.jsx';
import Field from '../ui/Field.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import { fmt } from '../../utils/formatters.js';

const MiniBar = ({ value, total, color }) => {
  const pct = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  return (
    <div style={{
      height: 3,
      background: 'var(--border)',
      borderRadius: 'var(--r-full)',
      overflow: 'hidden',
      margin: '2px var(--sp-4) var(--sp-3)',
    }}>
      <div style={{
        height: '100%',
        width: `${pct}%`,
        background: color,
        borderRadius: 'var(--r-full)',
        transition: 'width 0.6s var(--ease)',
      }} />
    </div>
  );
};

export function ConsumoTeCard({ data }) {
  const t = data.consumoTE;
  if (!t) return null;
  const totalValor = (data.consumoTE?.valor || 0) + (data.consumoTUSD?.valor || 0);
  return (
    <Card className="neo-fade-up neo-fade-up-1">
      <SectionTitle icon="⚡" title="Consumo TE" />
      <table style={{ width: '100%', borderCollapse: 'collapse' }} aria-label="Dados de consumo TE">
        <tbody>
          <Field label="Quantidade"       value={fmt(t.kwh, 0)}            unit="kWh"    highlight="var(--text-4)" />
          <Field label="Tarifa unit."      value={fmt(t.tarifa, 6)}         unit="R$/kWh" />
          <Field label="Valor TE"          value={`R$ ${fmt(t.valor)}`}                   highlight="var(--primary)" />
        </tbody>
      </table>
      <MiniBar value={t.valor} total={totalValor} color="var(--primary)" />
    </Card>
  );
}

export function ConsumoTusdCard({ data }) {
  const t = data.consumoTUSD;
  if (!t) return null;
  const totalValor = (data.consumoTE?.valor || 0) + (data.consumoTUSD?.valor || 0);
  return (
    <Card className="neo-fade-up neo-fade-up-2">
      <SectionTitle icon="🔌" title="Consumo TUSD" />
      <table style={{ width: '100%', borderCollapse: 'collapse' }} aria-label="Dados de consumo TUSD">
        <tbody>
          <Field label="Quantidade"       value={fmt(t.kwh, 0)}            unit="kWh"    highlight="var(--text-4)" />
          <Field label="Tarifa unit."      value={fmt(t.tarifa, 6)}         unit="R$/kWh" />
          <Field label="Valor TUSD"        value={`R$ ${fmt(t.valor)}`}                   highlight="var(--primary)" />
        </tbody>
      </table>
      <MiniBar value={t.valor} total={totalValor} color="var(--info)" />
    </Card>
  );
}
