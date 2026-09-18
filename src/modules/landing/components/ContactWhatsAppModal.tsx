import React, { useState } from 'react';
import { X, CheckCircle2, MessageCircle, Send, ShieldCheck, Sparkles } from 'lucide-react';

interface ContactWhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactWhatsAppModal: React.FC<ContactWhatsAppModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [nome, setNome] = useState('');
  const [sobrenome, setSobrenome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [concordo, setConcordo] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 11) val = val.slice(0, 11);
    
    // Format mask: (99) 99999-9999
    if (val.length > 6) {
      val = `(${val.slice(0, 2)}) ${val.slice(2, 7)}-${val.slice(7)}`;
    } else if (val.length > 2) {
      val = `(${val.slice(0, 2)}) ${val.slice(2)}`;
    } else if (val.length > 0) {
      val = `(${val}`;
    }
    setWhatsapp(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!nome.trim()) {
      setErrorMsg('Por favor, informe seu Nome.');
      return;
    }
    if (!sobrenome.trim()) {
      setErrorMsg('Por favor, informe seu Sobrenome.');
      return;
    }
    if (!whatsapp.trim() || whatsapp.replace(/\D/g, '').length < 10) {
      setErrorMsg('Por favor, informe um número de WhatsApp válido com DDD.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Por favor, informe um e-mail corporativo válido.');
      return;
    }
    if (!concordo) {
      setErrorMsg('É necessário concordar com os termos para prosseguir.');
      return;
    }

    setIsSubmitted(true);
  };

  const handleOpenWhatsAppDirectly = () => {
    const rawNumber = '5511999998888'; // Número de atendimento IntelliData
    const msg = encodeURIComponent(
      `Olá! Meu nome é ${nome} ${sobrenome}. Tenho interesse em conhecer o ERP IntelliData para minha empresa. E-mail: ${email}`
    );
    window.open(`https://wa.me/${rawNumber}?text=${msg}`, '_blank');
    handleResetAndClose();
  };

  const handleResetAndClose = () => {
    setNome('');
    setSobrenome('');
    setWhatsapp('');
    setEmail('');
    setConcordo(false);
    setIsSubmitted(false);
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#001528]/70 backdrop-blur-sm transition-opacity"
        onClick={handleResetAndClose}
      />

      {/* Modal Container */}
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#00244D] text-[#002B5B] dark:text-white rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] border border-[#002B5B]/15 dark:border-white/15 overflow-hidden z-10 my-auto p-6 sm:p-10 transition-all animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleResetAndClose}
          className="absolute top-5 right-5 sm:top-7 sm:right-7 p-2 text-[#5E6878] dark:text-[#9BBEC8] hover:text-[#002B5B] dark:hover:text-white rounded-full hover:bg-[#002B5B]/5 dark:hover:bg-white/10 transition-colors"
          aria-label="Fechar"
        >
          <X className="w-6 h-6 stroke-[2.5]" />
        </button>

        {isSubmitted ? (
          /* Success Screen */
          <div className="py-8 text-center space-y-5 animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-500 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-[#002B5B] dark:text-white tracking-tight">
                Mensagem Recebida com Sucesso!
              </h3>
              <p className="text-sm text-[#5E6878] dark:text-[#9BBEC8] max-w-md mx-auto leading-relaxed">
                Obrigado, <strong className="text-[#002B5B] dark:text-white">{nome}</strong>! Um de nossos consultores especialistas em Inteligência de Dados entrará em contato via WhatsApp no número informado em instantes.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F7FA] dark:bg-[#001C3E] border border-[#002B5B]/10 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto text-left flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
              <span>
                Quer atendimento imediato? Você também pode iniciar o chat diretamente com a nossa equipe agora mesmo pelo WhatsApp Web.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={handleOpenWhatsAppDirectly}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-md transition-all active:scale-98"
              >
                <MessageCircle className="w-4 h-4" />
                Abrir WhatsApp Agora
              </button>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-6 py-3 rounded-full bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/15 text-[#002B5B] dark:text-white font-semibold text-sm transition-all"
              >
                Concluir
              </button>
            </div>
          </div>
        ) : (
          /* Form Screen */
          <form onSubmit={handleSubmit} className="space-y-6 pt-2">
            {/* Header matching image 1: CONTATO VIA WHATSAPP: */}
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-[#002B5B] dark:text-white">
                CONTATO VIA{' '}
                <span className="text-[#00C2FF] dark:text-[#38BDF8]">
                  WHATSAPP:
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-[#5E6878] dark:text-[#9BBEC8] mt-1.5">
                Preencha os campos abaixo e receba uma demonstração guiada do IntelliData ERP.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold text-center animate-in fade-in">
                {errorMsg}
              </div>
            )}

            {/* Inputs Container */}
            <div className="space-y-4">
              {/* Row 1: Nome* & Sobrenome* */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Nome*"
                    className="w-full h-12 px-5 rounded-full bg-white dark:bg-[#001C3E] border border-slate-300 dark:border-white/20 text-[#002B5B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:border-[#00C2FF] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#00C2FF]/20 transition-all"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={sobrenome}
                    onChange={(e) => setSobrenome(e.target.value)}
                    placeholder="Sobrenome*"
                    className="w-full h-12 px-5 rounded-full bg-white dark:bg-[#001C3E] border border-slate-300 dark:border-white/20 text-[#002B5B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:border-[#00C2FF] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#00C2FF]/20 transition-all"
                  />
                </div>
              </div>

              {/* Row 2: Seu número de WhatsApp com DDD * */}
              <div>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={handlePhoneChange}
                  placeholder="Seu número de WhatsApp com DDD *"
                  className="w-full h-12 px-5 rounded-full bg-white dark:bg-[#001C3E] border border-slate-300 dark:border-white/20 text-[#002B5B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:border-[#00C2FF] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#00C2FF]/20 transition-all"
                />
              </div>

              {/* Row 3: E-mail* */}
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-mail*"
                  className="w-full h-12 px-5 rounded-full bg-white dark:bg-[#001C3E] border border-slate-300 dark:border-white/20 text-[#002B5B] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:border-[#00C2FF] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#00C2FF]/20 transition-all"
                />
              </div>

              {/* Checkbox Consentimento */}
              <div className="pt-2 flex items-center justify-center gap-3">
                <input
                  type="checkbox"
                  id="consentimento"
                  checked={concordo}
                  onChange={(e) => setConcordo(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 dark:border-white/30 text-[#00C2FF] focus:ring-[#00C2FF] focus:ring-offset-0 cursor-pointer accent-[#00C2FF]"
                />
                <label
                  htmlFor="consentimento"
                  className="text-xs sm:text-sm text-[#2E3644] dark:text-slate-200 cursor-pointer select-none"
                >
                  Eu concordo em receber comunicações da IntelliData.
                </label>
              </div>

              {/* Privacy Disclaimer Text */}
              <p className="text-[11px] sm:text-xs text-[#5E6878] dark:text-[#9BBEC8] text-center leading-relaxed max-w-xl mx-auto pt-2">
                Você pode cancelar o recebimento dessas comunicações quando quiser. Para obter mais informações sobre esse cancelamento, nossas práticas de privacidade e nosso compromisso em proteger e respeitar sua privacidade, confira nossa{' '}
                <a
                  href="#politica-privacidade"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Política de Privacidade IntelliData: Seus dados estão 100% seguros sob conformidade com a LGPD.');
                  }}
                  className="font-bold text-[#6366F1] dark:text-sky-400 hover:underline"
                >
                  Política de Privacidade
                </a>
                .
              </p>
            </div>

            {/* Submit Button (Pill in vibrant cyan matching image 1) */}
            <div className="flex justify-center pt-2">
              <button
                type="submit"
                className="w-full sm:w-64 h-12 rounded-full bg-[#00C2FF] hover:bg-[#00AEF0] active:scale-98 text-white font-extrabold text-sm tracking-wider uppercase shadow-lg shadow-[#00C2FF]/35 transition-all flex items-center justify-center gap-2"
              >
                <span>ENVIAR</span>
                <Send className="w-4 h-4" />
              </button>
            </div>

            {/* Micro badge */}
            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Conexão criptografada e segura via SSL</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
