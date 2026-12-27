import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, RotateCcw, Users } from 'lucide-react';
import participantsData from './data/participants.json';
import type { Participant } from './types/participant';
import { BrandDefs } from './components/BrandDefs';
import { Header, type AppView } from './components/Header';
import { CommunityIntro } from './components/CommunityIntro';
import { GlobeShowcase } from './components/GlobeShowcase';
import { FilterBar, type SortMode } from './components/FilterBar';
import { ParticipantCard } from './components/ParticipantCard';
import { ParticipantModal } from './components/ParticipantModal';
import { Footer } from './components/Footer';
import { useTheme } from './hooks/useTheme';

const participants = participantsData as Participant[];

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  const hasFilterParams = Boolean(
    params.get('q') || params.get('prof') || params.get('country') || params.get('lang')
  );
  const rawView = params.get('view');
  const view: AppView =
    rawView === 'catalog' || (rawView !== 'home' && hasFilterParams) ? 'catalog' : 'home';

  return {
    view,
    q: params.get('q') || '',
    profession: params.get('prof') || '',
    country: params.get('country') || '',
    language: params.get('lang') || '',
    sortBy: (params.get('sort') as SortMode) || 'default',
    profileSlug: params.get('profile') || '',
  };
}

function buildSearchString(state: {
  view: AppView;
  q: string;
  profession: string;
  country: string;
  language: string;
  sortBy: SortMode;
  profileSlug: string;
}) {
  const params = new URLSearchParams();
  if (state.view === 'catalog') {
    params.set('view', 'catalog');
    if (state.q.trim()) params.set('q', state.q.trim());
    if (state.profession) params.set('prof', state.profession);
    if (state.country) params.set('country', state.country);
    if (state.language) params.set('lang', state.language);
    if (state.sortBy !== 'default') params.set('sort', state.sortBy);
  }
  if (state.profileSlug) params.set('profile', state.profileSlug);
  const str = params.toString();
  return str ? `?${str}` : window.location.pathname;
}

