import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import PageHeader from './PageHeader';

const LINK = 'underline underline-offset-4 decoration-2 decoration-[#9db8d6] hover:decoration-[#2a5d99] font-semibold text-[#2a5d99]';

// The section being read: the last one whose heading passed the fixed header.
const useActiveSection = (sections) => {
  const [active, setActive] = useState(sections[0].id);
  useEffect(() => {
    const onScroll = () => {
      const passed = sections.filter((s) => {
        const el = document.getElementById(s.id);
        return el && el.getBoundingClientRect().top < 180;
      });
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const last = atEnd ? sections[sections.length - 1] : passed[passed.length - 1];
      setActive((last || sections[0]).id);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [sections]);
  return active;
};

/** Shared layout for the privacy and cookie pages: menu left, text right. */
const LegalPage = ({ title, subtitle, version, lead, sections, children }) => {
  const active = useActiveSection(sections);
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-10 md:pt-16 page-pad-bottom lg:grid lg:grid-cols-[15rem_minmax(0,44rem)] lg:gap-20">
        <aside>
          <nav aria-label="Op deze pagina" className="hidden lg:block sticky top-36" data-testid="legal-nav">
            <ul className="space-y-1">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    aria-current={active === s.id ? 'location' : undefined}
                    className={`block rounded-xl px-4 py-2.5 leading-snug transition-colors ${active === s.id ? 'bg-[#e4ecf5] text-[#062a4a] font-bold' : 'text-[#3d5872] hover:text-[#062a4a] hover:bg-[#f3f6fa]'}`}
                  >
                    {s.nav || s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <details className="lg:hidden group rounded-2xl bg-[#eef3f8] mb-10">
            <summary className="flex items-center justify-between px-5 py-4 font-bold text-[#062a4a] cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              Op deze pagina
              <ChevronDown size={20} className="transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <ul className="px-5 pb-4">
              {sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="block py-2.5 text-[#2a5d99] font-semibold">{s.nav || s.title}</a></li>
              ))}
            </ul>
          </details>
        </aside>

        <article className="min-w-0 text-[#24405c] text-[1.0625rem] md:text-lg leading-[1.7]">
          <p className="text-[#062a4a] text-2xl md:text-[1.75rem] font-bold leading-snug tracking-tight mb-8">{lead}</p>
          {children}
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="pt-14 md:pt-20 scroll-mt-20 md:scroll-mt-24">
              <h2 className="text-[#062a4a] text-[1.75rem] md:text-4xl font-black tracking-tight leading-tight mb-5">{s.title}</h2>
              <div className="space-y-5">{s.body}</div>
            </section>
          ))}
          <p className="mt-16 text-base text-[#3d5872]">{version}</p>
        </article>
      </div>
    </>
  );
};

export const TextLink = ({ to, href, children }) => {
  if (to) return <Link to={to} className={LINK}>{children}</Link>;
  const external = /^https?:/.test(href);
  return (
    <a href={href} className={LINK} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>
  );
};

export const Bullets = ({ children }) => <ul className="list-disc pl-6 space-y-2.5 marker:text-[#2a5d99]">{children}</ul>;

export const Strong = ({ children }) => <strong className="text-[#062a4a]">{children}</strong>;

/** Name on the left, explanation on the right; stacked on a phone. */
export const Rows = ({ items }) => (
  <dl className="divide-y divide-[#d8e2ed] border-y border-[#d8e2ed]">
    {items.map((item) => (
      <div key={item.name} className="py-6 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8">
        <dt className="text-[#062a4a] text-lg md:text-xl font-bold leading-snug mb-2 md:mb-0">{item.name}</dt>
        <dd>
          <p>{item.text}</p>
          {(item.facts || []).map(([label, value]) => (
            <p key={label} className="mt-3 text-base leading-relaxed"><strong className="text-[#062a4a]">{label}:</strong> {value}</p>
          ))}
        </dd>
      </div>
    ))}
  </dl>
);

export default LegalPage;
