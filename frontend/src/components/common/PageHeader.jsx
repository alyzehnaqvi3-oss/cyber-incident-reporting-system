export default function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="cy-page-header d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
      <div>
        {eyebrow && <div className="cy-eyebrow mb-2">{eyebrow}</div>}
        <h1 className="cy-page-title">{title}</h1>
        {subtitle && <p className="cy-muted mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
