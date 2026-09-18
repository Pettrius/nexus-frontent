import React, { useState } from 'react';
import { LandingNavbar } from './components/LandingNavbar';
import { HeroSection } from './components/HeroSection';
import { AIHighlightSection } from './components/AIHighlightSection';
import { ModulesInteractiveSection } from './components/ModulesInteractiveSection';
import { DifferentialsSection } from './components/DifferentialsSection';
import { LandingFooter } from './components/LandingFooter';
import { ContactWhatsAppModal } from './components/ContactWhatsAppModal';
import { FloatingWhatsAppCTA } from './components/FloatingWhatsAppCTA';

export const LandingPage: React.FC = () => {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const handleOpenContact = () => {
    setIsContactModalOpen(true);
  };

  const handleCloseContact = () => {
    setIsContactModalOpen(false);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-white dark:bg-[#001528] text-[#002B5B] dark:text-white transition-colors duration-300 font-sans antialiased selection:bg-[#00C2FF]/30 selection:text-[#002B5B] dark:selection:text-white">
      {/* Top Navbar */}
      <LandingNavbar onOpenContact={handleOpenContact} />

      {/* Main Sections */}
      <main className="flex-1 w-full overflow-x-hidden">
        {/* Hero Section */}
        <HeroSection onOpenContact={handleOpenContact} />

        {/* AI Highlight Section */}
        <AIHighlightSection />

        {/* Operational Modules Interactive Switcher Section */}
        <ModulesInteractiveSection />

        {/* Differentials & Final CTA */}
        <DifferentialsSection onOpenContact={handleOpenContact} />
      </main>

      {/* Corporate Footer */}
      <LandingFooter onOpenContact={handleOpenContact} />

      {/* Floating WhatsApp CTA Button (Bottom Right) */}
      <FloatingWhatsAppCTA onOpenContact={handleOpenContact} />

      {/* Contact WhatsApp Modal (Dialog) */}
      <ContactWhatsAppModal
        isOpen={isContactModalOpen}
        onClose={handleCloseContact}
      />
    </div>
  );
};

export default LandingPage;
