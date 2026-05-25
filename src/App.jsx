import { useNeoProcessor }        from './hooks/useNeoProcessor.js';
import { exportExcel }            from './services/excelExporter.js';

import UploadZone                 from './components/upload/UploadZone.jsx';
import Card                       from './components/ui/Card.jsx';
import ClientHeader               from './components/results/ClientHeader.jsx';
import { ConsumoTeCard, ConsumoTusdCard } from './components/results/ConsumoCard.jsx';
import EnergiaInjetadaCard        from './components/results/EnergiaInjetadaCard.jsx';
import LeituraCard                from './components/results/LeituraCard.jsx';
import ImpostosCard               from './components/results/ImpostosCard.jsx';
import HistoricoCard              from './components/results/HistoricoCard.jsx';

export default function App() {
  const {
    stage, files, setFiles,
    results, current, setCurrent,
    loading, error, setError,
    showJson, setShowJson,
    copiado, data,
    getPublicData,
    process, resetar, copiarJson,
  } = useNeoProcessor();

  return (
    <div style={{ fontFamily: 'var(--font-sans)', background: 'var(--bg)', minHeight: '100vh', color: 'var(--text)' }}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: 'rgba(5,12,7,0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)',
        padding: '0 var(--sp-5)',
        height: 56,
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--sp-4)',
      }}>
        {/* Logo pill */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
          borderRadius: 'var(--r-md)',
          padding: '4px 10px',
          fontWeight: 'var(--fw-black)',
          fontSize: 11,
          letterSpacing: 2,
          color: '#fff',
          flexShrink: 0,
        }}>
          NEO
        </div>

        <div style={{ width: 1, height: 18, background: 'var(--border)' }} />

        <div>
          <div style={{
            fontWeight: 'var(--fw-semibold)',
            fontSize: 'var(--text-md)',
            color: 'var(--text)',
            lineHeight: 1.2,
          }}>
            Leitor de Conta
          </div>
          <div style={{
            fontSize: 9,
            color: 'var(--text-faint)',
            letterSpacing: 'var(--tracking-wide)',
            textTransform: 'uppercase',
            fontWeight: 'var(--fw-semibold)',
          }}>
            NEO ENERGIA ELEKTRO SP
          </div>
        </div>

        {stage === 'results' && (
          <button
            className="neo-btn neo-btn-ghost"
            onClick={resetar}
            style={{ marginLeft: 'auto', fontSize: 'var(--text-sm)' }}
          >
            ← Nova conta
          </button>
        )}
      </header>

      {/* ── Upload ─────────────────────────────────────────────────────── */}
      {stage === 'upload' && (
        <UploadZone
          files={files}
          setFiles={setFiles}
          setError={setError}
          loading={loading}
          onProcess={process}
          error={error}
        />
      )}

      {/* ── Results ────────────────────────────────────────────────────── */}
      {stage === 'results' && data && (
        <main style={{
          maxWidth: 1040,
          margin: '0 auto',
          padding: 'var(--sp-6) var(--sp-5)',
        }}>

          {/* Multi-PDF selector */}
          {results.length > 1 && (
            <div style={{
              marginBottom: 'var(--sp-4)',
              display: 'flex',
              gap: 'var(--sp-2)',
              flexWrap: 'wrap',
            }}>
              {results.map((r, i) => (
                <button
                  key={i}
                  className="neo-btn"
                  onClick={() => setCurrent(i)}
                  style={{
                    padding: 'var(--sp-2) var(--sp-4)',
                    borderRadius: 'var(--r-lg)',
                    border: `1px solid ${current === i ? 'var(--border-primary)' : 'var(--border)'}`,
                    background: current === i ? 'var(--primary-subtle)' : 'transparent',
                    color: current === i ? 'var(--primary)' : 'var(--text-muted)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 'var(--fw-semibold)',
                  }}
                >
                  {i + 1}. {r.data.instalacao || r.fileName}
                </button>
              ))}
            </div>
          )}

          {/* Client hero */}
          <ClientHeader data={data} />

          {/* Action bar */}
          <div style={{
            display: 'flex',
            gap: 'var(--sp-2)',
            marginBottom: 'var(--sp-4)',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}>
            <ActionBtn
              onClick={() => exportExcel(results)}
              borderColor="rgba(34,197,94,0.2)"
              bg="rgba(34,197,94,0.06)"
              color="var(--primary)"
              hoverBg="rgba(34,197,94,0.12)"
            >
              <ExcelIcon /> Exportar Excel
            </ActionBtn>

            <ActionBtn
              onClick={() => copiarJson(data)}
              borderColor={copiado ? 'rgba(34,197,94,0.3)' : 'rgba(96,165,250,0.2)'}
              bg={copiado ? 'rgba(34,197,94,0.08)' : 'rgba(96,165,250,0.05)'}
              color={copiado ? 'var(--primary)' : 'var(--info)'}
              hoverBg={copiado ? 'rgba(34,197,94,0.14)' : 'rgba(96,165,250,0.1)'}
            >
              {copiado ? '✓ Copiado!' : <><ClipIcon /> Copiar JSON</>}
            </ActionBtn>

            <ActionBtn
              onClick={() => setShowJson(!showJson)}
              borderColor="var(--border)"
              bg="transparent"
              color={showJson ? 'var(--primary)' : 'var(--text-muted)'}
              hoverBg="var(--surface-hover)"
            >
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}>{'{}'}</span>
              {showJson ? 'Ocultar' : 'Ver'} JSON
            </ActionBtn>
          </div>

          {/* JSON viewer */}
          {showJson && (
            <Card style={{ marginBottom: 'var(--sp-4)' }}>
              <div style={{
                padding: 'var(--sp-3) var(--sp-4)',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <span style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--fw-bold)',
                  color: 'var(--text-faint)',
                  textTransform: 'uppercase',
                  letterSpacing: 'var(--tracking-wider)',
                }}>
                  JSON — dados extraídos
                </span>
                <span style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--primary)',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 'var(--fw-medium)',
                }}>
                  {Object.keys(getPublicData(data) || {}).length} campos
                </span>
              </div>
              <pre style={{
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
                color: 'var(--primary-vivid)',
                margin: 0,
                lineHeight: 1.7,
                padding: 'var(--sp-4)',
                maxHeight: 360,
                overflow: 'auto',
                background: 'transparent',
              }}>
                {JSON.stringify(getPublicData(data), null, 2)}
              </pre>
            </Card>
          )}

          {/* Cards grid */}
          <div className="results-grid">
            <ConsumoTeCard   data={data} />
            <ConsumoTusdCard data={data} />
            <EnergiaInjetadaCard data={data} />
            <LeituraCard     data={data} />
            <ImpostosCard    data={data} />
            <HistoricoCard   data={data} />
          </div>
        </main>
      )}
    </div>
  );
}

/* ── Sub-components ──────────────────────────────────────────────────────── */

function ActionBtn({ children, onClick, borderColor, bg, color, hoverBg }) {
  return (
    <button
      className="neo-btn"
      onClick={onClick}
      onMouseOver={(e) => (e.currentTarget.style.background = hoverBg)}
      onMouseOut={(e)  => (e.currentTarget.style.background = bg)}
      style={{
        padding: 'var(--sp-2) var(--sp-4)',
        borderRadius: 'var(--r-lg)',
        border: `1px solid ${borderColor}`,
        background: bg,
        color,
        fontSize: 'var(--text-base)',
        gap: 'var(--sp-2)',
        fontWeight: 'var(--fw-semibold)',
        transition: 'background var(--t-base) var(--ease), border-color var(--t-base) var(--ease)',
      }}
    >
      {children}
    </button>
  );
}

const ExcelIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
    <rect width="13" height="13" rx="3" fill="rgba(34,197,94,0.3)" />
    <path d="M3 4l2.5 2.5L3 9M6.5 9H10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

const ClipIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
    <rect x="2" y="4" width="9" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
    <path d="M4.5 4V3a2 2 0 014 0v1" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);
