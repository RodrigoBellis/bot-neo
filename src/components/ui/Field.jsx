export default function Field({ label, value, unit, highlight, mono = true }) {
  return (
    <tr className="neo-row" style={{ borderTop: '1px solid var(--border)' }}>
      <td style={{
        padding: '9px var(--sp-4)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--fw-semibold)',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: 'var(--tracking-wide)',
        whiteSpace: 'nowrap',
        width: '44%',
      }}>
        {label}
      </td>
      <td style={{
        padding: '9px var(--sp-4)',
        fontFamily: mono ? 'var(--font-mono)' : 'var(--font-sans)',
        fontWeight: 'var(--fw-semibold)',
        fontSize: mono ? 'var(--text-md)' : 'var(--text-base)',
        color: highlight || 'var(--text-2)',
      }}>
        {value ?? '—'}
        {unit && (
          <span style={{
            color: 'var(--text-faint)',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--fw-medium)',
            marginLeft: 4,
            fontFamily: 'var(--font-sans)',
          }}>
            {unit}
          </span>
        )}
      </td>
    </tr>
  );
}
