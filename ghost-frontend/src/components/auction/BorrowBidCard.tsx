import { useState } from 'react';
import { useAuction } from '@/hooks/useAuction';
import { useWalletStore } from '@/store/walletStore';
import { parseAmount, formatAmount, formatBps } from '@/utils/format';

export default function BorrowBidCard() {
  const { isConnected } = useWalletStore();
  const { phase, myCommitments, isTxPending, submitBorrow, revealBorrow } = useAuction();
  const [amount, setAmount] = useState('');
  const [rateInput, setRateInput] = useState('');
  const [collateral, setCollateral] = useState('');

  const borrowCommitments = myCommitments.filter((c) => c.side === 'borrow');
  const isBidding = phase === 0;
  const isReveal = phase === 1;

  const handleSubmit = async () => {
    if (!amount || !rateInput) return;
    await submitBorrow(parseAmount(amount), BigInt(rateInput));
    setAmount('');
    setRateInput('');
  };

  // Auto-calc minimum collateral (150%)
  const minCollateral = amount ? (Number(amount) * 1.5).toFixed(2) : '';

  return (
    <div className="card space-y-4">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        Submit Borrow Bid
        {isBidding && (
          <span className="phase-badge bg-blue-500/20 text-blue-400 border border-blue-500/30">
            Active
          </span>
        )}
      </h2>

      {isBidding && (
        <>
          <div>
            <label className="label">Amount to borrow</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="input-field font-mono"
              min="0"
            />
          </div>
          <div>
            <label className="label">Maximum rate (basis points)</label>
            <input
              type="number"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              placeholder="e.g. 500 = 5%"
              className="input-field font-mono"
              min="0"
            />
            {rateInput && (
              <p className="text-xs text-ghost-400 mt-1">= {formatBps(Number(rateInput))}</p>
            )}
          </div>

          {minCollateral && (
            <div className="bg-phantom-red/5 border border-phantom-red/20 rounded-xl p-3 text-xs">
              <p className="text-phantom-red/80">
                Minimum collateral required: <span className="font-mono font-bold">{minCollateral}</span> (150%)
              </p>
            </div>
          )}

          <div className="bg-ghost-900/50 rounded-xl p-3 text-xs text-ghost-400">
            <p>Your bid is sealed. Collateral will be verified on-chain during reveal.</p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!isConnected || !amount || !rateInput || isTxPending}
            className="btn-primary w-full"
          >
            {isTxPending ? 'Submitting...' : 'Submit Sealed Bid'}
          </button>
        </>
      )}

      {!isBidding && !isReveal && (
        <p className="text-ghost-500 text-sm py-4 text-center">
          Bidding is only available during the BIDDING phase.
        </p>
      )}

      {isReveal && borrowCommitments.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-ghost-300">Your Sealed Bids — Ready to Reveal</h3>
          {borrowCommitments.map((c) => (
            <div key={c.hash} className="bg-ghost-900 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-ghost-400">Amount</span>
                <span className="font-mono">{formatAmount(c.amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ghost-400">Max Rate</span>
                <span className="font-mono">{formatBps(Number(c.rate))}</span>
              </div>
              <div>
                <label className="label">Collateral (min 150%)</label>
                <input
                  type="number"
                  value={collateral}
                  onChange={(e) => setCollateral(e.target.value)}
                  placeholder={`Min: ${(Number(c.amount) * 1.5 / 1e6).toFixed(2)}`}
                  className="input-field font-mono text-sm"
                  min="0"
                />
              </div>
              <button
                onClick={() => revealBorrow(c, parseAmount(collateral || '0'))}
                disabled={isTxPending || !collateral}
                className="btn-primary w-full text-sm py-2"
              >
                {isTxPending ? 'Revealing...' : 'Reveal Bid'}
              </button>
            </div>
          ))}
        </div>
      )}

      {isReveal && borrowCommitments.length === 0 && (
        <p className="text-ghost-500 text-sm py-4 text-center">
          No sealed borrow bids to reveal.
        </p>
      )}
    </div>
  );
}
