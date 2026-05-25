import { fmt } from '../../utils/formatters.js';

const bandeiraMeta = (tipo) => {
  if (!tipo) return null;
  if (/vermelha/i.test(tipo)) return { bg: 'var(--error-bg)',   border: 'rgba(239,68,68,0.2)',    color: '#f87171',    dot: '#ef4444' };
  if (/amarela/i.test(tipo))  return { bg: 'var(--warning-bg)', border: 'rgba(245,158,11,0.2)',   color: '#fbbf24',    dot: '#f59e0b' };
  if (/escassez/i.test(tipo)) return { bg: 'var(--purple-bg)',  border: 'rgba(167,139,250,0.2)',  color: '#a78bfa',    dot: '#a78bfa' };
  return                               { bg: 'var(--primary-subtle)', border: 'var(--border-primary)', color: 'var(--primary)', dot: 'var(--primary)' };
};

export default function ClientHeader({ data }) {
  const band = bandeiraMeta(data.bandeiraTarifaria);

  const addressParts = [
    data.endereco,
    data.bairro,
    [data.cidade, data.estado].filter(Boolean).join('/'),
  ].filter(Boolean);

  return (
    <div className="neo-card neo-fade-up" style={{ marginBottom: 'var(--sp-4)', padding: 0 }}>

      {/* Top bar */}
      <div style={{
        padding: 'var(--sp-5) var(--sp-6)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 'var(--sp-4)',
        flexWrap: 'wrap',
      }}>

        {/* Left — client info */}
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--fw-semibold)',
            color: 'var(--text-faint)',
            textTransform: 'uppercase',
            letterSpacing: 'var(--tracking-wider)',
            marginBottom: 'var(--sp-2)',
          }}>
            Cliente
          </div>
          <div style={{
            fontSize: 'var(--text-2xl)',
            fontWeight: 'var(--fw-black)',
            color: 'var(--text)',
            letterSpacing: 'var(--tracking-tight)',
            lineHeight: 1.2,
            marginBottom: 'var(--sp-2)',
          }}>
            {data.cliente || '—'}
          </div>
          {addressParts.length > 0 && (
            <div style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-muted)',
              lineHeight: 1.7,
              fontWeight: 'var(--fw-medium)',
            }}>
              {addressParts.map((p, i) => (
                <span key={i}>
                  {p}
                  {i < addressParts.length - 1 && <span style={{ margin: '0 4px', color: 'var(--text-faint)' }}>·</span>}
                </span>
              ))}
              {data.cep && <span style={{ color: 'var(--text-faint)' }}> &nbsp;{data.cep}</span>}
            </div>
          )}
        </div>

        {/* Right — total */}
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--fw-semibold)',
            color: 'var(--text-faint)',
            textTransform: 'uppercase',
            letterSpacing: 'var(--tracking-wider)',
            marginBottom: 'var(--sp-2)',
          }}>
            Total a pagar
          </div>
          <div className="gradient-text" style={{
            fontSize: 'var(--text-4xl)',
            fontWeight: 'var(--fw-black)',
            fontFamily: 'var(--font-mono)',
            letterSpacing: 'var(--tracking-tight)',
            lineHeight: 1,
          }}>
            R$ {data.valorTotal != null ? fmt(data.valorTotal) : '—'}
          </div>
          {data.vencimento && (
            <div style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-muted)',
              marginTop: 'var(--sp-2)',
            }}>
              Vence em{' '}
              <span style={{ color: 'var(--text-3)', fontWeight: 'var(--fw-semibold)', fontFamily: 'var(--font-mono)' }}>
                {data.vencimento}
              </span>
            </div>
          )}
          {band && (
            <div className="neo-badge" style={{
              marginTop: 'var(--sp-3)',
              background: band.bg,
              borderColor: band.border,
              color: band.color,
            }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: band.dot, flexShrink: 0 }} />
              Bandeira {data.bandeiraTarifaria}
            </div>
          )}
        </div>
      </div>

      {/* Chips row */}
      <div style={{
        padding: 'var(--sp-4) var(--sp-6)',
        display: 'flex',
        gap: 'var(--sp-6)',
        flexWrap: 'wrap',
      }}>
        {[
          { label: 'Instalação',    value: data.instalacao       },
          { label: 'Cód. Cliente',  value: data.codigoCliente    },
          { label: 'Referência',    value: data.referencia       },
          { label: 'Fornecimento',  value: data.tipoFornecimento },
        ].filter((c) => c.value).map((c) => (
          <div key={c.label} className="neo-chip">
            <span className="neo-chip-label">{c.label}</span>
            <span className="neo-chip-value">{c.value}</span>
          </div>
        ))}
        {data.classificacao && (
          <div className="neo-chip" style={{ maxWidth: 320 }}>
            <span className="neo-chip-label">Classificação</span>
            <span className="neo-chip-value" style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-xs)',
              color: 'var(--text-muted)',
            }}>
              {data.classificacao}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
