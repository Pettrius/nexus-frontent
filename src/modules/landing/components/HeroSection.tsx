import React, { useEffect, useRef, useState } from 'react';
import { 
  Sparkles, 
  BrainCircuit, 
  ArrowRight,
  Terminal,
  Bot,
  ChevronDown,
  ShieldCheck,
  Layers,
  Zap
} from 'lucide-react';
import { HERO_INSIGHTS } from '../data/heroInsights';

interface HeroSectionProps {
  onOpenContact: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenContact }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeInsightIndex, setActiveInsightIndex] = useState(0);
  const [displayedFinding, setDisplayedFinding] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  const currentInsight = HERO_INSIGHTS[activeInsightIndex];

  // Scroll to next section
  const scrollToNextSection = () => {
    const el = document.getElementById('inteligencia-artificial');
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Typewriter effect for the AI answer
  useEffect(() => {
    const fullText = currentInsight.finding;
    setDisplayedFinding('');
    setIsTyping(true);

    let charIndex = 0;
    const typeSpeed = 22; // ms per character

    const typingInterval = setInterval(() => {
      if (charIndex < fullText.length) {
        setDisplayedFinding(fullText.slice(0, charIndex + 1));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setIsTyping(false);
      }
    }, typeSpeed);

    return () => clearInterval(typingInterval);
  }, [activeInsightIndex, currentInsight.finding]);

  // Rotate to next insight 4.5 seconds AFTER typing finishes
  useEffect(() => {
    if (isTyping) return;

    const pauseTimer = setTimeout(() => {
      setActiveInsightIndex((prev) => (prev + 1) % HERO_INSIGHTS.length);
    }, 4500);

    return () => clearTimeout(pauseTimer);
  }, [isTyping]);

  // Canvas Interactive Neural / Particle Network Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    const mouse = { x: -1000, y: -1000, radius: 140 };
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    const particleCount = Math.min(Math.floor((width * height) / 18000), 55);
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        radius: Math.random() * 2 + 1.2,
        baseAlpha: Math.random() * 0.45 + 0.25,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const dotColor = isDark ? 'rgba(56, 189, 248, ' : 'rgba(0, 43, 91, ';
      const lineColor = isDark ? 'rgba(56, 189, 248, ' : 'rgba(66, 125, 157, ';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius && dist > 0) {
          const force = (mouse.radius - dist) / mouse.radius;
          p.x -= (dx / dist) * force * 2;
          p.y -= (dy / dist) * force * 2;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${dotColor}${p.baseAlpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist2 = Math.hypot(p.x - p2.x, p.y - p2.y);
          const maxDist = 120;

          if (dist2 < maxDist) {
            const alpha = (1 - dist2 / maxDist) * (isDark ? 0.25 : 0.15);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `${lineColor}${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative w-full min-h-[calc(100vh-80px)] flex flex-col items-center justify-between overflow-hidden px-4 sm:px-8 pt-24 sm:pt-28 pb-8 sm:pb-12 select-none"
    >
      {/* Interactive Neural Canvas Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-auto z-0"
        title="Rede neural interativa"
      />

      {/* Atmospheric Radial Glow behind Hero */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[680px] sm:h-[680px] bg-gradient-to-tr from-sky-500/15 via-[#427D9D]/10 to-[#002B5B]/15 dark:from-sky-500/20 dark:via-[#00C2FF]/10 dark:to-primary-600/20 rounded-full blur-3xl pointer-events-none z-0" />

      {/* TOP: Official Institutional Logos */}
      <div className="relative z-10 w-full max-w-5xl flex items-center justify-center sm:justify-start pt-1 pb-2">
        <div className="flex items-center gap-2.5 sm:gap-3.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl bg-white/80 dark:bg-[#00244D]/80 backdrop-blur-md border border-primary-600/10 dark:border-white/10 shadow-sm shrink-0">
          <img
            src="/fetin-logo.png"
            alt="FETIN"
            className="h-5 sm:h-7 w-auto object-contain brightness-0 dark:brightness-100 opacity-90 drop-shadow-sm shrink-0"
          />
          <div className="h-3.5 sm:h-4 w-px bg-primary-600/20 dark:bg-white/20" />
          <img
            src="/inatel-logo.png"
            alt="Inatel"
            className="h-3.5 sm:h-5 w-auto object-contain brightness-0 dark:brightness-100 opacity-90 drop-shadow-sm shrink-0"
          />
          <div className="h-3.5 sm:h-4 w-px bg-primary-600/20 dark:bg-white/20 hidden sm:block" />
          <span className="text-[11px] sm:text-xs font-bold text-primary-700 dark:text-sky-300 hidden sm:inline">
            Inovação Tecnológica Inatel &amp; FETIN
          </span>
        </div>
      </div>

      {/* CENTER SECTION: Orbital Brand Core, Title & Live Prompt Simulator */}
      <div className="relative z-10 flex flex-col items-center text-center my-auto py-2 sm:py-4 max-w-4xl w-full">
        {/* Animated Brand Pulsing Hub */}
        <div className="relative flex items-center justify-center mb-3 sm:mb-5">
          <div className="absolute w-24 h-24 sm:w-40 sm:h-40 rounded-full border border-sky-400/20 dark:border-sky-400/30 animate-ping opacity-25" />
          <div className="absolute w-20 h-20 sm:w-32 sm:h-32 rounded-full border border-secondary-500/30 dark:border-sky-300/40 animate-pulse" />
          <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-primary-600/30 via-sky-500/25 to-secondary-500/30 blur-xl opacity-70 dark:opacity-90" />

          {/* Core App Icon */}
          <div className="relative flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#002B5B] via-[#003875] to-[#38BDF8] shadow-2xl shadow-sky-500/30 border border-white/25 shrink-0">
            <svg
              className="w-7 h-7 sm:w-10 sm:h-10 text-white drop-shadow-md"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/>
              <path d="M9 13a4.5 4.5 0 0 0 3-4"/>
              <path d="M12 13h4"/>
              <path d="M12 18h6a2 2 0 0 1 2 2v1"/>
              <path d="M12 8h8"/>
              <path d="M16 8V5a2 2 0 0 1 2-2"/>
              <circle cx="16" cy="13" r="1.2" fill="#38BDF8" stroke="#38BDF8"/>
              <circle cx="20" cy="8" r="1.2" fill="#38BDF8" stroke="#38BDF8"/>
            </svg>
          </div>
        </div>

        {/* Project Title */}
        <h1 className="text-3xl sm:text-6xl font-black tracking-tight text-primary-900 dark:text-white leading-[1.08]">
          Intelli<span className="bg-gradient-to-r from-secondary-500 via-sky-400 to-tertiary-500 bg-clip-text text-transparent">Data</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-1.5 sm:mt-2 text-xs sm:text-lg text-neutral-600 dark:text-neutral-300 font-medium max-w-2xl leading-relaxed">
          Gestão Comercial &amp; Inteligência Artificial para Pequenas e Médias Empresas
        </p>

        {/* PROMPT & LIVE TYPEWRITER RESPONSE CARD */}
        <div className="mt-4 sm:mt-6 w-full max-w-2xl">
          <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl glass-card border border-primary-600/15 dark:border-sky-500/30 shadow-2xl bg-white/80 dark:bg-[#00244D]/85 transition-all duration-500">
            {/* Header: Category and Metric Tag */}
            <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300">
                  <BrainCircuit className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-pulse" />
                </div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-primary-900 dark:text-white">
                  {currentInsight.category}
                </span>
              </div>

              {/* Metric Pill */}
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-sky-500/10 dark:bg-sky-400/20 border border-sky-500/20 text-sky-700 dark:text-sky-200">
                <span className="text-xs font-bold font-mono">{currentInsight.metric}</span>
                <span className="text-[10px] opacity-75 hidden sm:inline">{currentInsight.metricLabel}</span>
              </div>
            </div>

            {/* The Prompt */}
            <div className="mb-2.5 sm:mb-3 text-left p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-primary-600/5 dark:bg-white/5 border border-primary-600/10 dark:border-white/10">
              <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 mb-1">
                <Terminal className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider">
                  Pergunta do Gestor
                </span>
              </div>
              <p className="text-sm sm:text-lg font-semibold text-primary-900 dark:text-white leading-snug">
                &ldquo;{currentInsight.query}&rdquo;
              </p>
            </div>

            {/* The AI Answer with Typewriter Effect */}
            <div className="text-left p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-sky-500/5 dark:bg-[#001C3E]/80 border border-sky-500/20 dark:border-sky-500/30">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-1.5">
                <Bot className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  Resposta da IA
                </span>
              </div>
              
              <p className="text-xs sm:text-base text-primary-900 dark:text-neutral-100 font-medium leading-relaxed min-h-[44px] sm:min-h-[48px]">
                {displayedFinding}
                {isTyping && (
                  <span className="inline-block w-1.5 sm:w-2 h-3.5 sm:h-4 ml-1 bg-sky-500 dark:bg-sky-400 animate-pulse align-middle" />
                )}
              </p>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center justify-center gap-1.5 mt-3 sm:mt-4 pt-2 sm:pt-3 border-t border-primary-600/10 dark:border-white/10">
              {HERO_INSIGHTS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveInsightIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeInsightIndex
                      ? 'w-6 sm:w-7 bg-sky-500'
                      : 'w-2 bg-neutral-300 dark:bg-neutral-600 hover:bg-neutral-400'
                  }`}
                  aria-label={`Ver insight ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* PRIMARY CALLS TO ACTION & TRUST BADGES */}
        <div className="mt-5 sm:mt-6 flex flex-col items-center gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <button
              onClick={onOpenContact}
              className="group relative inline-flex items-center justify-center gap-2.5 sm:gap-3 px-6 sm:px-8 py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 via-secondary-500 to-sky-500 hover:from-primary-700 hover:to-sky-600 text-white font-bold text-sm sm:text-base shadow-xl shadow-sky-500/25 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span>Falar com Consultor</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={scrollToNextSection}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-3.5 rounded-2xl bg-white/80 dark:bg-[#00244D]/80 backdrop-blur-md border border-primary-600/15 dark:border-white/15 hover:border-sky-500/50 text-primary-900 dark:text-white font-bold text-sm transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-sky-500" />
              <span>Ver Recursos do Sistema</span>
            </button>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 pt-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Multi-Tenant Isolado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-sky-500" />
              <span>Integração Total de Módulos</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Setup Instantâneo</span>
            </div>
          </div>
        </div>

        {/* Scroll Down Button */}
        <div className="pt-6 sm:pt-8 flex justify-center">
          <button
            type="button"
            onClick={scrollToNextSection}
            aria-label="Rolar para a próxima seção"
            className="w-10 h-10 rounded-full shadow-lg border flex items-center justify-center bg-white/80 dark:bg-[#00244D]/80 text-primary-900 dark:text-white border-primary-600/15 dark:border-white/15 hover:border-sky-500 hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronDown className="w-5 h-5 animate-bounce text-sky-500" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
