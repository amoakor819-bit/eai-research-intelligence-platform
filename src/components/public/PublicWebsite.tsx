import React, { useState, useEffect } from 'react';
import { UserProfile } from '../../types';
import { InstitutionalHeader } from './InstitutionalHeader';
import { InstitutionalHero } from './InstitutionalHero';
import { StrategicPillarsSection } from './StrategicPillarsSection';
import { InstitutionalWorkSection } from './InstitutionalWorkSection';
import { ContactInquirySection } from './ContactInquirySection';
import { InstitutionalFooter } from './InstitutionalFooter';
import { TermsAndConditionsView } from './TermsAndConditionsView';
import { PrivacyPolicyView } from './PrivacyPolicyView';
import { NotFoundView } from './NotFoundView';

interface PublicWebsiteProps {
  currentUser: UserProfile | null;
  onOpenPortal: () => void;
  onReturnToDashboard?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  initialTab?: 'home' | 'pillars' | 'about' | 'contact' | 'terms' | 'privacy' | '404';
}

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  currentUser,
  onOpenPortal,
  onReturnToDashboard,
  theme,
  onToggleTheme,
  initialTab = 'home',
}) => {
  const [currentTab, setCurrentTab] = useState<'home' | 'pillars' | 'about' | 'contact' | 'terms' | 'privacy' | '404'>(
    initialTab
  );

  // Sync with browser path/hash on load and back/forward navigation
  useEffect(() => {
    const syncRoute = () => {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname.toLowerCase();
        const hash = window.location.hash.toLowerCase();

        if (path === '/terms' || hash === '#terms') {
          setCurrentTab('terms');
        } else if (path === '/privacy' || hash === '#privacy') {
          setCurrentTab('privacy');
        } else if (path === '/about' || hash === '#about') {
          setCurrentTab('about');
        } else if (path === '/pillars' || hash === '#pillars') {
          setCurrentTab('pillars');
        } else if (path === '/contact' || hash === '#contact') {
          setCurrentTab('contact');
        } else if (path === '/404' || hash === '#404') {
          setCurrentTab('404');
        } else if (path === '/' || hash === '' || hash === '#home') {
          setCurrentTab('home');
        }
      }
    };

    syncRoute();
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  const handleSelectTab = (tab: 'home' | 'pillars' | 'about' | 'contact' | 'terms' | 'privacy' | '404') => {
    setCurrentTab(tab);
    if (typeof window !== 'undefined') {
      const targetPath = tab === 'home' ? '/' : `/${tab}`;
      window.history.pushState(null, '', targetPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Institutional Public Header */}
      <InstitutionalHeader
        currentPublicTab={currentTab}
        onSelectPublicTab={handleSelectTab}
        onOpenPortal={onOpenPortal}
        currentUser={currentUser}
        onReturnToDashboard={onReturnToDashboard}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      {/* Main Dynamic Public Content Area */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <>
            <InstitutionalHero
              onExplorePillars={() => handleSelectTab('pillars')}
              onOpenPortal={onOpenPortal}
              onContactClick={() => handleSelectTab('contact')}
            />
            <StrategicPillarsSection onSelectContact={() => handleSelectTab('contact')} />
            <InstitutionalWorkSection />
            <ContactInquirySection onViewPrivacyPolicy={() => handleSelectTab('privacy')} />
          </>
        )}

        {currentTab === 'pillars' && (
          <div className="py-6">
            <StrategicPillarsSection onSelectContact={() => handleSelectTab('contact')} />
            <ContactInquirySection onViewPrivacyPolicy={() => handleSelectTab('privacy')} />
          </div>
        )}

        {currentTab === 'about' && (
          <div className="py-6">
            <InstitutionalWorkSection />
            <StrategicPillarsSection onSelectContact={() => handleSelectTab('contact')} />
          </div>
        )}

        {currentTab === 'contact' && (
          <div className="py-6">
            <ContactInquirySection onViewPrivacyPolicy={() => handleSelectTab('privacy')} />
          </div>
        )}

        {currentTab === 'terms' && (
          <TermsAndConditionsView onBackToHome={() => handleSelectTab('home')} />
        )}

        {currentTab === 'privacy' && (
          <PrivacyPolicyView onBackToHome={() => handleSelectTab('home')} />
        )}

        {currentTab === '404' && (
          <NotFoundView
            onNavigateHome={() => handleSelectTab('home')}
            onNavigatePillars={() => handleSelectTab('pillars')}
            onNavigateContact={() => handleSelectTab('contact')}
          />
        )}
      </main>

      {/* Institutional Public Footer */}
      <InstitutionalFooter
        onSelectTab={handleSelectTab}
        onOpenPortal={onOpenPortal}
      />
    </div>
  );
};
