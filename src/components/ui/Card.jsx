export default function Card({ children, style, className = '' }) {
  return (
    <div className={`neo-card ${className}`} style={style}>
      {children}
    </div>
  );
}
