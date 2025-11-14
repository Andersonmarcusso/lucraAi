
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/header';
import BottomNav from '@/components/layout/bottom-nav';
import ShiftView from '@/components/views/shift-view';
import FinanceView from '@/components/views/finance-view';
import GoalsView from '@/components/views/goals-view';
import ReportsView from '@/components/views/reports-view';
import ProfileView, { type ProfileViewType } from '@/components/views/profile-view';
import type { Tab } from '@/lib/types';
import ProtectedRoute from '@/components/auth/protected-route';
import { useSettings } from '@/hooks/use-settings';
import AdBanner from '@/components/ad-banner';
import { useProfile } from '@/hooks/use-profile';
import InitialLoadingScreen from '@/components/initial-loading-screen';
import InterstitialAd from '@/components/interstitial-ad';
import { useAuth } from '@/contexts/auth-provider';

function MainApp() {
  const [activeTab, setActiveTab] = useState<Tab>('shift');
  const [profileSubView, setProfileSubView] = useState<ProfileViewType>('main');
  const [reportViewKey, setReportViewKey] = useState(0);
  const { settings } = useSettings();
  const [isAdOpen, setIsAdOpen] = useState(false);
  const { profile } = useProfile();
  const [isFormActive, setIsFormActive] = useState(false);


  useEffect(() => {
    const showAd = () => setIsAdOpen(true);
    
    window.addEventListener('showInterstitialAd', showAd);
    
    return () => {
      window.removeEventListener('showInterstitialAd', showAd);
    };
  }, []);

  const handleSetActiveTab = (tab: Tab, subView?: ProfileViewType) => {
    if (tab === 'reports' && activeTab === 'reports') {
      setReportViewKey(k => k + 1);
    }
    if (tab === 'profile' && subView) {
      setProfileSubView(subView);
    } else {
      // Reset sub-view when navigating away or just to the main profile tab
      setProfileSubView('main');
    }
    setActiveTab(tab);
  };

  const renderContent = () => {
    // Don't render content if profile is incomplete and redirect is pending
    if (!profile) {
      return <InitialLoadingScreen />;
    }

    switch (activeTab) {
      case 'shift':
        return <ShiftView setActiveTab={handleSetActiveTab} />;
      case 'finance':
        return <FinanceView onFormStateChange={setIsFormActive} />;
      case 'goals':
        return <GoalsView />;
      case 'reports':
        return <ReportsView key={reportViewKey} />;
      case 'profile':
        return <ProfileView initialView={profileSubView} setInitialView={setProfileSubView} />;
      default:
        return <ShiftView setActiveTab={handleSetActiveTab} />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-full max-w-md mx-auto bg-transparent shadow-2xl">
      <Header />
      <main className="flex-1 overflow-y-auto pb-32 flex flex-col">{renderContent()}</main>
       {!isFormActive && (
          <footer className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto bg-transparent">
            <BottomNav activeTab={activeTab} setActiveTab={handleSetActiveTab} />
            {settings.adsEnabled && <AdBanner adSlot={settings.adBannerId} />}
          </footer>
        )}
       {settings.adsEnabled && settings.interstitialAdId && (
        <InterstitialAd 
            isOpen={isAdOpen}
            onClose={() => setIsAdOpen(false)}
        />
      )}
    </div>
  );
}


export default function Home() {
    const { user, loading: authLoading } = useAuth();
    const { profile, loading: profileLoading } = useProfile();
    const { settings, loading: settingsLoading } = useSettings();

    // The root of the app now decides what to show based on all critical data.
    // This prevents rendering children that depend on data that isn't ready.
    const isLoading = authLoading || profileLoading || settingsLoading;

    return (
        <ProtectedRoute>
            {isLoading ? <InitialLoadingScreen /> : <MainApp />}
        </ProtectedRoute>
    );
}
