import React, { useState } from 'react';
import { Sparkles, Check, Send } from 'lucide-react';

interface ContactSectionProps {
  onSuccess?: () => void;
}

export function ContactSection({ onSuccess }: ContactSectionProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    details: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (onSuccess) onSuccess();
  };

  return (
    <section
      id="contact"
      className="relative w-full bg-[#070707] text-white px-4 sm:px-6 md:px-10 lg:px-14 py-16 sm:py-20 md:py-24 border-t border-white/10 overflow-hidden"
    >
      {/* Background ambient lighting glow (bottom left yellow/olive ambient light) */}
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-[#99c916]/20 via-[#4d6b05]/10 to-transparent rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto w-full relative z-10">
        {/* Main Split Card Container */}
        <div className="rounded-[28px] sm:rounded-[36px] bg-[#141414] border border-white/10 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.6)] grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          
          {/* Left Column: Dark Side with 3D Comic Book */}
          <div className="lg:col-span-5 bg-[#121212] p-8 sm:p-10 md:p-12 flex flex-col justify-between relative overflow-hidden min-h-[380px] lg:min-h-auto border-b lg:border-b-0 lg:border-r border-white/10">
            {/* Ambient inner soft background glow */}
            <div className="absolute bottom-[-20%] left-[-20%] w-[320px] h-[320px] bg-[#b3e619]/15 rounded-full blur-3xl pointer-events-none" />

            {/* Title */}
            <div className="relative z-10">
              <h3 className="text-3xl sm:text-4xl md:text-[42px] font-normal tracking-tight font-playfair italic text-white leading-tight">
                Send a request
              </h3>
              <p className="text-sm text-white/60 mt-2 max-w-xs">
                Have a question about our issues, retail orders, or custom press runs? Reach out directly.
              </p>
            </div>

            {/* Center 3D Comic Book Graphic */}
            <div className="relative z-10 my-8 lg:my-0 flex items-center justify-center py-6 sm:py-10">
              <div className="relative group perspective-[1000px] cursor-pointer">
                {/* 3D Comic Book Container with gentle hover tilt and float */}
                <div className="w-[180px] sm:w-[210px] h-[250px] sm:h-[285px] relative rounded-lg transition-transform duration-700 ease-out transform-gpu rotate-y-[-18deg] rotate-x-[10deg] rotate-z-[-3deg] group-hover:rotate-y-[-8deg] group-hover:rotate-x-[4deg] group-hover:scale-105 shadow-[0_30px_60px_rgba(0,0,0,0.8)]">
                  
                  {/* Book Spine (3D Depth Effect) */}
                  <div className="absolute left-0 top-0 bottom-0 w-[14px] bg-gradient-to-r from-gray-900 via-black to-blue-950 rounded-l-md border-r border-white/10 -translate-x-[14px] origin-right rotate-y-[-90deg] flex items-center justify-center">
                    <span className="text-[8px] font-mono text-white/70 tracking-widest uppercase -rotate-90 whitespace-nowrap">
                      LOCO #01
                    </span>
                  </div>

                  {/* Book Pages Thickness Edge (Right) */}
                  <div className="absolute right-0 top-1 bottom-1 w-[12px] bg-gradient-to-r from-gray-200 via-gray-100 to-gray-300 rounded-r-xs translate-x-[11px] origin-left rotate-y-[90deg] flex flex-col justify-between py-1 border-y border-gray-400">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="h-[1px] w-full bg-gray-400/50" />
                    ))}
                  </div>

                  {/* Front Cover Card */}
                  <div className="absolute inset-0 rounded-lg overflow-hidden bg-gradient-to-br from-[#1e293b] via-[#0f172a] to-[#020617] border border-white/20 p-4 flex flex-col justify-between shadow-inner">
                    {/* Glossy reflection diagonal highlight */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none" />

                    {/* Top Cover Header */}
                    <div className="flex items-center justify-between border-b border-white/15 pb-2 relative z-10">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#d8f628]" />
                        <span className="text-[10px] font-mono tracking-widest text-[#d8f628] font-semibold uppercase">
                          ISSUE #01
                        </span>
                      </div>
                      <span className="text-[9px] text-white/60 font-mono">2026</span>
                    </div>

                    {/* Middle Graphic / Title */}
                    <div className="my-auto text-center relative z-10 py-2">
                      <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-tr from-[#d8f628] to-emerald-400 flex items-center justify-center shadow-lg mb-2 group-hover:scale-110 transition-transform">
                        <span className="text-black font-black text-xl font-playfair italic">L</span>
                      </div>
                      <h4 className="text-lg font-bold tracking-tight text-white font-playfair italic leading-tight">
                        Loco Studios
                      </h4>
                      <p className="text-[10px] text-white/70 tracking-wide mt-0.5 uppercase font-medium">
                        Atmospheric Edition
                      </p>
                    </div>

                    {/* Bottom Cover Footer */}
                    <div className="border-t border-white/15 pt-2 flex items-center justify-between text-[9px] text-white/60 font-mono relative z-10">
                      <span>SPECIAL PRESS</span>
                      <span className="text-[#d8f628]">FREE SAMPLE</span>
                    </div>
                  </div>
                </div>

                {/* Floating Shadow under the 3D book */}
                <div className="w-[160px] h-[18px] bg-black/80 rounded-full blur-md mx-auto mt-4 transform scale-x-110 group-hover:scale-x-95 transition-transform" />
              </div>
            </div>

            {/* Bottom Info line */}
            <div className="relative z-10 text-xs text-white/50 font-mono flex items-center justify-between pt-4 border-t border-white/10">
              <span>Direct Response · 24h</span>
              <span className="text-[#d8f628]">Loco Studios</span>
            </div>
          </div>

          {/* Right Column: Clean White Form Panel */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 md:p-12 text-gray-900 flex flex-col justify-center">
            {submitted ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-[#d8f628] text-black flex items-center justify-center mb-5 shadow-lg animate-bounce">
                  <Check className="w-8 h-8 stroke-[2.5]" />
                </div>
                <h4 className="text-2xl font-semibold text-black mb-2">Request Received!</h4>
                <p className="text-sm text-gray-600 max-w-md mb-6 leading-relaxed">
                  Thank you for reaching out to Loco Studios. A team member will review your details and respond shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-semibold text-black underline underline-offset-4 hover:text-gray-700 cursor-pointer"
                >
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Your full name */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Your full name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="John Smith"
                    className="w-full bg-[#f4f4f6] border border-transparent focus:border-black/20 focus:bg-white text-gray-900 text-sm rounded-xl px-4 py-3 outline-none transition-all placeholder:text-gray-400"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@yourcompany.com"
                    className="w-full bg-[#f4f4f6] border border-transparent focus:border-black/20 focus:bg-white text-gray-900 text-sm rounded-xl px-4 py-3 outline-none transition-all placeholder:text-gray-400"
                  />
                </div>

                {/* Phone number */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1"
                    className="w-full bg-[#f4f4f6] border border-transparent focus:border-black/20 focus:bg-white text-gray-900 text-sm rounded-xl px-4 py-3 outline-none transition-all placeholder:text-gray-400"
                  />
                </div>

                {/* Details */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">
                    Details
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    placeholder="Provide us with further details"
                    className="w-full bg-[#f4f4f6] border border-transparent focus:border-black/20 focus:bg-white text-gray-900 text-sm rounded-xl px-4 py-3 outline-none transition-all placeholder:text-gray-400 resize-none"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full bg-[#d8f628] hover:bg-[#cced1d] text-black font-semibold text-sm py-3.5 px-6 rounded-xl transition-all shadow-md active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <span>Send a request</span>
                  <Send className="w-4 h-4 text-black" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
