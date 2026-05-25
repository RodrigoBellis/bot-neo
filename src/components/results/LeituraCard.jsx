import Card from '../ui/Card.jsx';
import Field from '../ui/Field.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import { fmt } from '../../utils/formatters.js';

export default function LeituraCard({ data }) {
  return (
    <Card className="neo-fade-up neo-fade-up-4">
      <SectionTitle icon="📡" title="Leituras e Medidor" />
      <table style={{ width: '100%', borderCollapse: 'collapse' }} aria-label="Dados de leitura">
        <tbody>
          <Field label="Leitura anterior"       value={data.leituraAnterior  || '—'} mono={false} />
          <Field label="Leitura atual"           value={data.leituraAtual     || '—'} mono={false} />
          <Field label="Nº de dias"              value={data.numeroDias       ?? '—'} />
          <Field label="Próxima leitura"         value={data.proximaLeitura   || '—'} mono={false} />
          {data.medidor && (
            <Field label="Medidor"               value={data.medidor} />
          )}
          {data.leituraAnteriorMedidor != null && (
            <Field label="Leit. ant. (medidor)"  value={fmt(data.leituraAnteriorMedidor, 0)} />
          )}
          {data.leituraAtualMedidor != null && (
            <Field label="Leit. atu. (medidor)"  value={fmt(data.leituraAtualMedidor, 0)} highlight="var(--text-4)" />
          )}
        </tbody>
      </table>
    </Card>
  );
}