export function App() {
  const { theme, toggleTheme } = useTheme();
  const initial = useMemo(() => readUrlState(), []);
  const [view, setView] = useState<AppView>(initial.view);
  const [query, setQuery] = useState(initial.q);
  const [profession, setProfession] = useState(initial.profession);
  const [country, setCountry] = useState(initial.country);
  const [language, setLanguage] = useState(initial.language);
  const [sortBy, setSortBy] = useState<SortMode>(initial.sortBy);
  const [activeSlug, setActiveSlug] = useState(initial.profileSlug);

  useEffect(() => {
    const nextUrl = buildSearchString({
      view,
      q: query,
      profession,
      country,
      language,
      sortBy,
      profileSlug: activeSlug,
    });
    const current = window.location.search || window.location.pathname;
    if (nextUrl !== current) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [view, query, profession, country, language, sortBy, activeSlug]);

  useEffect(() => {
    const onPopState = () => {
      const s = readUrlState();
      setView(s.view);
      setQuery(s.q);
      setProfession(s.profession);
      setCountry(s.country);
      setLanguage(s.language);
      setSortBy(s.sortBy);
      setActiveSlug(s.profileSlug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const allProfessions = useMemo(
    () => Array.from(new Set(participants.flatMap((p) => p.professions))).sort(),
    []
  );
  const allCountries = useMemo(
    () => Array.from(new Set(participants.flatMap((p) => p.countries))).sort(),
    []
  );
  const allLanguages = useMemo(
    () => Array.from(new Set(participants.flatMap((p) => p.languageNames))).sort(),
    []
  );

  const filteredParticipants = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = participants.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q)) return false;
      if (profession && !p.professions.includes(profession)) return false;
      if (country && !p.countries.includes(country)) return false;
      if (language && !p.languageNames.includes(language)) return false;
      return true;
    });

    if (sortBy === 'languages') {
      return [...list].sort((a, b) => b.languages.length - a.languages.length);
    }
    if (sortBy === 'video') {
      return [...list].sort((a, b) => {
        const aHas = a.links.some((l) => Boolean(l.embedUrl)) ? 1 : 0;
        const bHas = b.links.some((l) => Boolean(l.embedUrl)) ? 1 : 0;
        return bHas - aHas;
      });
    }
    return list;
  }, [query, profession, country, language, sortBy]);

  const activeListForModal = view === 'catalog' ? filteredParticipants : participants;

  const activeParticipant = useMemo(
    () => participants.find((p) => p.slug === activeSlug) || null,
    [activeSlug]
  );

  const activeModalIndex = useMemo(() => {
    if (!activeParticipant) return -1;
    return activeListForModal.findIndex((p) => p.slug === activeParticipant.slug);
  }, [activeParticipant, activeListForModal]);

  const handleChangeView = useCallback(
    (nextView: AppView) => {
      const nextUrl = buildSearchString({
        view: nextView,
        q: query,
        profession,
        country,
        language,
        sortBy,
        profileSlug: activeSlug,
      });
      window.history.pushState(null, '', nextUrl);
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [query, profession, country, language, sortBy, activeSlug]
  );

  const handleOpenCatalogFromGlobe = useCallback(
    (selectedCountry?: string) => {
      const nextCountry = selectedCountry ?? '';
      if (selectedCountry !== undefined) {
        setCountry(nextCountry);
        setQuery('');
        setProfession('');
        setLanguage('');
      }
      const nextUrl = buildSearchString({
        view: 'catalog',
        q: selectedCountry !== undefined ? '' : query,
        profession: selectedCountry !== undefined ? '' : profession,
        country: selectedCountry !== undefined ? nextCountry : country,
        language: selectedCountry !== undefined ? '' : language,
        sortBy,
        profileSlug: '',
      });
      window.history.pushState(null, '', nextUrl);
      setView('catalog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [query, profession, country, language, sortBy]
  );

  const handleOpenProfile = useCallback(
    (p: Participant) => {
      const nextUrl = buildSearchString({
        view,
        q: query,
        profession,
        country,
        language,
        sortBy,
        profileSlug: p.slug,
      });
      window.history.pushState(null, '', nextUrl);
      setActiveSlug(p.slug);
    },
    [view, query, profession, country, language, sortBy]
  );

  const handleCloseProfile = useCallback(() => {
    setActiveSlug('');
  }, []);

  const handlePrev = useCallback(() => {
    if (activeListForModal.length <= 1) return;
    const idx = activeModalIndex >= 0 ? activeModalIndex : 0;
    const prevIdx = (idx - 1 + activeListForModal.length) % activeListForModal.length;
    setActiveSlug(activeListForModal[prevIdx].slug);
  }, [activeListForModal, activeModalIndex]);

  const handleNext = useCallback(() => {
    if (activeListForModal.length <= 1) return;
    const idx = activeModalIndex >= 0 ? activeModalIndex : 0;
    const nextIdx = (idx + 1) % activeListForModal.length;
    setActiveSlug(activeListForModal[nextIdx].slug);
  }, [activeListForModal, activeModalIndex]);

  const handleReset = useCallback(() => {
    setQuery('');
    setProfession('');
    setCountry('');
    setLanguage('');
    setSortBy('default');
  }, []);

  useEffect(() => {
    document.title = activeParticipant
      ? `${activeParticipant.name} — Casting Bridge`
      : view === 'catalog'
      ? 'Talent catalog — Casting Bridge'
      : 'Casting Bridge — Community catalog';
  }, [activeParticipant, view]);

  // Featured 4 profiles with showreels/awards on main page bottom teaser
  const featuredParticipants = useMemo(
    () =>
      participants
        .filter((p) => p.links.some((l) => Boolean(l.embedUrl)) && p.awards.length > 0)
        .slice(0, 4),
    []
  );

  return (
    <>
      <BrandDefs />

      <Header
        activeView={view}
        shownCount={filteredParticipants.length}
        totalCount={participants.length}
        theme={theme}
        onToggleTheme={toggleTheme}
        onChangeView={handleChangeView}
      />

      <main>
        {view === 'home' ? (
          <>
            <CommunityIntro
              participantCount={participants.length}
              countryCount={allCountries.length}
              languageCount={allLanguages.length}
            />

            <GlobeShowcase
              participants={participants}
              onSelectParticipant={handleOpenProfile}
              onOpenCatalog={(c) => handleOpenCatalogFromGlobe(c)}
            />

            <section className="home-featured">
              <div className="wrap">
                <div className="home-featured__head">
                  <div>
                    <p className="crumb">Participant profiles</p>
                    <h2 className="h2">
                      <span className="red">Casting Bridge</span> catalog
                    </h2>
                  </div>
                  <button
                    type="button"
                    className="btn btn--primary ch"
                    onClick={() => handleOpenCatalogFromGlobe()}
                  >
                    <span>View all {participants.length} profiles</span>
                    <ArrowRight size={16} />
                  </button>
                </div>

                <div className="talent-grid">
                  {featuredParticipants.map((participant, index) => (
                    <ParticipantCard
                      key={participant.id}
                      participant={participant}
                      index={index}
                      onSelect={handleOpenProfile}
                    />
                  ))}
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="catalog-section" id="catalog">
            <div className="wrap">
              <div className="catalog-head">
                <div>
                  <button
                    type="button"
                    className="catalog-back-link"
                    onClick={() => handleChangeView('home')}
                  >
                    <ArrowLeft size={14} />
                    <span>Back to home</span>
                  </button>
                  <h1 className="h2">
                    Participant <span className="red">catalog</span>
                  </h1>
                </div>
              </div>

              <FilterBar
                query={query}
                onQueryChange={setQuery}
                profession={profession}
                onProfessionChange={setProfession}
                country={country}
                onCountryChange={setCountry}
                language={language}
                onLanguageChange={setLanguage}
                sortBy={sortBy}
                onSortChange={setSortBy}
                professions={allProfessions}
                countries={allCountries}
                languages={allLanguages}
                shownCount={filteredParticipants.length}
                totalCount={participants.length}
                onReset={handleReset}
              />

              {filteredParticipants.length === 0 ? (
                <motion.div
                  className="empty-state"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Users size={36} className="empty-state__icon" aria-hidden="true" />
                  <h3 className="h3">No matches found</h3>
                  <p className="muted">Try adjusting your filters or reset them.</p>
                  <button type="button" className="btn btn--primary ch" onClick={handleReset}>
                    <RotateCcw size={15} />
                    <span>Reset filters</span>
                  </button>
                </motion.div>
              ) : (
                <LayoutGroup>
                  <motion.div layout className="talent-grid">
                    <AnimatePresence mode="popLayout">
                      {filteredParticipants.map((participant, index) => (
                        <ParticipantCard
                          key={participant.id}
                          participant={participant}
                          index={index}
                          onSelect={handleOpenProfile}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </LayoutGroup>
              )}
            </div>
          </section>
        )}
      </main>

      <Footer />

      <ParticipantModal
        participant={activeParticipant}
        currentIndex={activeModalIndex >= 0 ? activeModalIndex : 0}
        totalFiltered={activeListForModal.length || 1}
        onClose={handleCloseProfile}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </>
  );
}

export default App;
