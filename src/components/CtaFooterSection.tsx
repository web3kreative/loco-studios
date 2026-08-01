import React from 'react';
import ctaBgImage from '../../assets/Remove_card_stuff_from_image_202607301617 3.png';

interface CtaFooterSectionProps {
  onOrderSample?: () => void;
  onNavClick?: (item: string) => void;
}

export function CtaFooterSection({ onOrderSample, onNavClick }: CtaFooterSectionProps) {
  const navItems = [
    { label: 'Home', target: 'Home' },
    { label: 'About the studio', target: 'About the Studio' },
    { label: 'Why Loco', target: 'Why Loco' },
    { label: 'Contact', target: 'Contact' },
  ];

  const handleNav = (target: string) => {
    if (onNavClick) {
      onNavClick(target);
    } else {
      if (target === 'Home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (target === 'About the Studio') {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
      } else if (target === 'Why Loco') {
        document.getElementById('why-loco')?.scrollIntoView({ behavior: 'smooth' });
      } else if (target === 'Contact') {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section className="relative w-full bg-[#0a0a0a] text-white overflow-hidden flex flex-col justify-between min-h-[900px]">
      {/* Background Graphic Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Comic books grass image from Figma - 100% Visible */}
        <img
          src={ctaBgImage}
          alt="Loco Studios Comic Collection"
          className="absolute inset-0 w-full h-full object-cover opacity-100 z-0"
        />
      </div>

      {/* Content Container (CTA Block) */}
      <div className="relative z-20 mx-auto max-w-4xl px-6 pt-28 sm:pt-36 md:pt-40 pb-20 text-center flex flex-col items-center gap-6 sm:gap-8">
        <h2 className="font-playfair text-4xl sm:text-6xl md:text-7xl font-normal tracking-[-0.05em] leading-[1.1] text-white max-w-2xl">
          Ready to explore Loco Studios?
        </h2>

        <p className="text-gray-300 text-base sm:text-lg md:text-xl font-normal max-w-xl leading-relaxed tracking-tight">
          Atmospheric comic books made for readers on a budget. Start with a free sample and see what Loco Studios is about.
        </p>

        <button
          onClick={onOrderSample}
          className="mt-2 bg-white text-black text-base font-semibold px-8 py-3.5 rounded-full hover:bg-gray-100 transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl shadow-white/10 cursor-pointer"
        >
          Order a free sample
        </button>
      </div>

      {/* Footer Navigation Bar */}
      <footer className="relative z-20 w-full bg-black/50 backdrop-blur-2xl backdrop-saturate-150 border-t border-white/15 px-6 sm:px-12 py-8 mt-auto shadow-[0_-10px_30px_rgba(0,0,0,0.3)]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Studio Brand Name */}
          <div 
            onClick={() => handleNav('Home')}
            className="font-playfair text-3xl sm:text-4xl text-white tracking-[#-0.04em] cursor-pointer hover:opacity-90 transition-opacity"
          >
            Loco Studios
          </div>

          {/* Nav Links */}
          <nav className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 text-sm sm:text-base font-light text-gray-300">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNav(item.target)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </footer>
    </section>
  );
}
