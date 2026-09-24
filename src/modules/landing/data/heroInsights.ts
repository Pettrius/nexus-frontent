export interface HeroInsight {
  category: string;
  badgeColor: string;
  title: string;
  query: string;
  finding: string;
  metric: string;
  metricLabel: string;
}

export const HERO_INSIGHTS: HeroInsight[] = [
  {
    category: "Fluxo de Caixa",
    badgeColor: "emerald",
    title: "Previsão Financeira em Tempo Real",
    query: "Como vai estar meu caixa nos próximos 15 dias?",
    finding: "Saldo projetado positivo em R$ 18.420. Recomenda-se antecipar compra de fornecedor com 5% de desconto à vista.",
    metric: "+R$ 18.420",
    metricLabel: "Projeção 15 dias",
  },
  {
    category: "Controle de Estoque",
    badgeColor: "amber",
    title: "Prevenção de Ruptura de Estoque",
    query: "Quais produtos correm risco de acabar antes do fim do mês?",
    finding: "3 produtos de alto giro atingirão estoque crítico em 4 dias. Sugestão: emitir pedido de reposição hoje.",
    metric: "3 Itens",
    metricLabel: "Alerta Crítico",
  },
  {
    category: "Clientes & Vendas",
    badgeColor: "sky",
    title: "Detecção de Oportunidades & Retenção",
    query: "Quais clientes fiéis não compram há mais de 30 dias?",
    finding: "14 clientes VIP estão sem compras no mês. Potencial estimado de recuperação em contato direto: R$ 9.200.",
    metric: "14 Clientes",
    metricLabel: "Prontos para Reativar",
  },
  {
    category: "Lucro & Taxas",
    badgeColor: "indigo",
    title: "Otimização de Custos de Pagamento",
    query: "Quanto gastei em taxas de maquininha de cartão este mês?",
    finding: "Total de R$ 1.840 em taxas (média de 2.8%). Sugestão: incentivar pagamentos via PIX para economizar até R$ 900.",
    metric: "R$ 1.840",
    metricLabel: "Taxas no Mês",
  },
];
