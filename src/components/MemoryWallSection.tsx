"use client";

import React, { useState } from "react";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { Plus, X, Check } from "lucide-react";

export function MemoryWallSection() {
  const { memories, lang } = useKhaadyam();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [memoryText, setMemoryText] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorCity, setAuthorCity] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const closeModal = () => {
    setIsModalOpen(false);
    setSubmitted(false);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quote: memoryText, author: authorName, city: authorCity }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      setSubmitted(true);
      setMemoryText("");
      setAuthorName("");
      setAuthorCity("");
    } catch (problem) {
      setError(problem instanceof Error && problem.message ? problem.message : "Could not send. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const cardItems = memories.map((m) => ({ quote: m.quote, name: m.author, title: m.city }));

  return (
    <section
      id="memory-wall"
      className="w-full pt-14 pb-10 md:pt-16 md:pb-12 bg-[#FAF9F5] border-b border-[#D9CFBF]/70 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 mb-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#D9CFBF]/70">
          <div className="flex flex-col gap-2 max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#5F252D]">
              {lang === "kn" ? "ಗ್ರಾಹಕರ ಧ್ವನಿ" : "Voices From Our Tables"}
            </span>
            <h2 className="font-serif-brand text-3xl md:text-4xl text-[#1D1A17] font-normal">
              {lang === "kn"
                ? "ನೆನಪಿನ ಗೋಡೆ: ಗ್ರಾಹಕರ ನೆನಪುಗಳು"
                : "The memory wall: one line from each customer."}
            </h2>
            <p className="text-sm md:text-base text-[#5A5048] leading-relaxed">
              {lang === "kn"
                ? "ನಿಮ್ಮ ಅಜ್ಜ-ಅಜ್ಜಿಯ ಮನೆಯ ಊಟದ ರುಚಿ ಹೇಗಿತ್ತು? ನಿಮ್ಮ ಬಾಲ್ಯದ ಒಂದು ಸಾಲಿನ ನೆನಪನ್ನು ಹಂಚಿಕೊಳ್ಳಿ."
                : "What did it taste like at your grandparents' dining table? Share a single sentence of childhood nostalgia."}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-1.5 self-start md:self-end shrink-0">
            {/* Add Memory Button */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#5F252D] hover:bg-[#461920] text-[#F4EFE6] px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-smooth shadow-sm cursor-pointer flex items-center gap-2 group"
            >
              <Plus className="w-4 h-4 text-[#F4EFE6] group-hover:rotate-90 transition-transform duration-200" />
              <span>
                {lang === "kn"
                  ? "ನೆನಪು ಸೇರಿಸಿ"
                  : "Add your memory"}
              </span>
            </button>
            <span className="text-[11px] text-[#7A6E63] font-normal">
              {lang === "kn" ? "ಕೇವಲ ೩೦ ಸೆಕೆಂಡುಗಳು ಬೇಕಾಗುತ್ತವೆ" : "Takes 30 seconds to share your story"}
            </span>
          </div>
        </div>
      </div>

      {/* Infinite Moving Cards Carousel with Edge Fade Mask */}
      <div className="w-full flex items-center justify-center">
        {cardItems.length > 0 ? (
          <InfiniteMovingCards items={cardItems} direction="left" speed="normal" pauseOnHover={true} className="w-full" />
        ) : (
          <p className="font-serif-brand text-xl text-[#5A5048] text-center px-6 py-6">
            {lang === "kn" ? "ಮೊದಲ ನೆನಪು ನಿಮ್ಮದಾಗಲಿ." : "Be the first to leave a memory here."}
          </p>
        )}
      </div>

      {/* Interactive Modal to Submit Memory */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#FAF9F5] border border-[#D9CFBF] w-full max-w-lg rounded-3xl p-6 md:p-8 flex flex-col gap-6 relative shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              onClick={closeModal}
              aria-label="Close"
              className="absolute top-5 right-5 p-2 rounded-full bg-[#E9DFCE] text-[#1D1A17] hover:bg-[#5F252D] hover:text-[#F4EFE6] transition-smooth cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#5F252D]/10 text-[#5F252D] text-[10px] font-semibold uppercase tracking-wider mb-2">
                {lang === "kn" ? "ಸಮುದಾಯದ ನೆನಪು · ಕೇವಲ ೩೦ ಸೆಕೆಂಡುಗಳು" : "Community Voices · Takes 30 seconds"}
              </div>
              <h3 className="font-serif-brand text-2xl text-[#1D1A17]">
                {lang === "kn" ? "ಗೋಡೆಗೆ ನಿಮ್ಮ ನೆನಪನ್ನು ಸೇರಿಸಿ" : "Add your memory"}
              </h3>
              <p className="text-xs text-[#5A5048] mt-1 leading-relaxed">
                {lang === "kn"
                  ? "ಅಜ್ಜ-ಅಜ್ಜಿಯ ಮನೆಯ ಊಟದ ರುಚಿ ನೆನಪಿಸಿಕೊಳ್ಳಿ. ನಿಮ್ಮ ಬಾಲ್ಯದ ಒಂದು ಸಾಲಿನ ನೆನಪನ್ನು ಹಂಚಿಕೊಳ್ಳಿ:"
                  : "What did it taste like at your grandparents' dining table? Share a single sentence of childhood nostalgia:"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#1D1A17]">
                  {lang === "kn" ? "ನಿಮ್ಮ ನೆನಪು, ಒಂದೇ ಸಾಲಿನಲ್ಲಿ:" : "Your memory, in one line:"}
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  maxLength={300}
                  value={memoryText}
                  onChange={(e) => setMemoryText(e.target.value)}
                  placeholder={
                    lang === "kn"
                      ? "ಉದಾ: ಮಳೆಗಾಲದಲ್ಲಿ ಬಿಸಿ ಅನ್ನಕ್ಕೆ ಗುರೆಳ್ಳು ಪುಡಿ, ತಾಜಾ ಬೆಣ್ಣೆ ಹಾಕಿ ತಿಂದ ಅದೇ ಅಮೃತ ರುಚಿ."
                      : "e.g. Eating hot rice with Gurellu pudi and fresh churned white butter while listening to the rain on the tiles."
                  }
                  className="w-full p-3 bg-white border border-[#D9CFBF] rounded-xl text-xs text-[#1D1A17] focus:outline-hidden focus:border-[#5F252D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#1D1A17]">
                    {lang === "kn" ? "ನಿಮ್ಮ ಹೆಸರು:" : "Your Name:"}
                  </label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Ramesh K."
                    className="w-full p-2.5 bg-white border border-[#D9CFBF] rounded-xl text-xs text-[#1D1A17] focus:outline-hidden focus:border-[#5F252D]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#1D1A17]">
                    {lang === "kn" ? "ಊರು:" : "City:"}
                  </label>
                  <input
                    type="text"
                    value={authorCity}
                    onChange={(e) => setAuthorCity(e.target.value)}
                    placeholder="e.g. Bengaluru, Mysuru"
                    className="w-full p-2.5 bg-white border border-[#D9CFBF] rounded-xl text-xs text-[#1D1A17] focus:outline-hidden focus:border-[#5F252D]"
                  />
                </div>
              </div>

              {error && <p role="alert" className="text-xs text-[#B45431] font-semibold">{error}</p>}
              {submitted ? (
                <div className="bg-[#506D41] text-white p-3 rounded-xl text-center text-xs font-semibold flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>
                    {lang === "kn" ? "ಧನ್ಯವಾದ! ಓದಿದ ನಂತರ ಪ್ರಕಟಿಸುತ್ತೇವೆ." : "Thank you! We will read it and then add it to the wall."}
                  </span>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={sending}
                  className="bg-[#5F252D] hover:bg-[#461920] text-[#F4EFE6] py-3.5 rounded-full text-xs font-semibold transition-smooth shadow-md cursor-pointer mt-2"
                >
                  {lang === "kn" ? "ನೆನಪು ಕಳುಹಿಸಿ" : "Send your memory"}
                </button>
              )}

              <p className="text-[11px] text-center text-[#6B6157]">
                {lang === "kn"
                  ? "ಪ್ರತಿಯೊಂದು ನೆನಪನ್ನೂ ಪ್ರೀತಿಯಿಂದ ಓದಿ ಪ್ರಕಟಿಸುತ್ತೇವೆ."
                  : "We read each one first with love before it appears here."}
              </p>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
