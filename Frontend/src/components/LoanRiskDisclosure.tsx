'use client';

import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface LoanRiskDisclosureProps {
  /** Current collateral ratio as a percentage, e.g. 150 means 150% */
  collateralRatio: number;
  /** Ratio at which the position is liquidated, e.g. 120 means 120% */
  liquidationThreshold: number;
  /** Annual interest rate as a percentage, e.g. 8.5 means 8.5% APR */
  interestRate: number;
  /** Loan amount in USDC */
  loanAmountUSDC: number;
  /** Collateral amount in USDC */
  collateralAmountUSDC: number;
}

function deriveRiskLevel(collateralRatio: number): RiskLevel {
  if (collateralRatio >= 200) return 'low';
  if (collateralRatio >= 150) return 'medium';
  return 'high';
}

const riskConfig: Record<
  RiskLevel,
  { label: string; banner: string; icon: string; iconClass: string }
> = {
  low: {
    label: 'Low Risk',
    banner: 'bg-green-50 border-green-200 text-green-800',
    icon: 'check',
    iconClass: 'text-green-600',
  },
  medium: {
    label: 'Medium Risk',
    banner: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    icon: 'alert',
    iconClass: 'text-yellow-600',
  },
  high: {
    label: 'High Risk',
    banner: 'bg-red-50 border-red-200 text-red-800',
    icon: 'alert',
    iconClass: 'text-red-600',
  },
};

function RiskIcon({
  type,
  className,
}: {
  type: 'check' | 'alert' | 'info';
  className?: string;
}) {
  if (type === 'check') return <CheckCircle size={20} className={className} aria-hidden="true" />;
  if (type === 'alert') return <AlertTriangle size={20} className={className} aria-hidden="true" />;
  return <Info size={20} className={className} aria-hidden="true" />;
}

export function LoanRiskDisclosure({
  collateralRatio,
  liquidationThreshold,
  interestRate,
  loanAmountUSDC,
  collateralAmountUSDC,
}: LoanRiskDisclosureProps) {
  const riskLevel = deriveRiskLevel(collateralRatio);
  const config = riskConfig[riskLevel];

  return (
    <section
      className="card space-y-4"
      aria-label="Loan risk disclosure"
    >
      {/* Risk level banner */}
      <div
        role="alert"
        className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${config.banner}`}
      >
        <RiskIcon
          type={config.icon as 'check' | 'alert' | 'info'}
          className={config.iconClass}
        />
        <div>
          <p className="font-semibold text-sm">{config.label}</p>
          <p className="text-xs">
            {riskLevel === 'low' &&
              'Your collateral ratio is healthy. Your position has a low risk of liquidation.'}
            {riskLevel === 'medium' &&
              'Your collateral ratio is moderate. Monitor your position to avoid liquidation.'}
            {riskLevel === 'high' &&
              'Your collateral ratio is dangerously low. You are at high risk of liquidation.'}
          </p>
        </div>
      </div>

      {/* Disclosure details */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Loan Details</h3>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Loan Amount</dt>
            <dd className="font-medium text-gray-900">
              {loanAmountUSDC.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })}{' '}
              USDC
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Collateral Amount</dt>
            <dd className="font-medium text-gray-900">
              {collateralAmountUSDC.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })}{' '}
              USDC
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Collateral Ratio</dt>
            <dd className="font-medium text-gray-900">{collateralRatio}%</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Liquidation Threshold</dt>
            <dd className="font-medium text-gray-900">{liquidationThreshold}%</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Interest Rate (APR)</dt>
            <dd className="font-medium text-gray-900">{interestRate}%</dd>
          </div>
        </dl>
      </div>

      {/* Legal disclaimer */}
      <p className="text-xs text-gray-400 border-t border-gray-100 pt-3">
        Borrowing against your savings vault involves risk of liquidation if your
        collateral ratio falls below the liquidation threshold. This feature is
        non-custodial — your funds are secured by a Soroban smart contract on the
        Stellar network. Smart contract audit is required before mainnet launch
        (Phase 3). This is not financial advice.
      </p>
    </section>
  );
}
