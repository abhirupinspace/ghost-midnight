import LendBidCard from '@/components/auction/LendBidCard';
import AuctionStatus from '@/components/auction/AuctionStatus';
import PhaseIndicator from '@/components/common/PhaseIndicator';
import { useAuctionStore } from '@/store/auctionStore';

export default function Lend() {
  const { phase, epochNum } = useAuctionStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Lend</h1>
        <p className="text-ghost-400 text-sm">Submit sealed lend bids and earn interest</p>
      </div>

      <PhaseIndicator phase={phase} epochNum={epochNum} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LendBidCard />
        <AuctionStatus side="lend" />
      </div>
    </div>
  );
}
