import OperatorPanel from '@/components/operator/OperatorPanel';
import PhaseIndicator from '@/components/common/PhaseIndicator';
import { useAuctionStore } from '@/store/auctionStore';

export default function Operator() {
  const { phase, epochNum } = useAuctionStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Operator Panel</h1>
        <p className="text-ghost-400 text-sm">Manage epoch phases and settle matches</p>
      </div>

      <PhaseIndicator phase={phase} epochNum={epochNum} />

      <OperatorPanel />
    </div>
  );
}
