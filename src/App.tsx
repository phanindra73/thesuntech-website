import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import AboutPage from './components/AboutPage';
import AcademyPage from './components/AcademyPage';
import ProductsPage from './components/ProductsPage';
import CollaborationPage from './components/CollaborationPage';
import PrivacyPolicyPage from './components/PrivacyPolicyPage';
import TermsOfUsePage from './components/TermsOfUsePage';
import DisclaimerPage from './components/DisclaimerPage';
import RefundPolicyPage from './components/RefundPolicyPage';
import GetStartedModal from './components/GetStartedModal';
import { NavItem } from './types';
import { registerSlowScroll, slowScrollTo } from './utils/scroll';

const isPrivacyPolicyPath = (pathname: string) =>
  pathname.replace(/\/+$/, '').toLowerCase() === '/privacy-policy';

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const isPrivacyRoute = isPrivacyPolicyPath(location.pathname);

  const [activeItem, setActiveItem] = useState<NavItem>(() =>
    isPrivacyPolicyPath(location.pathname) ? 'Privacy Policy' : 'Home'
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<string | undefined>(undefined);
  const [wasOnSubpage, setWasOnSubpage] = useState(() =>
    isPrivacyPolicyPath(location.pathname)
  );

  useEffect(() => {
    const unregister = registerSlowScroll();
    return () => unregister();
  }, []);

  // Synchronize route state and document title when URL changes (direct load, Link click, back/forward)
  useEffect(() => {
    if (isPrivacyRoute) {
      setActiveItem('Privacy Policy');
      document.title = 'Privacy Policy - The Sun Technologies';
    } else {
      document.title = 'The Sun Technologies - Tech Training & Placements';
      setActiveItem((prev) => (prev === 'Privacy Policy' ? 'Home' : prev));
    }
  }, [isPrivacyRoute]);

  const handleNavigate = useCallback(
    (item: NavItem) => {
      if (item === 'Privacy Policy') {
        setActiveItem('Privacy Policy');
        if (!isPrivacyPolicyPath(location.pathname)) {
          navigate('/privacy-policy');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setActiveItem(item);
      if (isPrivacyPolicyPath(location.pathname)) {
        navigate('/');
      }
    },
    [location.pathname, navigate]
  );

  // Handle route transition with slow scroll when transitioning back from a dedicated subpage
  useEffect(() => {
    const effectiveItem: NavItem = isPrivacyRoute ? 'Privacy Policy' : activeItem;
    const isSubpage = effectiveItem === 'About' || effectiveItem === 'Academy' || effectiveItem === 'Products' || effectiveItem === 'Collaboration' || effectiveItem === 'Privacy Policy' || effectiveItem === 'Terms of Use' || effectiveItem === 'Disclaimer' || effectiveItem === 'Refund Policy';
    if (isSubpage) {
      setWasOnSubpage(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (wasOnSubpage) {
        const targetId = effectiveItem.toLowerCase().replace(' ', '-');
        const timer = setTimeout(() => {
          const element = document.getElementById(targetId);
          if (element) {
            const headerOffset = window.innerWidth < 640 ? 70 : 155;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - headerOffset;
            slowScrollTo(offsetPosition, 1200);
          }
        }, 120);
        setWasOnSubpage(false);
        return () => clearTimeout(timer);
      }
    }
  }, [activeItem, isPrivacyRoute, wasOnSubpage]);

  const handleOpenModal = (programName?: string) => {
    setSelectedProgram(programName);
    setIsModalOpen(true);
  };

  const effectiveActiveItem: NavItem = isPrivacyRoute ? 'Privacy Policy' : activeItem;

  const renderStandardContent = () => {
    if (isPrivacyRoute || effectiveActiveItem === 'Privacy Policy') {
      return <PrivacyPolicyPage onNavigate={handleNavigate} />;
    }
    if (effectiveActiveItem === 'About') {
      return <AboutPage onGetStartedClick={() => handleOpenModal()} onNavigate={handleNavigate} />;
    }
    if (effectiveActiveItem === 'Academy') {
      return <AcademyPage onGetStartedClick={handleOpenModal} onNavigate={handleNavigate} />;
    }
    if (effectiveActiveItem === 'Products') {
      return <ProductsPage onNavigate={handleNavigate} />;
    }
    if (effectiveActiveItem === 'Collaboration') {
      return <CollaborationPage onNavigate={handleNavigate} />;
    }
    if (effectiveActiveItem === 'Terms of Use') {
      return <TermsOfUsePage onNavigate={handleNavigate} />;
    }
    if (effectiveActiveItem === 'Disclaimer') {
      return <DisclaimerPage onNavigate={handleNavigate} />;
    }
    if (effectiveActiveItem === 'Refund Policy') {
      return <RefundPolicyPage onNavigate={handleNavigate} />;
    }
    return <HeroSection onGetStartedClick={handleOpenModal} onNavigate={handleNavigate} />;
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 antialiased font-sans flex flex-col selection:bg-red-500 selection:text-white overflow-x-hidden w-full" id="root-layout">
      {/* 
        High-precision responsive header for The Sun Technologies.
        All exact specified dimensions, spacing, hover effects, and font sizing are respected.
      */}
      <Header 
        activeItem={effectiveActiveItem} 
        setActiveItem={handleNavigate} 
        onGetStartedClick={() => handleOpenModal()}
      />

      {/* 
        Route & View Switching: Dedicated /privacy-policy route alongside existing SPA subpages.
      */}
      <main className="flex-grow pt-[70px] sm:pt-[155px]">
        <Routes>
          <Route path="/privacy-policy" element={<PrivacyPolicyPage onNavigate={handleNavigate} />} />
          <Route path="/privacy-policy/" element={<PrivacyPolicyPage onNavigate={handleNavigate} />} />
          <Route path="*" element={renderStandardContent()} />
        </Routes>
      </main>

      {/* 
        Registration Modal context triggered by 'Get Started' action.
      */}
      <GetStartedModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialProgram={selectedProgram}
      />
    </div>
  );
}
