import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useNewsArticles } from '../hooks/useNews';
import NewsCard from './NewsCard';
import Snowflakes from './Snowflakes';

const NewsSection = ({
  title = 'Nieuws uit de buurt',
  category = 'nieuws-uit-de-buurt',
  basePath = '/nieuws',
  moreLabel = 'Meer nieuws uit de buurt',
  limit = 3,
  background = false,
  showHeader = true,
  showMore = true,
  bottomSpacing = false,
  leadingTile = null,           // ReactNode rendered as the first grid cell
  leadingTileSpan = 1,          // How many columns the leading tile spans
  titleAdornment = null,        // ReactNode shown next to the section title
  emptyState = null,            // ReactNode rendered when no articles are available
  hideWhenEmpty = false,        // Render nothing until articles exist
  dark = false,                 // Dark blue background with subtle snow
}) => {
  const { articles, loading } = useNewsArticles(category);
  // When a leading tile is shown it takes up `leadingTileSpan` cards worth of
  // space, so render fewer articles to keep the grid balanced.
  const articleLimit = leadingTile ? Math.max(0, limit - leadingTileSpan) : limit;
  const items = articles.slice(0, articleLimit);
  const isEmpty = !loading && items.length === 0 && !leadingTile;
  if (hideWhenEmpty && items.length === 0 && !leadingTile) return null;

  return (
    <section
      className={`py-16 md:py-20 ${dark ? 'relative overflow-hidden' : ''} ${background && !dark ? 'bg-[#f0f4fa]' : ''} ${bottomSpacing ? 'page-pad-bottom' : ''}`}
      style={dark ? { background: 'linear-gradient(180deg,#0a3a6b 0%,#062a4a 100%)' } : undefined}
    >
      {dark && <Snowflakes count={40} seed={2207} fall="calc(100cqh + 24px)" />}
      <div className={`max-w-7xl mx-auto px-6 lg:px-10 ${dark ? 'relative' : ''}`}>
        {showHeader && (
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
            <h2 className={`${dark ? 'text-white' : 'text-[#062a4a]'} text-3xl md:text-4xl font-black`}>{title}</h2>
            {titleAdornment && <div className="flex-shrink-0">{titleAdornment}</div>}
          </div>
        )}
        {isEmpty && emptyState ? (
          emptyState
        ) : loading && items.length === 0 && !leadingTile ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-[#d8e4f0] overflow-hidden animate-pulse">
                <div className="aspect-[2/1] bg-[#e4ecf5]" />
                <div className="p-6 space-y-2">
                  <div className="h-4 bg-[#e4ecf5] rounded w-3/4" />
                  <div className="h-4 bg-[#e4ecf5] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {leadingTile && (
              <div className={leadingTileSpan === 2 ? 'md:col-span-2' : ''}>
                {leadingTile}
              </div>
            )}
            {items.map((item) => (
              <NewsCard key={item.id} article={item} basePath={basePath} />
            ))}
          </div>
        )}
        {showMore && !isEmpty && (
          <div className="flex justify-end mt-8">
            <Link to={basePath} className={`inline-flex items-center gap-2 ${dark ? 'text-white' : 'text-[#062a4a]'} font-semibold hover:gap-3 transition-all`}>
              {moreLabel}
              <span className="w-8 h-8 rounded-full flex items-center justify-center" style={{background:'linear-gradient(135deg,#2a5d99,#4b8fcc)'}}>
                <ArrowRight size={16} className="text-white"/>
              </span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default NewsSection;
