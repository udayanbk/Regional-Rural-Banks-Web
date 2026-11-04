"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    id: 1,
    eyebrow: "FINANCIAL INCLUSION",
    title: "Empowering Rural India",
    description:
      "Bringing banking services closer to rural communities and creating opportunities for a financially inclusive India.",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=85",
    label: "Connecting communities. Enabling progress.",
  },
  {
    id: 2,
    eyebrow: "DIGITAL TRANSFORMATION",
    title: "Banking Beyond Boundaries",
    description:
      "Enabling modern banking operations through secure, efficient and technology-driven digital solutions.",
    image:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2000&q=85",
    label: "Technology for a stronger banking ecosystem.",
  },
  {
    id: 3,
    eyebrow: "EMPLOYEE EMPOWERMENT",
    title: "One Platform. Endless Possibilities.",
    description:
      "A unified platform designed to simplify workflows, improve collaboration and empower banking professionals.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2000&q=85",
    label: "Together, building a better tomorrow.",
  },
  {
    id: 4,
    eyebrow: "RURAL DEVELOPMENT",
    title: "Growing Together",
    description:
      "Supporting rural development, strengthening local communities and contributing to India's economic growth.",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=85",
    label: "Rooted in communities. Focused on growth.",
  },
];

export default function LoginShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeSlide = slides[activeIndex];

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + slides.length) % slides.length,
    );
  };

  useEffect(() => {
    const interval = window.setInterval(nextSlide, 5000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="relative flex h-screen min-h-[600px] w-full overflow-hidden bg-[#102b49] text-white">
      {/* Background carousel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlide.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${activeSlide.image}")` }}
          />

          {/* Image overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#071b32]/90 via-[#102b49]/55 to-[#102b49]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071b32]/80 via-transparent to-[#071b32]/20" />
        </motion.div>
      </AnimatePresence>

      {/* Branding */}
      <div className="absolute left-10 top-9 z-10 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 text-lg font-bold backdrop-blur-md">
          RRB
        </div>

        <div>
          <p className="text-sm font-semibold tracking-wide">
            REGIONAL RURAL BANKS
          </p>
          <p className="text-xs text-white/65">
            Unified Banking Platform
          </p>
        </div>
      </div>

      {/* Main slide content */}
      <div className="relative z-10 flex w-full flex-col justify-end px-10 pb-16 pt-32 xl:px-16 xl:pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="mb-5 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.18em] backdrop-blur-md">
              {activeSlide.eyebrow}
            </div>

            <h2 className="max-w-xl text-4xl font-bold leading-tight tracking-tight xl:text-6xl">
              {activeSlide.title}
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-white/85 xl:text-lg">
              {activeSlide.description}
            </p>

            <div className="mt-8 flex items-center gap-3 text-sm font-medium text-white/90">
              <span className="h-px w-10 bg-white/70" />
              {activeSlide.label}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel controls */}
        <div className="mt-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={activeIndex === index ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeIndex === index
                    ? "w-10 bg-white"
                    : "w-5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}

            <span className="ml-3 text-xs tracking-widest text-white/70">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(slides.length).padStart(2, "0")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition hover:bg-white/20"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition hover:bg-white/20"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom decorative line */}
      <div className="absolute bottom-0 left-0 h-1 w-full bg-white/10">
        <motion.div
          key={activeIndex}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 5, ease: "linear" }}
          className="h-full bg-white/70"
        />
      </div>
    </section>
  );
}