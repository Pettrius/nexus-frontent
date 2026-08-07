import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { aiService } from '../../services/aiService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import {
  Bot,
  Sparkles,
  Send,
  TrendingUp,
  AlertTriangle,
  Package,
  BrainCircuit,
  MessageSquare,
  Zap,
  Loader2,
} from 'lucide-react';
import { AIInsightsResponse, AISugestoesEstoqueResponse } from '../../types/ai';

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  model?: string;
  time: string;
}

export const AIAssistantPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'insights' | 'estoque'>('chat');
  const [prompt, setPrompt] = useState('');
  const [contexto, setContexto] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: 'Olá! Sou o Assistente de Inteligência Artificial do NEXUS ERP. Como posso ajudar com suas vendas, margens de lucro ou otimização de estoque hoje?',
      model: 'ollama:gemma4:e4b',
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [insightsData, setInsightsData] = useState<AIInsightsResponse | null>(null);
  const [estoqueData, setEstoqueData] = useState<AISugestoesEstoqueResponse | null>(null);

  // Mutations
  const chatMutation = useMutation({
    mutationFn: aiService.chat,
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.resposta,
          model: data.modelo,
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setPrompt('');
    },
  });

  const insightsMutation = useMutation({
    mutationFn: aiService.insightsVendas,
    onSuccess: (data) => {
      setInsightsData(data);
    },
  });

  const estoqueMutation = useMutation({
    mutationFn: aiService.sugestoesEstoque,
    onSuccess: (data) => {
      setEstoqueData(data);
    },
  });

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || chatMutation.isPending) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: prompt,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    chatMutation.mutate({ prompt, contexto_adicional: contexto });
  };

  const handleQuickPrompt = (quickText: string) => {
    setPrompt(quickText);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002B5B] tracking-tight flex items-center gap-2">
            <Bot className="w-7 h-7 text-[#427D9D]" />
            Assistente de IA Operations Core
          </h1>
          <p className="text-sm text-[#5E6878] mt-1">
            Inteligência preditiva conectada ao Ollama para análise de vendas, estoque e tomada de decisão.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-white p-1 rounded-2xl border border-[#002B5B]/10 shadow-xs">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'chat'
                ? 'bg-[#002B5B] text-white shadow-sm'
                : 'text-[#5E6878] hover:text-[#002B5B]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Chat IA
          </button>
          <button
            onClick={() => {
              setActiveTab('insights');
              if (!insightsData) insightsMutation.mutate();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'insights'
                ? 'bg-[#002B5B] text-white shadow-sm'
                : 'text-[#5E6878] hover:text-[#002B5B]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Insights Vendas
          </button>
          <button
            onClick={() => {
              setActiveTab('estoque');
              if (!estoqueData) estoqueMutation.mutate();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'estoque'
                ? 'bg-[#002B5B] text-white shadow-sm'
                : 'text-[#5E6878] hover:text-[#002B5B]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Plano Estoque
          </button>
        </div>
      </div>

      {/* TAB 1: CHAT INTERATIVO */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Chat Box */}
          <div className="lg:col-span-8 flex flex-col h-[620px] bg-white rounded-3xl border border-[#002B5B]/10 shadow-md overflow-hidden relative">
            {/* Chat Messages */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-[#5E6878] uppercase">
                      {msg.sender === 'user' ? 'Você' : 'NEXUS AI Agent'}
                    </span>
                    {msg.model && (
                      <span className="text-[9px] bg-[#427D9D]/10 text-[#427D9D] px-1.5 py-0.2 rounded font-mono font-semibold">
                        {msg.model}
                      </span>
                    )}
                    <span className="text-[10px] text-[#8B95A3]">{msg.time}</span>
                  </div>

                  <div
                    className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#002B5B] text-white rounded-tr-xs shadow-xs'
                        : 'bg-[#F4F7FA] text-[#2E3644] border border-[#002B5B]/8 rounded-tl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {chatMutation.isPending && (
                <div className="flex flex-col items-start">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-[#427D9D] uppercase flex items-center gap-1">
                      <Sparkles className="w-3 h-3 animate-spin" /> Processando com Ollama...
                    </span>
                  </div>
                  <div className="bg-[#F4F7FA] p-4 rounded-2xl rounded-tl-xs text-sm text-[#5E6878] flex items-center gap-2 border border-[#002B5B]/8">
                    <Loader2 className="w-4 h-4 animate-spin text-[#427D9D]" />
                    <span>Analisando base de dados do tenant...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Prompt Input Form */}
            <form onSubmit={handleSendChat} className="p-4 bg-[#EDF1F6] border-t border-[#002B5B]/10 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Pergunte ao Assistente de IA sobre suas finanças, estoque ou vendas..."
                  className="flex-1 bg-white border border-[#002B5B]/14 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]/20 text-[#2E3644]"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={chatMutation.isPending}
                  disabled={!prompt.trim()}
                  rightIcon={<Send className="w-4 h-4" />}
                >
                  Enviar
                </Button>
              </div>
            </form>
          </div>

          {/* Side Panel: Context & Quick Prompts */}
          <div className="lg:col-span-4 space-y-4">
            <Card padding="md" className="space-y-4 border border-[#427D9D]/30 bg-gradient-to-br from-white to-[#F4F8FA]">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-[#427D9D]" />
                <h3 className="font-bold text-[#002B5B] text-sm">Contexto de Negócio</h3>
              </div>
              <p className="text-xs text-[#5E6878]">
                Insira detalhes operacionais para enriquecer o contexto do modelo local.
              </p>
              <Input
                placeholder="Ex: Empresa de Varejo de Eletrônicos em SP"
                value={contexto}
                onChange={(e) => setContexto(e.target.value)}
              />
            </Card>

            <Card padding="md" className="space-y-3">
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-[#002B5B] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#C98A12]" /> Sugestões de Perguntas
              </h4>

              <div className="space-y-2">
                {[
                  'Como posso melhorar a margem de lucro este mês?',
                  'Quais produtos apresentam maior risco de desabastecimento?',
                  'Gere uma recomendação de compra para reposição.',
                  'Qual é a projeção de faturamento com base no histórico?',
                ].map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickPrompt(q)}
                    className="w-full text-left text-xs p-2.5 rounded-xl bg-[#F4F7FA] hover:bg-[#002B5B]/5 text-[#2E3644] font-medium border border-[#002B5B]/8 transition-colors flex items-center justify-between group"
                  >
                    <span>{q}</span>
                    <Sparkles className="w-3 h-3 text-[#427D9D] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: INSIGHTS EXECUTIVOS DE VENDAS */}
      {activeTab === 'insights' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#002B5B] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#2F9E6D]" /> Parecer Executivo de Vendas
            </h2>
            <Button
              variant="outline"
              size="sm"
              isLoading={insightsMutation.isPending}
              onClick={() => insightsMutation.mutate()}
            >
              Recalcular Insights
            </Button>
          </div>

          {insightsMutation.isPending ? (
            <Card padding="lg" className="text-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-[#427D9D] mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#002B5B]">
                Processando modelo de IA sobre transações e faturamento do tenant...
              </p>
            </Card>
          ) : insightsData ? (
            <div className="space-y-4">
              <Card padding="lg" className="border-l-4 border-l-[#2F9E6D] bg-white">
                <h3 className="text-xs uppercase font-extrabold tracking-widest text-[#2F9E6D] mb-2">
                  Resumo Executivo Preditivo
                </h3>
                <p className="text-base font-semibold text-[#002B5B] leading-relaxed">
                  {insightsData.resumo_executivo}
                </p>
              </Card>

              <Card padding="lg" className="bg-white">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#002B5B]/8">
                  <h4 className="text-sm font-bold text-[#002B5B]">Análise Detalhada Operacional</h4>
                  <Badge variant="info">{insightsData.modelo}</Badge>
                </div>
                <div className="text-sm text-[#2E3644] whitespace-pre-line leading-relaxed font-sans">
                  {insightsData.analise_detalhada}
                </div>
              </Card>
            </div>
          ) : (
            <Card padding="lg" className="text-center py-12">
              <p className="text-sm text-[#5E6878]">Clique em "Recalcular Insights" para gerar o relatório.</p>
            </Card>
          )}
        </div>
      )}

      {/* TAB 3: PLANO PREDITIVO DE ESTOQUE */}
      {activeTab === 'estoque' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#002B5B] flex items-center gap-2">
              <Package className="w-5 h-5 text-[#C98A12]" /> Plano Preditivo de Reposição de Estoque
            </h2>
            <Button
              variant="outline"
              size="sm"
              isLoading={estoqueMutation.isPending}
              onClick={() => estoqueMutation.mutate()}
            >
              Analisar Inventário
            </Button>
          </div>

          {estoqueMutation.isPending ? (
            <Card padding="lg" className="text-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-[#C98A12] mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#002B5B]">
                Cruzando saldo atual com limites mínimos cadastrados...
              </p>
            </Card>
          ) : estoqueData ? (
            <div className="space-y-4">
              <Card padding="md" className="bg-[#FAEFD6] border border-[#C98A12]/30">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#C98A12] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-[#C98A12]">Parecer Geral da IA</h4>
                    <p className="text-xs text-[#2E3644] mt-1 font-medium">
                      {estoqueData.parecer_geral_ia}
                    </p>
                  </div>
                </div>
              </Card>

              <div className="border border-[#002B5B]/10 rounded-2xl overflow-hidden bg-white shadow-xs">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#EDF1F6] text-[#002B5B] font-bold text-xs uppercase">
                    <tr>
                      <th className="p-3.5">Produto ID / Nome</th>
                      <th className="p-3.5">Saldo Atual</th>
                      <th className="p-3.5">Estoque Mínimo</th>
                      <th className="p-3.5">Sugestão Preditiva da IA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#002B5B]/8">
                    {estoqueData.itens_criticos.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-[#5E6878]">
                          Todos os itens analisados estão em níveis saudáveis de estoque.
                        </td>
                      </tr>
                    ) : (
                      estoqueData.itens_criticos.map((item) => (
                        <tr key={item.produto_id} className="hover:bg-[#F4F7FA]">
                          <td className="p-3.5 font-bold text-[#002B5B]">{item.produto_nome}</td>
                          <td className="p-3.5 num-tabular font-bold text-[#C63B3B]">
                            {item.saldo_atual}
                          </td>
                          <td className="p-3.5 num-tabular font-semibold text-[#5E6878]">
                            {item.estoque_minimo}
                          </td>
                          <td className="p-3.5 text-xs text-[#2E3644] font-medium">
                            <Badge variant="danger" className="mb-1 block w-max">
                              {item.sugestao_ia}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <Card padding="lg" className="text-center py-12">
              <p className="text-sm text-[#5E6878]">Clique em "Analisar Inventário" para executar o plano.</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
