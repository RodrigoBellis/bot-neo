import { useRef, useState } from 'react';

const MAX_MB    = 20;
const MAX_BYTES = MAX_MB * 1024 * 1024;
const ALLOWED   = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const validate = (file) => {
  if (!ALLOWED.includes(file.type)) return `"${file.name}": tipo não suportado (use PDF ou imagem).`;
  if (file.size > MAX_BYTES) return `"${file.name}": maior que ${MAX_MB} MB.`;
  return null;
};

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const UploadIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="var(--primary-subtle)" />
    <path d="M20 26V14M20 14L16 18M20 14L24 18" stroke="var(--primary)" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13 30h14" stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
  </svg>
);

const FileIcon = ({ isPdf }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <rect width="18" height="18" rx="4" fill={isPdf ? 'rgba(239,68,68,0.15)' : 'rgba(96,165,250,0.15)'} />
    <path d="M5 4h5l4 4v6a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z"
      stroke={isPdf ? '#f87171' : '#60a5fa'} strokeWidth="1.2" fill="none" />
    <path d="M9 4v4h4" stroke={isPdf ? '#f87171' : '#60a5fa'} strokeWidth="1.2" fill="none" />
  </svg>
);

export default function UploadZone({ files, setFiles, setError, loading, onProcess, error }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const addFiles = (newFiles) => {
    const errs = [];
    const valid = [];
    for (const f of newFiles) {
      const e = validate(f);
      if (e) errs.push(e); else valid.push(f);
    }
    if (errs.length) { setError(errs.join(' ')); return; }
    setError(null);
    setFiles((prev) => {
      const names = new Set(prev.map((f) => f.name));
      return [...prev, ...valid.filter((f) => !names.has(f.name))];
    });
  };

  const onDrop = (e) => { e.preventDefault(); setDrag(false); addFiles([...e.dataTransfer.files]); };

  return (
    <div style={{
      minHeight: 'calc(100vh - 56px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--sp-6)',
    }}>
      <div style={{ width: '100%', maxWidth: 520 }}>

        {/* Heading */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--sp-8)' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--sp-2)',
            background: 'var(--primary-subtle)',
            border: '1px solid var(--border-primary)',
            borderRadius: 'var(--r-full)',
            padding: '4px 14px',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--fw-semibold)',
            color: 'var(--primary)',
            letterSpacing: 'var(--tracking-wide)',
            marginBottom: 'var(--sp-5)',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', display: 'inline-block' }} />
            NEO ENERGIA ELEKTRO SP
          </div>
          <h1 style={{
            fontSize: 'var(--text-2xl)',
            fontWeight: 'var(--fw-black)',
            color: 'var(--text)',
            letterSpacing: 'var(--tracking-tight)',
            lineHeight: 1.2,
            marginBottom: 'var(--sp-3)',
          }}>
            Leitor de Conta de Energia
          </h1>
          <p style={{
            fontSize: 'var(--text-base)',
            color: 'var(--text-muted)',
            lineHeight: 1.6,
          }}>
            Envie o PDF da sua conta. Os dados são extraídos<br />
            localmente — nada é enviado a servidores externos.
          </p>
        </div>

        {/* Drop zone */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Área de upload — clique ou arraste o PDF aqui"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          style={{
            border: `1.5px dashed ${drag ? 'var(--primary)' : 'var(--border-strong)'}`,
            borderRadius: 'var(--r-2xl)',
            padding: 'var(--sp-10) var(--sp-6)',
            textAlign: 'center',
            cursor: 'pointer',
            background: drag ? 'var(--primary-subtle)' : 'var(--surface)',
            transition: 'border-color var(--t-base) var(--ease), background var(--t-base) var(--ease), box-shadow var(--t-base) var(--ease)',
            boxShadow: drag ? 'var(--glow-sm)' : 'none',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--sp-3)' }}>
            <UploadIcon />
            <div>
              <div style={{
                fontWeight: 'var(--fw-semibold)',
                fontSize: 'var(--text-xl)',
                color: 'var(--text)',
                marginBottom: 4,
              }}>
                {files.length ? `${files.length} arquivo${files.length > 1 ? 's' : ''} selecionado${files.length > 1 ? 's' : ''}` : 'Arraste o PDF aqui'}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                ou <span style={{ color: 'var(--primary)', fontWeight: 'var(--fw-semibold)' }}>clique para selecionar</span>
                &nbsp;·&nbsp;PDF ou imagem&nbsp;·&nbsp;máx {MAX_MB} MB
              </div>
            </div>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,image/*"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => addFiles([...e.target.files])}
          />
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div style={{ marginTop: 'var(--sp-3)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
            {files.map((f, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--sp-3)',
                padding: 'var(--sp-3) var(--sp-4)',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--r-lg)',
              }}>
                <FileIcon isPdf={f.type === 'application/pdf'} />
                <span style={{
                  flex: 1,
                  fontSize: 'var(--text-base)',
                  color: 'var(--text-2)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontWeight: 'var(--fw-medium)',
                }}>
                  {f.name}
                </span>
                <span style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                  flexShrink: 0,
                }}>
                  {formatSize(f.size)}
                </span>
                <button
                  aria-label={`Remover ${f.name}`}
                  onClick={(e) => { e.stopPropagation(); setFiles((p) => p.filter((_, j) => j !== i)); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '2px 4px',
                    borderRadius: 'var(--r-sm)',
                    lineHeight: 1,
                    fontSize: 16,
                    transition: 'color var(--t-fast) var(--ease)',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.color = 'var(--error)')}
                  onMouseOut={(e)  => (e.currentTarget.style.color = 'var(--text-muted)')}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            marginTop: 'var(--sp-3)',
            padding: 'var(--sp-3) var(--sp-4)',
            background: 'var(--error-bg)',
            border: '1px solid var(--error-border)',
            borderRadius: 'var(--r-lg)',
            color: 'var(--error)',
            fontSize: 'var(--text-base)',
            lineHeight: 1.5,
          }}>
            {error}
          </div>
        )}

        {/* Process button */}
        <button
          className="neo-btn neo-btn-primary"
          onClick={onProcess}
          disabled={!files.length || loading}
          style={{
            marginTop: 'var(--sp-4)',
            width: '100%',
            justifyContent: 'center',
            fontSize: 'var(--text-md)',
            padding: 'var(--sp-4)',
            borderRadius: 'var(--r-xl)',
            fontWeight: 'var(--fw-bold)',
            letterSpacing: 0.2,
          }}
        >
          {loading ? (
            <>
              <span className="neo-spinner" />
              Processando OCR…
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Extrair Dados{files.length > 1 ? ` (${files.length} contas)` : ''}
            </>
          )}
        </button>

        <p style={{
          textAlign: 'center',
          marginTop: 'var(--sp-4)',
          fontSize: 'var(--text-xs)',
          color: 'var(--text-faint)',
          lineHeight: 1.6,
        }}>
          Processamento 100% local · CPF/CNPJ nunca exibido
        </p>
      </div>
    </div>
  );
}
