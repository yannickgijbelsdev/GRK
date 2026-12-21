import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // A link to a section (/privacy#rechten) goes to that section.
    const target = hash && document.getElementById(hash.slice(1));
    if (target) { target.scrollIntoView(); return; }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [pathname, hash]);
  return null;
};

export default ScrollToTop;
