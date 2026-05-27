export default function Notebook({ title, children, actions }) {
  return (
    <section className="notebook" aria-label="Notebook panel">
      <h1 className="page-title">Planificador de comidas</h1>
      <p className="notebook-label">{title}</p>
      <div className="notebook-content">{children}</div>
      {actions ? <div className="notebook-actions">{actions}</div> : null}
    </section>
  );
}
