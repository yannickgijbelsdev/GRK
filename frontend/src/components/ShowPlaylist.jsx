import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import CoverImage from './CoverImage';

const PREVIEW_COUNT = 4;

const fmtClock = (iso) => {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/**
 * Tracks played during one show. Shows the first few, then a
 * "Bekijk de playlist" button that unfolds the rest.
 * `tracks` must already be filtered to the show's time window (newest first).
 */
const ShowPlaylist = ({ tracks, dark = false, flush = false }) => {
  const [open, setOpen] = useState(false);
  if (!tracks || tracks.length === 0) return null;
  const list = open ? tracks : tracks.slice(0, PREVIEW_COUNT);
  const more = tracks.length > PREVIEW_COUNT;

  return (
    <div className={`${flush ? '' : 'mt-4 '}pt-4 border-t ${dark ? 'border-white/15' : 'border-[#e4ecf5]'}`} data-testid="show-playlist">
      <div className={`text-xs font-semibold mb-2 ${dark ? 'text-white/70' : 'text-[#4a6480]'}`}>
        Gedraaid in dit programma
      </div>
      <ul className="space-y-2">
        {list.map((t, i) => (
          <li key={`${t.time}-${i}`} className="flex items-center gap-3 min-w-0">
            <span className={`w-11 flex-shrink-0 text-xs tabular-nums ${dark ? 'text-white/60' : 'text-[#7b8fa6]'}`}>
              {fmtClock(t.time)}
            </span>
            <div className="flex-shrink-0 w-9 h-9 rounded-md overflow-hidden" aria-hidden="true">
              <CoverImage src={t.cover} alt={t.title || ''} />
            </div>
            <div className="min-w-0">
              <div className={`text-sm font-semibold leading-tight truncate ${dark ? 'text-white' : 'text-[#062a4a]'}`}>{t.title}</div>
              <div className={`text-xs leading-tight truncate ${dark ? 'text-white/70' : 'text-[#4a6480]'}`}>{t.artist}</div>
            </div>
          </li>
        ))}
      </ul>
      {more && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          data-testid="show-playlist-toggle"
          className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            dark ? 'bg-white text-[#062a4a] hover:bg-white/90' : 'bg-[#2a5d99] text-white hover:bg-[#0a3a6b]'
          }`}
        >
          {open ? 'Minder tonen' : `Bekijk de playlist (${tracks.length})`}
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      )}
    </div>
  );
};

export default ShowPlaylist;
