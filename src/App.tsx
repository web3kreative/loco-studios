/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight, Check, BookOpen, Sparkles, Send, ShieldCheck } from 'lucide-react';
import { AboutStudio } from './components/AboutStudio';
import { WhyLocoSection } from './components/WhyLocoSection';
import { ContactSection } from './components/ContactSection';
import { CtaFooterSection } from './components/CtaFooterSection';
import { GlobalScrollSequenceBackground } from './components/GlobalScrollSequenceBackground';

export default function App() {
  const [activeTab, setActiveTab] = useState('Home');
  const [isOverWhiteBg, setIsOverWhiteBg] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [selectedComic, setSelectedComic] = useState('Neon Horizon #1');
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'digital' | 'print'>('digital');

  const navItems = ['Home', 'About the Studio', 'Why Loco', 'Contact'];

  // Scroll active tab & background contrast detection
  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 250;
      const aboutEl = document.getElementById('about');
      const whyLocoEl = document.getElementById('why-loco');
      const contactEl = document.getElementById('contact');

      if (contactEl && scrollPos >= contactEl.offsetTop) {
        setActiveTab('Contact');
      } else if (whyLocoEl && scrollPos >= whyLocoEl.offsetTop) {
        setActiveTab('Why Loco');
      } else if (aboutEl && scrollPos >= aboutEl.offsetTop) {
        setActiveTab('About the Studio');
      } else {
        setActiveTab('Home');
      }

      // Check section background type at navbar height (approx Y = 60px)
      // Hero, About, Why Loco, and Footer are dark. Only Contact section is white.
      const navY = window.scrollY + 60;
      let isWhite = false;

      if (contactEl) {
        const contactTop = contactEl.offsetTop;
        const contactBottom = contactTop + contactEl.offsetHeight;
        if (navY >= contactTop && navY < contactBottom) {
          isWhite = true;
        }
      }

      setIsOverWhiteBg(isWhite);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (item: string) => {
    setActiveTab(item);
    if (item === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (item === 'About the Studio') {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
    } else if (item === 'Why Loco') {
      document.getElementById('why-loco')?.scrollIntoView({ behavior: 'smooth' });
    } else if (item === 'Contact') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const sampleComics = [
    {
      id: 'issue-1',
      title: 'Neon Horizon #1',
      genre: 'Cyberpunk Thriller',
      pages: '32 Pages',
      desc: 'A moody, rain-soaked voyage into a dystopian metropolis where memories are traded like currency.',
      tag: 'Bestseller',
      coverBg: 'from-blue-600 to-indigo-900',
    },
    {
      id: 'issue-2',
      title: 'The Silent Abyss #1',
      genre: 'Cosmic Horror',
      pages: '28 Pages',
      desc: 'Deep sub-oceanic research station loses contact after retrieving a mysterious obsidian artifact.',
      tag: 'New Release',
      coverBg: 'from-emerald-600 to-teal-950',
    },
    {
      id: 'issue-3',
      title: 'Solitary Echoes #1',
      genre: 'Sci-Fi Drama',
      pages: '36 Pages',
      desc: 'A lone wanderer on an abandoned space colony discovers broadcast signals from a lost homeworld.',
      tag: 'Staff Pick',
      coverBg: 'from-purple-600 to-slate-900',
    },
  ];

  const handleOrderSample = (comicTitle?: string) => {
    if (comicTitle) {
      setSelectedComic(comicTitle);
    }
    setIsSampleModalOpen(true);
  };

  const handleSubmitSample = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    setEmailSubmitted(true);
  };

  const handleCloseModal = () => {
    setIsSampleModalOpen(false);
    setTimeout(() => {
      setEmailSubmitted(false);
      setEmailInput('');
    }, 300);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] tracking-[-0.02em]" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Global Shared Scroll Sequence Background across Hero + About sections */}
      <GlobalScrollSequenceBackground
        startElementId="hero"
        endElementId="about"
        className="z-0 opacity-100"
      />
      {/* Navigation - 3-Column Grid for exact viewport center alignment */}
      <nav className="fixed top-0 left-0 right-0 z-[103] grid grid-cols-3 items-center p-4 sm:p-5 w-full pointer-events-auto transition-colors duration-300">
        {/* Left Column: Branding */}
        <div className="flex items-center justify-start">
          <div 
            className="flex items-center gap-2.5 cursor-pointer select-none" 
            onClick={() => handleNavClick('Home')}
          >
            {/* Comic Panel Icon */}
            <svg className={`w-6 h-6 transition-colors duration-300 ${isOverWhiteBg ? 'text-black' : 'text-white'}`} viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="2" width="22" height="22" rx="4" stroke="currentColor" strokeWidth="2.2" />
              <path d="M2 13H24" stroke="currentColor" strokeWidth="2" strokeDasharray="2 2" />
              <path d="M13 2V24" stroke="currentColor" strokeWidth="2" />
              <circle cx="7.5" cy="7.5" r="1.5" fill="#0066FF" />
              <circle cx="18.5" cy="18.5" r="1.5" fill="#0066FF" />
            </svg>
            <span className={`text-2xl font-playfair italic transition-colors duration-300 ${isOverWhiteBg ? 'text-black' : 'text-white'}`}>Loco Studios</span>
          </div>
        </div>

        {/* Middle Column: Liquid Glass Nav Links (Exact Center of Website) */}
        <div className="flex items-center justify-center">
          <div className={`hidden md:flex rounded-full p-1 sm:p-1.5 items-center gap-1 sm:gap-1.5 transition-all duration-300 ${
            isOverWhiteBg ? 'liquid-glass-pill-light' : 'liquid-glass-pill-dark'
          }`}>
            {navItems.map((item) => {
              const isActive = activeTab === item;
              return (
                <button
                  key={item}
                  onClick={() => handleNavClick(item)}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-300 cursor-pointer ${
                    isActive
                      ? isOverWhiteBg
                        ? 'text-white bg-black shadow-md font-semibold'
                        : 'text-black bg-white shadow-md font-semibold'
                      : isOverWhiteBg
                        ? 'text-black/85 hover:bg-black/10 hover:text-black font-medium'
                        : 'text-white/85 hover:bg-white/15 hover:text-white font-medium'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Desktop CTA & Mobile Toggle */}
        <div className="flex items-center justify-end gap-3">
          {/* Right Desktop CTA */}
          <button
            onClick={() => handleOrderSample()}
            className={`hidden md:block text-sm font-semibold px-6 py-2.5 rounded-full transition-all duration-300 cursor-pointer hover:scale-[1.02] active:scale-95 shadow-sm ${
              isOverWhiteBg
                ? 'bg-black text-white hover:bg-gray-900'
                : 'bg-white text-black hover:bg-gray-100'
            }`}
          >
            Order a free sample
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden flex items-center justify-center w-10 h-10 rounded-full transition-colors cursor-pointer ${
              isOverWhiteBg
                ? 'bg-black/5 hover:bg-black/10 text-black'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[90] bg-white pt-24 px-6 pb-10 flex flex-col justify-between md:hidden transition-all duration-300">
          <div className="flex flex-col gap-3">
            <span className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-2">Navigation</span>
            {navItems.map((item) => (
              <button
                key={item}
                onClick={() => {
                  handleNavClick(item);
                  setMobileMenuOpen(false);
                }}
                className={`text-left text-2xl py-2 font-medium transition-colors ${
                  activeTab === item ? 'text-[#0066FF] font-semibold' : 'text-black hover:text-[#0066FF]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="pt-6 border-t border-gray-100 flex flex-col gap-3">
            <p className="text-xs text-gray-500">Atmospheric comics, available worldwide.</p>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleOrderSample();
              }}
              className="w-full bg-[#0066FF] text-white text-base font-medium py-3.5 rounded-full shadow-md text-center active:scale-95 transition-all cursor-pointer"
            >
              Order a free sample
            </button>
          </div>
        </div>
      )}

      {/* Main Hero Section */}
      <section id="hero" className="relative w-full overflow-hidden h-screen bg-transparent" style={{ height: '100dvh' }}>
        {/* Subtle background comic grid overlay without dark gradient */}
        <div className="absolute inset-0 z-15 pointer-events-none">
          <div className="absolute inset-0 opacity-[0.05] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />
        </div>

        {/* Content Layer (z-50) */}
        {/* Centered Heading */}
        <div className="absolute top-[12%] sm:top-[16%] left-0 right-0 text-center px-4 z-50 pointer-events-none select-none">
          <span
            className="block font-playfair italic font-normal text-4xl sm:text-7xl md:text-8xl text-white hero-anim hero-reveal"
            style={{ letterSpacing: '-0.05em', animationDelay: '0.25s' }}
          >
            Atmospheric comics,
          </span>
          <span
            className="block font-normal text-4xl sm:text-7xl md:text-8xl text-white -mt-1 hero-anim hero-reveal"
            style={{ letterSpacing: '-0.08em', animationDelay: '0.42s' }}
          >
            available worldwide
          </span>
        </div>

        {/* Bottom-left paragraph */}
        <div
          className="hidden md:block absolute bottom-14 left-10 md:left-14 max-w-[260px] z-50 hero-anim hero-fade"
          style={{ animationDelay: '0.7s' }}
        >
          {/* Copy from Loco Studios design brief */}
          <p className="text-sm text-gray-200 leading-relaxed">
            Brave stories for every budget. Loco Studios makes and distributes
            atmospheric comic books in stores worldwide, designed for readers who
            want bold worlds without the premium price.
          </p>
        </div>

        {/* Bottom-right block */}
        <div
          className="absolute bottom-6 sm:bottom-20 md:bottom-24 left-5 right-5 sm:left-auto sm:right-10 md:right-14 max-w-full sm:max-w-[280px] flex flex-col items-start gap-3 sm:gap-5 z-50 hero-anim hero-fade"
          style={{ animationDelay: '0.85s' }}
        >
          {/* Copy from Loco Studios design brief */}
          <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
            Experience fresh, moody worlds in every issue. Order a free sample
            today and see why readers around the globe are choosing Loco Studios.
          </p>

          {/* Primary CTA button */}
          <button
            onClick={() => handleOrderSample()}
            className="bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-medium px-6 sm:px-7 py-3 rounded-full transition-all hover:scale-[1.03] active:scale-95 hover:shadow-lg hover:shadow-[#0066FF]/30 cursor-pointer flex items-center gap-2 group"
          >
            <span>Order a free sample</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>

      {/* About the Studio Section with PhysicsGlassCard */}
      <AboutStudio />

      {/* Why Loco Studios Bento Grid Section */}
      <WhyLocoSection onOrderSample={() => handleOrderSample()} />

      {/* Contact Request Section */}
      <ContactSection />

      {/* Loco Studios CTA and Footer Section (from Figma) */}
      <CtaFooterSection onOrderSample={() => handleOrderSample()} onNavClick={handleNavClick} />

      {/* Free Sample Modal */}
      {isSampleModalOpen && (
        <div 
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-gray-100 text-black overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={handleCloseModal}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {!emailSubmitted ? (
              <div className="flex flex-col gap-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0066FF] text-xs font-semibold mb-3">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Free Issue Sampler</span>
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight text-black">Get Your Free Loco Issue</h3>
                  <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                    Select an atmospheric issue below and we’ll send you an instant high-resolution digital edition + print sample pack info.
                  </p>
                </div>

                {/* Format Selector */}
                <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-2xl text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setSelectedFormat('digital')}
                    className={`py-2 rounded-xl transition-all cursor-pointer ${
                      selectedFormat === 'digital' ? 'bg-white text-black shadow-xs font-semibold' : 'text-gray-600 hover:text-black'
                    }`}
                  >
                    Digital Edition (PDF)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFormat('print')}
                    className={`py-2 rounded-xl transition-all cursor-pointer ${
                      selectedFormat === 'print' ? 'bg-white text-black shadow-xs font-semibold' : 'text-gray-600 hover:text-black'
                    }`}
                  >
                    Print Edition Voucher
                  </button>
                </div>

                {/* Comic Issue List */}
                <div className="flex flex-col gap-2.5 max-h-[200px] overflow-y-auto pr-1">
                  {sampleComics.map((comic) => (
                    <div
                      key={comic.id}
                      onClick={() => setSelectedComic(comic.title)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selectedComic === comic.title
                          ? 'border-[#0066FF] bg-blue-50/40 ring-1 ring-[#0066FF]'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-12 rounded-lg bg-gradient-to-br ${comic.coverBg} flex items-center justify-center text-white shrink-0 shadow-xs`}>
                          <BookOpen className="w-4 h-4 opacity-80" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-black">{comic.title}</span>
                            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                              {comic.pages}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{comic.desc}</p>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        selectedComic === comic.title ? 'bg-[#0066FF] border-[#0066FF] text-white' : 'border-gray-300'
                      }`}>
                        {selectedComic === comic.title && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Email Form */}
                <form onSubmit={handleSubmitSample} className="flex flex-col gap-3">
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Enter your email address"
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm text-black placeholder-gray-400 focus:outline-none focus:border-[#0066FF] focus:bg-white transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold py-3.5 rounded-2xl shadow-md transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Claim Free Issue</span>
                    <Send className="w-4 h-4" />
                  </button>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Instant delivery. No credit card required.</span>
                  </div>
                </form>
              </div>
            ) : (
              <div className="py-8 flex flex-col items-center text-center gap-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Check className="w-7 h-7 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-black">Sample Dispatched!</h3>
                  <p className="text-sm text-gray-600 mt-2 max-w-xs mx-auto">
                    We’ve sent <strong className="text-black">{selectedComic}</strong> ({selectedFormat === 'digital' ? 'Digital Edition' : 'Print Voucher'}) to <span className="text-[#0066FF] font-medium">{emailInput}</span>.
                  </p>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="mt-2 bg-black text-white text-sm font-semibold px-8 py-3 rounded-full hover:bg-gray-800 transition-all cursor-pointer"
                >
                  Return to Loco Studios
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


