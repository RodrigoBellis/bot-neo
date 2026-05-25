import Card from '../ui/Card.jsx';
import SectionTitle from '../ui/SectionTitle.jsx';
import { fmt } from '../../utils/formatters.js';

export default function HistoricoCard({ data }) {
  const hist = data.historicoConsumo;
  if (!hist?.length) return null;

  const max     = Math.max(...hist.map((h) => h.kWh ?? 0));
  const avg     = Math.round(hist.reduce((s, h) => s + (h.kWh ?? 0), 0) / hist.length);
  const current = hist[0];

  return (
    <Card className="full-span" style={{ gridColumn: '1 / -1' }}>
      <SectionTitle icon="📈" title={`Histórico de consumo — ${hist.length} meses`} />

      <div style={{ padding: 'var(--sp-5) var(--sp-5) var(--sp-4)' }}>

        {/* KPIs */}
        <div style={{
          display: 'flex',
          gap: 'var(--sp-6)',
          marginBottom: 'var(--sp-5)',
          flexWrap: 'wrap',
        }}>
          {[
            { label: 'Mês atual',  value: `${fmt(current?.kWh ?? 0, 0)} kWh`, color: 'var(--primary)' },
            { label: 'Média',      value: `${fmt(avg, 0)} kWh`,                color: 'var(--text-3)' },
            { label: 'Máximo',     value: `${fmt(max, 0)} kWh`,                color: 'var(--text-muted)' },
            { label: 'Dias/ciclo', value: `${current?.dias ?? '—'} dias`,      color: 'var(--text-muted)' },
          ].map((kpi) => (
            <div key={kpi.label}>
              <div style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--fw-semibold)',
                color: 'var(--text-faint)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-wider)',
                marginBottom: 2,
              }}>
                {kpi.label}
              </div>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xl)',
                fontWeight: 'var(--fw-bold)',
                color: kpi.color,
              }}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Bar chart */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 6,
          height: 96,
          padding: '0 2px',
        }}>
          {hist.map((h, i) => {
            const pct     = max > 0 ? (h.kWh ?? 0) / max : 0;
            const isCur   = i === 0;
            const isAbove = h.kWh > avg;
            const barH    = Math.max(4, pct * 72);

            return (
              <div
                key={i}
                className="bar-col"
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  height: '100%',
                  justifyContent: 'flex-end',
                }}
              >
                {/* Tooltip */}
                <div className="bar-tooltip">
                  {h.mes} · {h.kWh} kWh · {h.dias}d
                </div>

                {/* Bar */}
                <div
                  className="neo-bar"
                  style={{
                    width: '100%',
                    height: barH,
                    background: isCur
                      ? 'linear-gradient(180deg, var(--primary-vivid), var(--primary))'
                      : isAbove
                        ? 'rgba(16,185,129,0.22)'
                        : 'rgba(16,185,129,0.12)',
                    borderRadius: '3px 3px 0 0',
                    boxShadow: isCur ? 'var(--glow-sm)' : 'none',
                    border: isCur ? '1px solid rgba(52,211,153,0.4)' : '1px solid transparent',
                    transition: 'opacity var(--t-base) var(--ease)',
                    animationDelay: `${i * 20}ms`,
                  }}
                />

                {/* Month label */}
                <div style={{
                  fontSize: 8,
                  fontFamily: 'var(--font-mono)',
                  color: isCur ? 'var(--primary)' : 'var(--text-faint)',
                  fontWeight: isCur ? 'var(--fw-bold)' : 'var(--fw-regular)',
                  writingMode: 'vertical-lr',
                  transform: 'rotate(180deg)',
                  lineHeight: 1,
                  userSelect: 'none',
                }}>
                  {h.mes}
                </div>
              </div>
            );
          })}
        </div>

        {/* Avg line label */}
        <div style={{
          marginTop: 'var(--sp-3)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--sp-2)',
          fontSize: 'var(--text-xs)',
          color: 'var(--text-faint)',
        }}>
          <div style={{
            width: 20,
            height: 1,
            background: 'linear-gradient(90deg, var(--primary-vivid), transparent)',
            borderRadius: 'var(--r-full)',
          }} />
          Barra verde escura = abaixo da média ({fmt(avg, 0)} kWh)
          &nbsp;·&nbsp;
          Mês atual destacado
        </div>
      </div>
    </Card>
  );
}
