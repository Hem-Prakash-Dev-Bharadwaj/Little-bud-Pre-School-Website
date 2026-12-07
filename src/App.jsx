import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import HomeSection from './components/HomeSection';
import ProgramsSection from './components/ProgramsSection';
import BranchesSection from './components/BranchesSection';
import LeadershipSection from './components/LeadershipSection';
import ContactSection from './components/ContactSection';
import ActivitiesGallerySection from './components/ActivitiesGallerySection';
import StudentPortal from './components/StudentPortal';
import AdminDashboard from './components/AdminDashboard';
import Footer from './components/Footer';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [siteInfo, setSiteInfo] = useState(null);
  const [preselectedBranch, setPreselectedBranch] = useState('');

  const loadSiteInfo = useCallback(async () => {
    try {
      const res = await fetch('/api/site-info');
      if (res.ok) {
        const data = await res.json();
        setSiteInfo(data);
      }
    } catch (err) {
      console.error('Failed to load site info:', err);
    }
  }, []);

  useEffect(() => {
    loadSiteInfo();
  }, [loadSiteInfo]);

  const handleEnquireBranch = (branchName) => {
    setPreselectedBranch(branchName);
    setActiveTab('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF2]">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} siteInfo={siteInfo} />

      <main className="flex-1">
        {activeTab === 'home' && <HomeSection setActiveTab={setActiveTab} siteInfo={siteInfo} />}
        {activeTab === 'programs' && <ProgramsSection setActiveTab={setActiveTab} />}
        {activeTab === 'activities' && <ActivitiesGallerySection branches={siteInfo?.branches || []} />}
        {activeTab === 'branches' && (
          <BranchesSection branches={siteInfo?.branches || []} onEnquireBranch={handleEnquireBranch} />
        )}
        {activeTab === 'leadership' && (
          <LeadershipSection trustees={siteInfo?.trustees || []} management={siteInfo?.management || []} />
        )}
        {activeTab === 'contact' && (
          <ContactSection branches={siteInfo?.branches || []} preselectedBranch={preselectedBranch} />
        )}
        {activeTab === 'student' && <StudentPortal />}
        {activeTab === 'admin' && (
          <AdminDashboard branches={siteInfo?.branches || []} siteInfo={siteInfo} onSiteDataChanged={loadSiteInfo} />
        )}
      </main>

      <Footer setActiveTab={setActiveTab} branches={siteInfo?.branches || []} />
    </div>
  );
}
