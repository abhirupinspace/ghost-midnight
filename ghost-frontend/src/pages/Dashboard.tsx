import PhaseIndicator from '@/components/common/PhaseIndicator';
import DepositCard from '@/components/deposit/DepositCard';
import { useAuctionStore } from '@/store/auctionStore';
import { useWalletStore } from '@/store/walletStore';

export default function Dashboard() {
  const { isConnected, balance } = useWalletStore();
  const { phase, epochNum, clearingRate, matchedVolume, totalDeposits } = useAuctionStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-1">
          <span className="text-phantom-green">GHOST</span> Finance
        </h1>
        <p className="text-ghost-400 text-sm">Privacy-preserving lending via sealed-bid auctions</p>
      </div>

      <PhaseIndicator phase={phase} epochNum={epochNum} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-ghost-400 text-xs uppercase tracking-wider mb-1">Total Deposits</p>
          <p className="text-2xl font-bold font-mono">{formatAmount(totalDeposits)}</p>
        </div>
        <div className="card">
          <p className="text-ghost-400 text-xs uppercase tracking-wider mb-1">Last Clearing Rate</p>
          <p className="text-2xl font-bold font-mono">{clearingRate} <span className="text-sm text-ghost-400">bps</span></p>
        </div>
        <div className="card">
          <p className="text-ghost-400 text-xs uppercase tracking-wider mb-1">Matched Volume</p>
          <p className="text-2xl font-bold font-mono">{formatAmount(matchedVolume)}</p>
        </div>
      </div>

      {isConnected && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-lg font-semibold mb-1">Your Balance</h2>
            <p className="text-3xl font-bold font-mono text-phantom-green">{formatAmount(balance)}</p>
          </div>
          <DepositCard />
        </div>
      )}

      {!isConnected && (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4 opacity-40">👻</div>
          <p className="text-ghost-400 text-lg">Connect your Lace wallet to begin</p>
        </div>
      )}
    </div>
  );
}

function formatAmount(v: bigint): string {
  const n = Number(v) / 1e6;
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
