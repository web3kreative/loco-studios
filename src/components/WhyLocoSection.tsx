import React from 'react';
import {
  ArrowRight,
  Sparkles,
  Figma,
  Framer,
  Palette,
  PenTool,
  Layers,
  Type,
  Aperture,
  Chrome,
  Camera,
  Brush,
  Box,
  Wand2,
  Globe,
  Mail,
  MessageSquareQuote,
} from 'lucide-react';
import { PhysicsGlassCard } from './PhysicsGlassCard';
import leftCardVideo from '../../assets/background video.mp4';
import topRightImage from '../../assets/Remove_text_change_orientation_2K_202608010815.jpeg';

interface WhyLocoSectionProps {
  onOrderSample: () => void;
}

export function WhyLocoSection({ onOrderSample }: WhyLocoSectionProps) {
  const row1Icons = [
    { Icon: Figma, name: 'Figma' },
    { Icon: Framer, name: 'Framer' },
    { Icon: Palette, name: 'Palette' },
    { Icon: PenTool, name: 'PenTool' },
    { Icon: Layers, name: 'Layers' },
    { Icon: Type, name: 'Type' },
  ];

  const row2Icons = [
    { Icon: Aperture, name: 'Aperture' },
    { Icon: Chrome, name: 'Chrome' },
    { Icon: Camera, name: 'Camera' },
    { Icon: Brush, name: 'Brush' },
    { Icon: Box, name: 'Box' },
    { Icon: Wand2, name: 'Wand2' },
  ];

  const milestones = [
    { year: '2024 – Present', detail: 'Worldwide Store & Online Distribution' },
    { year: '2021 – 2023', detail: 'Atmospheric Panel Pacing & Design' },
    { year: '2019 – 2021', detail: 'Indie Comic Publishing Network' },
  ];

  const videoPlaceholder =
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260507_150203_44a5bd32-516a-47ce-a077-8acbf9aa8991.mp4';

  return (
    <section
      id="why-loco"
      className="relative w-full bg-[#0a0a0a] text-white px-6 sm:px-10 md:px-14 lg:px-20 py-24 sm:py-28 md:py-32 flex flex-col justify-center min-h-screen border-t border-white/10 overflow-hidden"
    >
      {/* Dark Ambient Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-black/40 to-[#0a0a0a] pointer-events-none" />

      <div className="max-w-[1400px] mx-auto w-full relative z-10">
        {/* Top Header Row - Heading, Subheading & Action CTA (Applied z-index +3 / z-30) */}
        <div className="relative z-30 flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-white/15">
          <div className="max-w-3xl">
            <h2 className="font-playfair text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-normal tracking-[-0.03em] leading-[1.12]">
              Why readers choose Loco Studios
            </h2>
            <p className="text-gray-300 text-base sm:text-lg md:text-xl font-normal leading-relaxed mt-4 max-w-2xl">
              We create atmospheric, indie comic books for readers across the globe. Bold visual systems, brave stories, and accessible pricing that respects your budget.
            </p>
          </div>

          <button
            onClick={onOrderSample}
            className="self-start md:self-auto bg-white/10 hover:bg-white/20 border border-white/25 text-white text-base font-semibold px-8 py-4 rounded-[150px] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] active:scale-95 shadow-xl flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <span>Order a free sample</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Bento Grid Layout - Outer Card Padding p-0 for flush video edges */}
        <div className="mt-14 sm:mt-18 grid grid-cols-1 lg:grid-cols-12 gap-3 relative z-10">
          
          {/* Left Column (Tall Card with Full Video Container - lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col">
            <PhysicsGlassCard className="w-full h-full shadow-2xl p-0 flex flex-col justify-between relative overflow-hidden rounded-[2.5rem] group">
              {/* Direct 100% Video Background Container */}
              <video
                className="absolute inset-0 h-full w-full object-cover opacity-100 pointer-events-none z-0"
                autoPlay
                loop
                muted
                playsInline
              >
                <source src={leftCardVideo} type="video/mp4" />
                <source src="/assets/background video.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-black/20 z-0 pointer-events-none" />

              {/* Inner Content Padding Container */}
              <div className="relative z-10 p-8 sm:p-10 md:p-12 flex flex-col justify-between h-full gap-8">
                {/* Top Floating Badge */}
                <div className="flex items-center justify-center">
                  <span className="px-6 py-2.5 rounded-full bg-black/60 backdrop-blur-xl text-xs sm:text-sm font-medium text-white tracking-wide shadow-lg flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span>Global Impact & Release</span>
                  </span>
                </div>

                {/* Center Hero Metric */}
                <div className="my-auto py-16 flex flex-col items-center justify-center text-center">
                  <span className="text-7xl sm:text-8xl lg:text-[96px] font-light tracking-tight text-white drop-shadow-2xl font-playfair italic leading-none">
                    10K+
                  </span>
                  <span className="text-base sm:text-lg text-white font-medium mt-4 drop-shadow-md">
                    Issues in readers’ hands worldwide
                  </span>
                </div>

                {/* Bottom Milestone Glass Rows */}
                <div className="flex flex-col gap-3 mt-auto">
                  {milestones.map((item, i) => (
                    <div
                      key={i}
                      className="p-4 sm:p-4.5 rounded-2xl bg-black/70 backdrop-blur-md flex items-center justify-between text-xs sm:text-sm transition-all hover:bg-black/90 shadow-md"
                    >
                      <span className="font-semibold text-white">{item.year}</span>
                      <span className="text-gray-200 text-right font-normal">{item.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </PhysicsGlassCard>
          </div>

          {/* Right Column (Stacked Bento Grid - lg:col-span-7) */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            
            {/* Top Wide Card (Tools Ticker with Full Video Container) */}
            <PhysicsGlassCard className="w-full shadow-2xl p-0 flex flex-col justify-between relative overflow-hidden rounded-[2.5rem]">
              {/* Direct 100% Image Background Container */}
              <img
                className="absolute inset-0 h-full w-full object-cover opacity-100 pointer-events-none z-0"
                src={topRightImage}
                alt="Production Stack Background"
              />
              <div className="absolute inset-0 bg-black/20 z-0 pointer-events-none" />

              {/* Inner Content Padding Container */}
              <div className="relative z-10 p-8 sm:p-10 md:p-12 flex flex-col justify-between h-full gap-8">
                {/* Top Label */}
                <div className="flex items-center justify-center">
                  <span className="px-6 py-2.5 rounded-full bg-black/60 backdrop-blur-xl text-xs sm:text-sm font-medium text-white tracking-wide shadow-lg flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span>Production & Art Stack</span>
                  </span>
                </div>

                {/* Marquee Ticker Rows Moving Left & Right */}
                <div className="flex flex-col gap-4 py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] overflow-hidden">
                  {/* Row 1 - Left Moving Ticker */}
                  <div className="flex w-max gap-4 animate-marquee-left">
                    {[...row1Icons, ...row1Icons, ...row1Icons].map((item, idx) => (
                      <div
                        key={`r1-${idx}`}
                        className="h-16 w-16 sm:h-18 sm:w-18 rounded-2xl bg-black/60 backdrop-blur-xl shrink-0 flex items-center justify-center text-white hover:bg-black/85 transition-all shadow-md group"
                        title={item.name}
                      >
                        <item.Icon className="h-7 w-7 stroke-[1.5] group-hover:scale-110 transition-transform" />
                      </div>
                    ))}
                  </div>

                  {/* Row 2 - Right Moving Ticker */}
                  <div className="flex w-max gap-4 animate-marquee-right">
                    {[...row2Icons, ...row2Icons, ...row2Icons].map((item, idx) => (
                      <div
                        key={`r2-${idx}`}
                        className="h-16 w-16 sm:h-18 sm:w-18 rounded-2xl bg-black/60 backdrop-blur-xl shrink-0 flex items-center justify-center text-white hover:bg-black/85 transition-all shadow-md group"
                        title={item.name}
                      >
                        <item.Icon className="h-7 w-7 stroke-[1.5] group-hover:scale-110 transition-transform" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </PhysicsGlassCard>

            {/* Bottom Split Row (2 Side-by-Side Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              {/* Bottom-Left Card (Partner Voice - Plain White Background with Black Text) */}
              <PhysicsGlassCard className="w-full h-full bg-white shadow-2xl p-0 flex flex-col justify-between relative overflow-hidden rounded-[2.5rem]">
                {/* Inner Content Padding Container */}
                <div className="relative z-10 p-8 sm:p-10 flex flex-col justify-between h-full gap-6">
                  <div className="flex items-center justify-between">
                    <span className="px-4 py-1.5 rounded-full bg-gray-100 border border-gray-200 text-xs font-semibold text-gray-900 shadow-sm">
                      Partner Voice
                    </span>
                    <MessageSquareQuote className="w-6 h-6 text-gray-900" />
                  </div>

                  <p className="text-sm sm:text-base text-gray-900 font-medium leading-relaxed mt-2">
                    "Loco Studios gives our shelves fresh energy. Bold art, brave stories, and accessible pricing that readers love."
                  </p>

                  <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-xs sm:text-sm">
                    <div>
                      <span className="font-bold text-gray-900 block">Jordan Ruiz</span>
                      <span className="text-gray-600 text-xs font-normal">Midtown Comics Manager</span>
                    </div>
                  </div>
                </div>
              </PhysicsGlassCard>

              {/* Bottom-Right Card (Contact & Reach - Plain White Background with Black Text) */}
              <PhysicsGlassCard className="w-full h-full bg-white shadow-2xl p-0 flex flex-col justify-between relative overflow-hidden rounded-[2.5rem]">
                {/* Inner Content Padding Container */}
                <div className="relative z-10 p-8 sm:p-10 flex flex-col justify-between h-full gap-6">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base sm:text-lg font-bold text-gray-900">Contact & Distribution</h4>
                    <button
                      onClick={onOrderSample}
                      className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:scale-105 hover:bg-gray-800 transition-transform cursor-pointer shrink-0 shadow-md"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="my-2">
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-normal">
                      Interested in carrying Loco Studios issues in your shop or ordering digital samplers?
                    </p>
                  </div>

                  {/* Footer Contact Pills */}
                  <div className="flex flex-col gap-2.5 pt-2 border-t border-gray-200">
                    <div className="flex items-center gap-3 text-xs text-gray-900 bg-gray-100 px-4 py-2.5 rounded-xl border border-gray-200/80 font-medium">
                      <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>hello@locostudios.com</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-900 bg-gray-100 px-3.5 py-2.5 rounded-xl border border-gray-200/80 font-medium">
                      <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Worldwide Distribution</span>
                    </div>
                  </div>
                </div>
              </PhysicsGlassCard>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
