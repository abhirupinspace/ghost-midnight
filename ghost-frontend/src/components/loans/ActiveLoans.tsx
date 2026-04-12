import { useLoans } from '@/hooks/useLoans';
import { useWalletStore } from '@/store/walletStore';
import { useAuctionStore } from '@/store/auctionStore';
import LoanCard from './LoanCard';

export default function ActiveLoans() {
  const { loans, isRepaying, repay } = useLoans();
  const { address } = useWalletStore();
  const { phase } = useAuctionStore();

  const isActive = phase === 3;
  const activeLoans = loans.filter((l) => !l.repaid);
  const repaidLoans = loans.filter((l) => l.repaid);

  return (
    <div className="space-y-6">
      {!isActive && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-sm text-amber-400">
          Repayment is only available during the ACTIVE phase.
        </div>
      )}

      {activeLoans.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-ghost-300 mb-3">Active Loans</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLoans.map((loan) => (
              <LoanCard
                key={loan.id}
                loan={loan}
                onRepay={repay}
                isRepaying={isRepaying}
                isOwner={isActive}
              />
            ))}
          </div>
        </div>
      )}

      {repaidLoans.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-ghost-300 mb-3">Repaid Loans</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {repaidLoans.map((loan) => (
              <LoanCard
                key={loan.id}
                loan={loan}
                onRepay={repay}
                isRepaying={false}
                isOwner={false}
              />
            ))}
          </div>
        </div>
      )}

      {loans.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-4xl mb-3 opacity-30">👻</div>
          <p className="text-ghost-500">No loans found</p>
        </div>
      )}
    </div>
  );
}
