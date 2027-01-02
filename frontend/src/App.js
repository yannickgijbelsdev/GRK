import React from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Header from './components/Header';
import Footer from './components/Footer';
import CookieBanner from './components/CookieBanner';
import StickyPlayer from './components/StickyPlayer';
import ScrollToTop from './components/ScrollToTop';
import { PlayerProvider } from './context/PlayerContext';
import { CookieConsentProvider } from './context/CookieConsentContext';

import HomePage from './pages/HomePage';
import NewsListPage from './pages/NewsListPage';
import NewsDetailPage from './pages/NewsDetailPage';
import SocialClubListPage from './pages/SocialClubListPage';
import EventsTicketsListPage from './pages/EventsTicketsListPage';
import ClubGenkOnStageListPage from './pages/ClubGenkOnStageListPage';
import LevensloopGenkListPage from './pages/LevensloopGenkListPage';
import SportOpMaandagListPage from './pages/SportOpMaandagListPage';
import PlaatPage from './pages/PlaatPage';
import ProgrammingListPage from './pages/ProgrammingListPage';
import ListenPage from './pages/ListenPage';
import SelectedPage from './pages/SelectedPage';
import CookiesPage from './pages/CookiesPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';

// "Deel artikel" shares /api/share/… so previews show the article's photo.
// A person who opens that link gets the article itself.
const SharedArticle = () => {
  const { kind, slug } = useParams();
  return <Navigate to={`/${kind}/${slug}`} replace />;
};

function App() {
  return (
    <div className="App min-h-screen bg-white">
      <HelmetProvider>
        <CookieConsentProvider>
        <PlayerProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Header />
            <main>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/nieuws" element={<NewsListPage />} />
                <Route path="/nieuws/:id" element={<NewsDetailPage />} />
                <Route path="/social-club" element={<SocialClubListPage />} />
                <Route path="/social-club/:id" element={<NewsDetailPage />} />
                <Route path="/events-tickets" element={<EventsTicketsListPage />} />
                <Route path="/events-tickets/:id" element={<NewsDetailPage />} />
                <Route path="/club-genk-on-stage" element={<ClubGenkOnStageListPage />} />
                <Route path="/club-genk-on-stage/:id" element={<NewsDetailPage />} />
                <Route path="/nieuws/levensloop-genk" element={<LevensloopGenkListPage />} />
                <Route path="/nieuws/levensloop-genk/:id" element={<NewsDetailPage />} />
                <Route path="/sport-op-maandag" element={<SportOpMaandagListPage />} />
                <Route path="/sport-op-maandag/:id" element={<NewsDetailPage />} />
                {/* The Final Countdown (New Year's Eve) is over: old article links open under /nieuws. */}
                <Route path="/the-final-countdown" element={<Navigate to="/" replace />} />
                <Route path="/the-final-countdown/:id" element={<NewsDetailPage />} />
                <Route path="/plaat" element={<PlaatPage />} />
                <Route path="/tickets" element={<Navigate to="/events-tickets" replace />} />
                <Route path="/tickets/*" element={<Navigate to="/events-tickets" replace />} />
                <Route path="/programmering" element={<ProgrammingListPage />} />
                <Route path="/gedraaid" element={<Navigate to="/programmering" replace />} />
                <Route path="/luister-live" element={<ListenPage />} />
                <Route path="/luister" element={<ListenPage />} />
                <Route path="/selected" element={<SelectedPage />} />
                <Route path="/api/share/:kind/:slug" element={<SharedArticle />} />
                <Route path="/cookies" element={<CookiesPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/voorwaarden" element={<TermsPage />} />
              </Routes>
            </main>
            <Footer />
            <StickyPlayer />
            <CookieBanner />
          </BrowserRouter>
        </PlayerProvider>
      </CookieConsentProvider>
      </HelmetProvider>
    </div>
  );
}

export default App;
