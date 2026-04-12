import ActiveLoans from '@/components/loans/ActiveLoans';
import PhaseIndicator from '@/components/common/PhaseIndicator';
import { useAuctionStore } from '@/store/auctionStore';
import { useWalletStore } from '@/store/walletStore';

export default function Loans() {
  const { phase, epochNum } = useAuctionStore();
  const { isConnected } = useWalletStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Active Loans</h1>
        <p className="text-ghost-400 text-sm">View and repay your loans</p>
      </div>

      <PhaseIndicator phase={phase} epochNum={epochNum} />

      {isConnected ? (
        <ActiveLoans />
      ) : (
        <div className="card text-center py-12">
          <p className="text-ghost-400">Connect wallet to view loans</p>
        </div>
      )}
    </div>
  );
}
