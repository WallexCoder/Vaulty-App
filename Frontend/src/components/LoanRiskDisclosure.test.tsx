import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  LoanRiskDisclosure,
  type LoanRiskDisclosureProps,
  type RiskLevel,
} from './LoanRiskDisclosure';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const baseProps: LoanRiskDisclosureProps = {
  collateralRatio: 200,
  liquidationThreshold: 120,
  interestRate: 8.5,
  loanAmountUSDC: 500,
  collateralAmountUSDC: 1000,
};

function renderDisclosure(overrides: Partial<LoanRiskDisclosureProps> = {}) {
  return render(<LoanRiskDisclosure {...baseProps} {...overrides} />);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Maps a RiskLevel to the text the banner heading shows. */
const riskLabel: Record<RiskLevel, string> = {
  low: 'Low Risk',
  medium: 'Medium Risk',
  high: 'High Risk',
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('LoanRiskDisclosure', () => {
  it('renders the collateral ratio label and value', () => {
    renderDisclosure({ collateralRatio: 180 });
    expect(screen.getByText('Collateral Ratio')).toBeInTheDocument();
    expect(screen.getByText('180%')).toBeInTheDocument();
  });

  it('renders the liquidation threshold label and value', () => {
    renderDisclosure({ liquidationThreshold: 120 });
    expect(screen.getByText('Liquidation Threshold')).toBeInTheDocument();
    expect(screen.getByText('120%')).toBeInTheDocument();
  });

  it('renders the interest rate label and value', () => {
    renderDisclosure({ interestRate: 8.5 });
    expect(screen.getByText('Interest Rate (APR)')).toBeInTheDocument();
    expect(screen.getByText('8.5%')).toBeInTheDocument();
  });

  it('renders the loan amount formatted as currency with USDC suffix', () => {
    renderDisclosure({ loanAmountUSDC: 500 });
    expect(screen.getByText('Loan Amount')).toBeInTheDocument();
    // toLocaleString produces "$500.00" on most Node/jsdom locales
    expect(screen.getByText(/\$500\.00\s*USDC/)).toBeInTheDocument();
  });

  it('renders the collateral amount formatted as currency with USDC suffix', () => {
    renderDisclosure({ collateralAmountUSDC: 1000 });
    expect(screen.getByText('Collateral Amount')).toBeInTheDocument();
    expect(screen.getByText(/\$1,000\.00\s*USDC/)).toBeInTheDocument();
  });

  it('shows Low Risk when collateralRatio is exactly 200', () => {
    renderDisclosure({ collateralRatio: 200 });
    expect(screen.getByText(riskLabel.low)).toBeInTheDocument();
  });

  it('shows Low Risk when collateralRatio is above 200', () => {
    renderDisclosure({ collateralRatio: 250 });
    expect(screen.getByText(riskLabel.low)).toBeInTheDocument();
  });

  it('shows Medium Risk when collateralRatio is exactly 150', () => {
    renderDisclosure({ collateralRatio: 150 });
    expect(screen.getByText(riskLabel.medium)).toBeInTheDocument();
  });

  it('shows Medium Risk when collateralRatio is between 150 and 199', () => {
    renderDisclosure({ collateralRatio: 175 });
    expect(screen.getByText(riskLabel.medium)).toBeInTheDocument();
  });

  it('shows High Risk when collateralRatio is below 150', () => {
    renderDisclosure({ collateralRatio: 130 });
    expect(screen.getByText(riskLabel.high)).toBeInTheDocument();
  });

  it('shows High Risk when collateralRatio is at the minimum edge case of 1', () => {
    renderDisclosure({ collateralRatio: 1 });
    expect(screen.getByText(riskLabel.high)).toBeInTheDocument();
  });

  it('has role="alert" on the risk level banner', () => {
    renderDisclosure();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('has an accessible label on the section element', () => {
    renderDisclosure();
    expect(
      screen.getByRole('region', { name: 'Loan risk disclosure' })
    ).toBeInTheDocument();
  });

  it('renders a disclaimer about liquidation and smart contract risk', () => {
    renderDisclosure();
    expect(
      screen.getByText(/Borrowing against your savings vault involves risk of liquidation/i)
    ).toBeInTheDocument();
  });

  it('mentions the non-custodial nature in the disclaimer', () => {
    renderDisclosure();
    expect(screen.getByText(/non-custodial/i)).toBeInTheDocument();
  });

  it('does not show an incorrect risk label for each boundary', () => {
    const { rerender } = render(<LoanRiskDisclosure {...baseProps} collateralRatio={200} />);
    expect(screen.queryByText(riskLabel.medium)).not.toBeInTheDocument();
    expect(screen.queryByText(riskLabel.high)).not.toBeInTheDocument();

    rerender(<LoanRiskDisclosure {...baseProps} collateralRatio={150} />);
    expect(screen.queryByText(riskLabel.low)).not.toBeInTheDocument();
    expect(screen.queryByText(riskLabel.high)).not.toBeInTheDocument();

    rerender(<LoanRiskDisclosure {...baseProps} collateralRatio={149} />);
    expect(screen.queryByText(riskLabel.low)).not.toBeInTheDocument();
    expect(screen.queryByText(riskLabel.medium)).not.toBeInTheDocument();
  });
});
