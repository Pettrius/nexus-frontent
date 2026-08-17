import React, { useState, useEffect, useRef } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer';

interface TypewriterTextProps {
  /**
   * Texto completo a ser renderizado letra por letra
   */
  text: string;
  /**
   * Se true, executa a animação de digitação. Se false, exibe o texto imediatamente.
   */
  animate?: boolean;
  /**
   * Se true, renderiza formatação Markdown rica (tabelas, títulos, listas, negrito, etc.).
   */
  markdown?: boolean;
  /**
   * Velocidade base em milissegundos por caractere/chunk. Se omitido, adapta dinamicamente ao tamanho do texto.
   */
  speed?: number;
  /**
   * Se true, exibe um cursor piscante durante a digitação.
   */
  showCursor?: boolean;
  /**
   * Se true, clicar no componente revela todo o texto imediatamente.
   */
  skipOnClick?: boolean;
  /**
   * Callback disparado a cada caractere ou chunk digitado (ótimo para auto-scroll).
   */
  onTick?: () => void;
  /**
   * Callback disparado quando a digitação chega ao fim.
   */
  onComplete?: () => void;
  /**
   * Classes CSS adicionais.
   */
  className?: string;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  animate = true,
  markdown = true,
  speed,
  showCursor = true,
  skipOnClick = true,
  onTick,
  onComplete,
  className = '',
}) => {
  const [displayedLength, setDisplayedLength] = useState<number>(() =>
    animate ? 0 : text.length
  );
  const [isTyping, setIsTyping] = useState<boolean>(() => animate && text.length > 0);

  const onTickRef = useRef(onTick);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Cálculo inteligente de ritmo de digitação para produção (fluido e ágil)
  const totalLength = text.length;
  let calculatedSpeed = 12;
  let charsPerTick = 1;

  if (totalLength > 1200) {
    charsPerTick = 5;
    calculatedSpeed = 8;
  } else if (totalLength > 600) {
    charsPerTick = 3;
    calculatedSpeed = 10;
  } else if (totalLength > 200) {
    charsPerTick = 2;
    calculatedSpeed = 12;
  } else {
    charsPerTick = 1;
    calculatedSpeed = 14;
  }

  const effectiveSpeed = speed ?? calculatedSpeed;

  useEffect(() => {
    if (!animate) {
      setDisplayedLength(text.length);
      setIsTyping(false);
      return;
    }

    setDisplayedLength(0);
    setIsTyping(true);

    let currentIndex = 0;
    const interval = setInterval(() => {
      currentIndex += charsPerTick;
      if (currentIndex >= text.length) {
        currentIndex = text.length;
        setDisplayedLength(text.length);
        setIsTyping(false);
        clearInterval(interval);
        onCompleteRef.current?.();
      } else {
        setDisplayedLength(currentIndex);
      }
      onTickRef.current?.();
    }, effectiveSpeed);

    return () => {
      clearInterval(interval);
    };
  }, [text, animate, effectiveSpeed, charsPerTick]);

  const handleSkip = () => {
    if (skipOnClick && isTyping) {
      setDisplayedLength(text.length);
      setIsTyping(false);
      onCompleteRef.current?.();
      onTickRef.current?.();
    }
  };

  const displayText = text.slice(0, displayedLength);

  return (
    <div
      onClick={handleSkip}
      className={`relative ${skipOnClick && isTyping ? 'cursor-pointer select-none' : ''} ${className}`}
      title={isTyping && skipOnClick ? 'Clique para exibir todo o texto imediatamente' : undefined}
    >
      {markdown ? (
        <MarkdownRenderer content={displayText} />
      ) : (
        <span className="whitespace-pre-wrap">{displayText}</span>
      )}
      {isTyping && showCursor && (
        <span
          className="inline-block w-1.5 h-4 ml-0.5 bg-[#427D9D] align-middle rounded-xs animate-pulse opacity-90"
          aria-hidden="true"
        />
      )}
    </div>
  );
};
