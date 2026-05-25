import Card from '../ui/Card.jsx';
import Field from '../ui/Field.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import { fmt } from '../../utils/formatters.js';

export default function EncargosCard({ data }) {
  return (
    <Card>
      <SectionTitle icon="🏛️" title="ENCARGOS E AJUSTES" />
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          <Field label="Iluminação Pública"   value={data.iluminacaoPublica   != null ? `R$ ${fmt(data.iluminacaoPublica)}`   : '—'} />
          <Field label="Ajuste de Saldo"       value={data.ajusteSaldo         != null ? `R$ ${fmt(data.ajusteSaldo)}`         : '—'} highlight={data.ajusteSaldo < 0 ? '#86efac' : undefined} />
          <Field label="Créditos Compensados"  value={data.creditosCompensados != null ? `R$ ${fmt(data.creditosCompensados)}` : '—'} highlight={data.creditosCompensados < 0 ? '#86efac' : undefined} />
          <Field label="Saldo de Energia"      value={data.saldoEnergia        != null ? fmt(data.saldoEnergia, 0)             : '—'} unit="kWh" highlight="#93c5fd" />
        </tbody>
      </table>
    </Card>
  );
}
