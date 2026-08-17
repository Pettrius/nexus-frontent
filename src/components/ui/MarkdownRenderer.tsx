import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  return (
    <div className={`prose-sm max-w-none text-[#2E3644] leading-relaxed break-words ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-base font-extrabold text-[#002B5B] mt-4 mb-2 first:mt-0 tracking-tight">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-extrabold text-[#002B5B] mt-3.5 mb-1.5 first:mt-0 tracking-tight">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xs font-bold text-[#002B5B] uppercase tracking-wider mt-3 mb-1.5 first:mt-0">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-xs font-bold text-[#002B5B] mt-2.5 mb-1">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="mb-2.5 last:mb-0 leading-relaxed text-sm">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-[#002B5B]">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-[#5E6878]">
              {children}
            </em>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-outside ml-4 mb-3 space-y-1 text-sm marker:text-[#427D9D]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside ml-4 mb-3 space-y-1 text-sm marker:font-bold marker:text-[#002B5B]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed text-sm">
              {children}
            </li>
          ),
          hr: () => (
            <hr className="my-3 border-t border-[#002B5B]/12" />
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-3 border-[#427D9D] pl-3 py-1 my-2 bg-[#427D9D]/5 text-[#2E3644] rounded-r-lg text-xs italic">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-xl border border-[#002B5B]/10 shadow-xs">
              <table className="min-w-full text-xs text-left divide-y divide-[#002B5B]/10">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#EDF1F6] text-[#002B5B] font-bold uppercase text-[10px]">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 font-bold">{children}</th>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-[#002B5B]/8 bg-white">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-[#F4F7FA] transition-colors">{children}</tr>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 text-[#2E3644]">{children}</td>
          ),
          code: ({ node, className, children, ...props }: any) => {
            const isInline = !props.inline && !String(children).includes('\n') && !className;
            if (isInline) {
              return (
                <code
                  className="bg-[#002B5B]/8 text-[#002B5B] px-1.5 py-0.5 rounded font-mono text-xs font-semibold"
                  {...props}
                >
                  {children}
                </code>
              );
            }
            return (
              <div className="my-2.5 rounded-xl overflow-hidden bg-[#1E293B] text-white p-3 font-mono text-xs shadow-xs">
                <code className="block overflow-x-auto whitespace-pre font-mono" {...props}>
                  {children}
                </code>
              </div>
            );
          },
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-[#427D9D] font-semibold underline hover:text-[#002B5B] transition-colors"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
