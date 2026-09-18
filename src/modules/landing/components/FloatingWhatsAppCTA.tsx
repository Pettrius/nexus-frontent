import React from 'react';
import { MessageCircle } from 'lucide-react';

interface FloatingWhatsAppCTAProps {
  onOpenContact: () => void;
}

export const FloatingWhatsAppCTA: React.FC<FloatingWhatsAppCTAProps> = ({ onOpenContact }) => {
  return (
    <button
      type="button"
      onClick={onOpenContact}
      title="Falar com a equipe de vendas via WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#00C853] hover:bg-[#00B048] active:scale-95 text-white font-bold text-xs sm:text-sm shadow-xl shadow-emerald-950/30 transition-all duration-200 group cursor-pointer border border-emerald-400/40"
    >
      <span className="leading-none tracking-tight">Vendas por whatsapp</span>
      <div className="w-6 h-6 rounded-full bg-white text-[#00C853] flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
        <MessageCircle className="w-4 h-4 fill-[#00C853]" />
      </div>
    </button>
  );
};
