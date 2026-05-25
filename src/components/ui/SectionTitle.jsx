export default function SectionTitle({ icon, title }) {
  return (
    <div className="neo-section-title">
      <span aria-hidden="true" style={{ fontSize: 13, lineHeight: 1 }}>{icon}</span>
      <span className="neo-section-title-text">{title}</span>
    </div>
  );
}
