import { useAuctionStore } from '@/store/auctionStore';
import { formatAmount, formatBps } from '@/utils/format';
import { truncateAddress } from '@/utils/format';

interface Props {
  side: 'lend' | 'borrow';
}

export default function AuctionStatus({ side }: Props) {
  const { lendBids, borrowBids, clearingRate, matchedVolume, phase } = useAuctionStore();

  const bids = side === 'lend' ? lendBids : borrowBids;
  const rateLabel = side === 'lend' ? 'Min Rate' : 'Max Rate';

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {side === 'lend' ? 'Lend' : 'Borrow'} Bids
        </h2>
        {phase >= 2 && (
          <div className="text-sm">
            <span className="text-ghost-400">Clearing Rate: </span>
            <span className="font-mono text-phantom-green font-semibold">
              {formatBps(clearingRate)}
            </span>
          </div>
        )}
      </div>

      {phase >= 2 && (
        <div className="bg-phantom-green/5 border border-phantom-green/20 rounded-xl p-3 text-sm">
          <span className="text-ghost-400">Matched Volume: </span>
          <span className="font-mono font-bold text-phantom-green">
            {formatAmount(matchedVolume)}
          </span>
        </div>
      )}

      {/* Revealed bids table */}
      {bids.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-ghost-500 text-xs uppercase tracking-wider border-b border-surface-border">
                <th className="text-left py-2 pr-4">Slot</th>
                <th className="text-left py-2 pr-4">Owner</th>
                <th className="text-right py-2 pr-4">Amount</th>
                <th className="text-right py-2">{rateLabel}</th>
              </tr>
            </thead>
            <tbody>
              {bids.map((bid) => (
                <tr key={bid.slot} className="border-b border-surface-border/50">
                  <td className="py-2 pr-4 font-mono text-ghost-300">#{bid.slot}</td>
                  <td className="py-2 pr-4 font-mono text-ghost-400 text-xs">
                    {truncateAddress(bid.owner, 4)}
                  </td>
                  <td className="py-2 pr-4 text-right font-mono">
                    {formatAmount(bid.amount)}
                  </td>
                  <td className="py-2 text-right font-mono text-phantom-green">
                    {formatBps(bid.rate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-ghost-500 text-sm">
            {phase < 1
              ? 'Bids are sealed — nothing to show until reveal phase'
              : 'No revealed bids yet'}
          </p>
        </div>
      )}
    </div>
  );
}
