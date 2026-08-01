import React from 'react';
import { PhysicsGlassCard } from './PhysicsGlassCard';

interface AboutStudioProps {
  onOrderSample?: () => void;
}

export function AboutStudio({ onOrderSample }: AboutStudioProps) {
  const partnerLogos = [
    'Midtown Comics',
    'Global Distribution',
    'Webtoon',
    'Dark Horse',
    'Indie Press',
    'Comic Crate',
    'Comicology',
  ];

  return (
    <section
      id="about"
      className="relative w-full bg-transparent text-white overflow-hidden min-h-screen px-4 sm:px-6 md:px-10 py-16 sm:py-24 flex items-center justify-center"
    >

      <div className="relative z-20 mx-auto max-w-5xl w-full">
        {/* Single Centered Physics 3D Glass Card matching reference design */}
        <PhysicsGlassCard className="bg-black/40 border-white/20 backdrop-blur-2xl text-white shadow-[0_30px_70px_rgba(0,0,0,0.6)] p-8 sm:p-12 md:p-16 lg:p-20 flex flex-col items-center justify-center text-center relative overflow-hidden group">
          {/* Card Content Container */}
          <div className="relative z-10 flex flex-col items-center justify-center w-full">
            {/* Top Eyebrow Badge */}
            <span className="text-xs sm:text-sm text-white/70 tracking-[0.25em] uppercase font-medium font-playfair mb-8 block">
              About Us
            </span>

            {/* Main Editorial Narrative Text matching uploaded design */}
            <h2 className="font-playfair text-2xl sm:text-4xl md:text-5xl lg:text-[52px] font-normal leading-[1.25] sm:leading-[1.3] text-white max-w-4xl text-center tracking-[-0.01em] drop-shadow-md">
              We transform brave ideas into{' '}
              <span className="font-playfair italic font-normal text-white">atmospheric comic worlds</span>. Our innovative
              designs bring <span className="font-playfair italic font-normal text-white">wild imagination</span> back to
              modern readers. Experience the <span className="font-playfair italic font-normal text-white">craft</span>.
            </h2>

            {/* Secondary Paragraph Text */}
            <p className="mt-8 text-sm sm:text-base md:text-lg text-white/80 max-w-2xl font-normal leading-relaxed text-center drop-shadow-sm">
              Loco Studios produces and distributes original comic books designed for readers who value deep setting, mood, and character. Built for one-sitting reads that linger long after the final panel.
            </p>

            {/* Optional Call to Action Button */}
            {onOrderSample && (
              <button
                onClick={onOrderSample}
                className="mt-10 px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg cursor-pointer"
              >
                Order a free sample
              </button>
            )}

            {/* Bottom Partner Bar inside the Card matching reference design */}
            <div className="mt-12 sm:mt-16 pt-6 border-t border-white/15 w-full flex flex-wrap items-center justify-center gap-3 sm:gap-8 text-xs sm:text-sm text-white/60 font-mono tracking-wider select-none">
              {partnerLogos.map((logo, idx) => (
                <span key={idx} className="hover:text-white transition-colors cursor-default whitespace-nowrap px-2 py-1 bg-white/5 rounded-md sm:bg-transparent">
                  {logo}
                </span>
              ))}
            </div>
          </div>
        </PhysicsGlassCard>
      </div>
    </section>
  );
}
