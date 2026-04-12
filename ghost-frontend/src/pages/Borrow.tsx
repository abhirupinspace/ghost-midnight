import BorrowBidCard from '@/components/auction/BorrowBidCard';
import AuctionStatus from '@/components/auction/AuctionStatus';
import PhaseIndicator from '@/components/common/PhaseIndicator';
import { useAuctionStore } from '@/store/auctionStore';

export default function Borrow() {
  const { phase, epochNum } = useAuctionStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Borrow</h1>
        <p className="text-ghost-400 text-sm">Submit sealed borrow bids with collateral</p>
      </div>

      <PhaseIndicator phase={phase} epochNum={epochNum} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BorrowBidCard />
        <AuctionStatus side="borrow" />
      </div>
    </div>
  );
}
