
/**
 * The one section header used across the site:
 * small spaced eyebrow → large title → a single thin rule.
 *
 * @param {{ eyebrow?: string, title: string, as?: "h1"|"h2", center?: boolean,
 *           lead?: string, action?: React.ReactNode, id?: string }} props
 */
function SectionHeader({ eyebrow, title, lead, as = "h2", center = false, action, id }) {
  const Title = as;
  return (
    <header className={`section-head ${center ? "section-head--center" : ""}`}>
      <div className={action ? "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" : ""}>
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <Title id={id} className="section-title">{title}</Title>
        </div>
        {action}
      </div>
      <hr className="section-rule" />
      {lead && <p className="prose-ar mt-6">{lead}</p>}
    </header>
  );
}

export default SectionHeader;
