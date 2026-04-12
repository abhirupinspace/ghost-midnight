import { useState } from 'react';
import { useAuction } from '@/hooks/useAuction';
import { useWalletStore } from '@/store/walletStore';
import { parseAmount, formatAmount, formatBps } from '@/utils/format';
import clsx from 'clsx';

export default function LendBidCard() {
  const { isConnected } = useWalletStore();
  const { phase, myCommitments, isTxPending, submitLend, revealLend } = useAuction();
  const [amount, setAmount] = useState('');
  const [rateInput, setRateInput] = useState('');

  const lendCommitments = myCommitments.filter((c) => c.side === 'lend');
  const isBidding = phase === 0;
  const isReveal = phase === 1;

  const handleSubmit = async () => {
    if (!amount || !rateInput) return;
    await submitLend(parseAmount(amount), BigInt(rateInput));
    setAmount('');
    setRateInput('');
  };

  return (
    <div className="card space-y-4">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        Submit Lend Bid
        {isBidding && (
          <span className="phase-badge bg-blue-500/20 text-blue-400 border border-blue-500/30">
            Active
          </span>
        )}
      </h2>

      {/* Submit form (BIDDING phase) */}
      {isBidding && (
        <>
          <div>
            <label className="label">Amount to lend</label>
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
            <label className="label">Minimum rate (basis points)</label>
            <input
              type="number"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              placeholder="e.g. 300 = 3%"
              className="input-field font-mono"
              min="0"
            />
            {rateInput && (
              <p className="text-xs text-ghost-400 mt-1">= {formatBps(Number(rateInput))}</p>
            )}
          </div>

          <div className="bg-ghost-900/50 rounded-xl p-3 text-xs text-ghost-400">
            <p>Your bid is sealed — amount and rate are hidden until reveal phase.</p>
            <p className="mt-1 text-phantom-green/70">Commitment hash stored locally for reveal.</p>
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

      {/* Not bidding phase */}
      {!isBidding && !isReveal && (
        <p className="text-ghost-500 text-sm py-4 text-center">
          Bidding is only available during the BIDDING phase.
        </p>
      )}

      {/* Reveal section (REVEAL phase) */}
      {isReveal && lendCommitments.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-ghost-300">Your Sealed Bids — Ready to Reveal</h3>
          {lendCommitments.map((c) => (
            <div key={c.hash} className="bg-ghost-900 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-ghost-400">Amount</span>
                <span className="font-mono">{formatAmount(c.amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ghost-400">Min Rate</span>
                <span className="font-mono">{formatBps(Number(c.rate))}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-ghost-500">Hash</span>
                <span className="font-mono text-ghost-600">{c.hash.slice(0, 16)}...</span>
              </div>
              <button
                onClick={() => revealLend(c)}
                disabled={isTxPending}
                className="btn-primary w-full text-sm py-2"
              >
                {isTxPending ? 'Revealing...' : 'Reveal Bid'}
              </button>
            </div>
          ))}
        </div>
      )}

      {isReveal && lendCommitments.length === 0 && (
        <p className="text-ghost-500 text-sm py-4 text-center">
          No sealed lend bids to reveal.
        </p>
      )}
    </div>
  );
}
