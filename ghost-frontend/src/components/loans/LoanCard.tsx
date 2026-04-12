import type { LoanInfo } from '@/sdk/types';
import { formatAmount, formatBps, truncateAddress } from '@/utils/format';
import clsx from 'clsx';

interface Props {
  loan: LoanInfo;
  onRepay: (loanId: number, totalDue: bigint) => void;
  isRepaying: boolean;
  isOwner: boolean;
}

export default function LoanCard({ loan, onRepay, isRepaying, isOwner }: Props) {
  // total_due = principal + (principal * rate / 10000)
  const totalDue = loan.principal + (loan.principal * BigInt(loan.rate)) / 10000n;

  return (
    <div
      className={clsx(
        'bg-ghost-900 rounded-xl p-4 space-y-3 border',
        loan.repaid ? 'border-phantom-green/20' : 'border-surface-border',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-ghost-400 text-sm">Loan #{loan.id}</span>
        <span
          className={clsx(
            'phase-badge',
            loan.repaid
              ? 'bg-phantom-green/20 text-phantom-green'
              : 'bg-amber-500/20 text-amber-400',
          )}
        >
          {loan.repaid ? 'Repaid' : 'Active'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <p className="text-ghost-500 text-xs">Lender</p>
          <p className="font-mono text-xs">{truncateAddress(loan.lender, 4)}</p>
        </div>
        <div>
          <p className="text-ghost-500 text-xs">Borrower</p>
          <p className="font-mono text-xs">{truncateAddress(loan.borrower, 4)}</p>
        </div>
        <div>
          <p className="text-ghost-500 text-xs">Principal</p>
          <p className="font-mono">{formatAmount(loan.principal)}</p>
        </div>
        <div>
          <p className="text-ghost-500 text-xs">Rate</p>
          <p className="font-mono text-phantom-green">{formatBps(loan.rate)}</p>
        </div>
        <div>
          <p className="text-ghost-500 text-xs">Collateral</p>
          <p className="font-mono">{formatAmount(loan.collateral)}</p>
        </div>
        <div>
          <p className="text-ghost-500 text-xs">Total Due</p>
          <p className="font-mono font-bold">{formatAmount(totalDue)}</p>
        </div>
      </div>

      {!loan.repaid && isOwner && (
        <button
          onClick={() => onRepay(loan.id, totalDue)}
          disabled={isRepaying}
          className="btn-primary w-full text-sm py-2"
        >
          {isRepaying ? 'Repaying...' : `Repay ${formatAmount(totalDue)}`}
        </button>
      )}
    </div>
  );
}
