import { useState } from 'react';
import { useWalletStore } from '@/store/walletStore';
import { useAuctionStore } from '@/store/auctionStore';
import { PHASE_NAMES } from '@/sdk/types';
import { fromHex } from '@/utils/commitment';
import { formatBps } from '@/utils/format';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export default function OperatorPanel() {
  const { sdk, isConnected } = useWalletStore();
  const { phase, epochNum, lendBids, borrowBids } = useAuctionStore();

  const [operatorKey, setOperatorKey] = useState('');
  const [isPending, setIsPending] = useState(false);

  // Settle fields
  const [settleRate, setSettleRate] = useState('');
  const [settleLendSlot, setSettleLendSlot] = useState('');
  const [settleBorrowSlot, setSettleBorrowSlot] = useState('');
  const [settleAmount, setSettleAmount] = useState('');

  const nextPhase = PHASE_NAMES[(phase + 1) % 4];

  const handleAdvancePhase = async () => {
    if (!sdk || !operatorKey) return;
    setIsPending(true);
    try {
      const callerBytes = padTo32(operatorKey);
      await sdk.contract.advancePhase(callerBytes);
      toast.success(`Advanced to ${nextPhase}`);
      const state = await sdk.refreshState();
      useAuctionStore.getState().updateFromLedger(state);
    } catch (err: any) {
      toast.error(err.message || 'Failed to advance phase');
    } finally {
      setIsPending(false);
    }
  };

  const handleSettle = async () => {
    if (!sdk || !settleRate || !settleLendSlot || !settleBorrowSlot || !settleAmount) return;
    setIsPending(true);
    try {
      await sdk.contract.settle(
        BigInt(settleRate),
        BigInt(settleLendSlot),
        BigInt(settleBorrowSlot),
        BigInt(settleAmount),
      );
      toast.success('Match settled');
      const state = await sdk.refreshState();
      useAuctionStore.getState().updateFromLedger(state);
    } catch (err: any) {
      toast.error(err.message || 'Failed to settle');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Operator key input */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Operator Key</h2>
        <p className="text-ghost-400 text-xs mb-3">
          Hex-encoded 32-byte operator key. Must match the contract's registered operator.
        </p>
        <input
          type="text"
          value={operatorKey}
          onChange={(e) => setOperatorKey(e.target.value)}
          placeholder="Enter operator key (hex)"
          className="input-field font-mono text-sm"
        />
      </div>

      {/* Advance Phase */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Advance Phase</h2>
          <span className="text-sm text-ghost-400">
            Current: <span className="text-white font-medium">{PHASE_NAMES[phase]}</span>
          </span>
        </div>

        <button
          onClick={handleAdvancePhase}
          disabled={!isConnected || !operatorKey || isPending}
          className="btn-secondary w-full"
        >
          {isPending ? 'Processing...' : `Advance to ${nextPhase}`}
        </button>
      </div>

      {/* Settle (CLEARING phase only) */}
      <div className={clsx('card', phase !== 2 && 'opacity-50')}>
        <h2 className="text-lg font-semibold mb-3">Settle Match</h2>

        {phase !== 2 && (
          <p className="text-ghost-500 text-sm mb-4">
            Settlement only available during CLEARING phase.
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="label">Clearing Rate (bps)</label>
            <input
              type="number"
              value={settleRate}
              onChange={(e) => setSettleRate(e.target.value)}
              placeholder="e.g. 400"
              className="input-field font-mono text-sm"
              disabled={phase !== 2}
            />
            {settleRate && (
              <p className="text-xs text-ghost-400 mt-1">{formatBps(Number(settleRate))}</p>
            )}
          </div>
          <div>
            <label className="label">Match Amount</label>
            <input
              type="number"
              value={settleAmount}
              onChange={(e) => setSettleAmount(e.target.value)}
              placeholder="Raw amount"
              className="input-field font-mono text-sm"
              disabled={phase !== 2}
            />
          </div>
          <div>
            <label className="label">Lend Slot</label>
            <input
              type="number"
              value={settleLendSlot}
              onChange={(e) => setSettleLendSlot(e.target.value)}
              placeholder="0"
              className="input-field font-mono text-sm"
              disabled={phase !== 2}
            />
          </div>
          <div>
            <label className="label">Borrow Slot</label>
            <input
              type="number"
              value={settleBorrowSlot}
              onChange={(e) => setSettleBorrowSlot(e.target.value)}
              placeholder="0"
              className="input-field font-mono text-sm"
              disabled={phase !== 2}
            />
          </div>
        </div>

        {/* Revealed bids reference */}
        {phase === 2 && (lendBids.length > 0 || borrowBids.length > 0) && (
          <div className="bg-ghost-900 rounded-xl p-3 text-xs mb-4 space-y-2">
            <p className="text-ghost-400 font-medium">Revealed bids for reference:</p>
            {lendBids.map((b) => (
              <p key={b.slot} className="font-mono">
                Lend #{b.slot}: amt={Number(b.amount)} r_min={b.rate}
              </p>
            ))}
            {borrowBids.map((b) => (
              <p key={b.slot} className="font-mono">
                Borrow #{b.slot}: amt={Number(b.amount)} r_max={b.rate}
              </p>
            ))}
          </div>
        )}

        <button
          onClick={handleSettle}
          disabled={phase !== 2 || !isConnected || isPending || !settleRate}
          className="btn-primary w-full"
        >
          {isPending ? 'Settling...' : 'Settle Match'}
        </button>
      </div>
    </div>
  );
}

/** Pad a hex string or text to 32-byte Uint8Array */
function padTo32(input: string): Uint8Array {
  const clean = input.startsWith('0x') ? input.slice(2) : input;
  // If it looks like hex
  if (/^[0-9a-fA-F]+$/.test(clean) && clean.length <= 64) {
    const padded = clean.padStart(64, '0');
    return fromHex(padded);
  }
  // Fallback: encode as UTF-8 and pad
  const encoder = new TextEncoder();
  const raw = encoder.encode(input);
  const result = new Uint8Array(32);
  result.set(raw.slice(0, 32));
  return result;
}
