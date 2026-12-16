/**
 * Regras iniciais de acesso do VELTOR Premium.
 * Sem integração de pagamento/validação de assinatura, nenhum usuário é marcado
 * como Premium. Não usar este módulo como substituto de autorização no backend.
 */
export const PREMIUM_MONTHLY_PRICE_BRL = 19.90;
export const PREMIUM_SUBSCRIPTIONS_ENABLED = false;

export const PREMIUM_FEATURES = [
  'advanced_reports',
  'future_scenarios',
  'advanced_alerts',
  'financial_ai',
] as const;

export type PremiumFeature = typeof PREMIUM_FEATURES[number];

/** Fail-closed: recursos Premium ficam indisponíveis até existir entitlement verificado. */
export function canUsePremiumFeature(
  feature: PremiumFeature,
  verifiedEntitlement: boolean,
): boolean {
  return PREMIUM_SUBSCRIPTIONS_ENABLED && verifiedEntitlement && PREMIUM_FEATURES.includes(feature);
}
