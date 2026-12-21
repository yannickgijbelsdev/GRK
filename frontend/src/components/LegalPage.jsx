import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from './PageHeader';

const LINK = 'underline font-semibold text-[#062a4a]';

/** Shared layout for the privacy and cookie pages. */
const LegalPage = ({ title, subtitle, version, sections, children }) => (
  <>
    <PageHeader title={title} subtitle={subtitle} />
    <section className="py-12 md:py-16 page-pad-bottom">
      <div className="max-w-3xl mx-auto px-6 lg:px-10">
        <p className="text-sm text-[#4a6480] mb-8">{version}</p>
        <nav aria-label="Op deze pagina" className="mb-12 border-y border-[#e1e8f0] py-6">
          <h2 className="text-[#062a4a] font-bold mb-3">Op deze pagina</h2>
          <ol className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-base list-decimal pl-5 text-[#4a6480]">
            {sections.map((s) => (
              <li key={s.id}><a href={`#${s.id}`} className="text-[#2a5d99] hover:underline">{s.title}</a></li>
            ))}
          </ol>
        </nav>
        {children}
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className="mb-12 scroll-mt-28">
            <h2 className="text-[#062a4a] text-2xl md:text-3xl font-bold mb-4">{i + 1}. {s.title}</h2>
            <div className="text-[#062a4a]/80 text-base leading-relaxed space-y-4">{s.body}</div>
          </section>
        ))}
      </div>
    </section>
  </>
);

export const TextLink = ({ to, href, children }) => {
  if (to) return <Link to={to} className={LINK}>{children}</Link>;
  const external = /^https?:/.test(href);
  return (
    <a href={href} className={LINK} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>
  );
};

export const Bullets = ({ children }) => <ul className="list-disc pl-5 space-y-2">{children}</ul>;

export const Strong = ({ children }) => <strong className="text-[#062a4a]">{children}</strong>;

/**
 * Rows of facts: `items` = [{ name, rows: [[label, value], …] }]. A
 * definition list instead of a table, so nothing scrolls sideways on a phone.
 */
export const FactList = ({ items }) => (
  <div className="border-t border-[#e1e8f0]">
    {items.map((item) => (
      <div key={item.name} className="border-b border-[#e1e8f0] py-5">
        <h3 className="text-[#062a4a] font-bold mb-2 break-words">{item.name}</h3>
        <dl className="text-sm space-y-1.5">
          {item.rows.map(([label, value]) => (
            <div key={label} className="sm:grid sm:grid-cols-[8.5rem_1fr] sm:gap-4">
              <dt className="text-[#062a4a] font-semibold">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    ))}
  </div>
);

export default LegalPage;
