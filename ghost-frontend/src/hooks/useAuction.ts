import { useCallback, useEffect } from 'react';
import { useAuctionStore } from '@/store/auctionStore';
import { useLoanStore } from '@/store/loanStore';
import { useWalletStore } from '@/store/walletStore';
import { computeCommitment, generateNonce, toHex } from '@/utils/commitment';
import toast from 'react-hot-toast';

export function useAuction() {
  const auction = useAuctionStore();
  const loanStore = useLoanStore();
  const { sdk, isConnected } = useWalletStore();

  // Load commitments from localStorage on mount
  useEffect(() => {
    auction.loadCommitments();
  }, []);

  // Refresh state from indexer
  const refreshState = useCallback(async () => {
    if (!sdk) return;
    auction.setLoading(true);
    try {
      const state = await sdk.refreshState();
      auction.updateFromLedger(state);
      loanStore.updateFromLedger(state);
    } catch (err: any) {
      console.error('Failed to refresh state:', err);
    } finally {
      auction.setLoading(false);
    }
  }, [sdk]);

  // Auto-refresh on mount and when connected
  useEffect(() => {
    refreshState();
    const interval = setInterval(refreshState, 15000);
    return () => clearInterval(interval);
  }, [refreshState, isConnected]);

  const submitLend = useCallback(
    async (amount: bigint, rate: bigint) => {
      if (!sdk || !isConnected) return;
      auction.setTxPending(true);
      auction.setError(null);

      try {
        const owner = await sdk.wallet.getOwnerBytes();
        const nonce = generateNonce();
        const commitment = await computeCommitment(amount, rate, nonce, owner);
        const hashHex = toHex(commitment);

        await sdk.contract.submitLend(commitment);

        auction.addCommitment({
          hash: hashHex,
          amount,
          rate,
          nonce: toHex(nonce),
          owner: toHex(owner),
          side: 'lend',
          epochNum: auction.epochNum,
          timestamp: Date.now(),
        });

        toast.success('Lend bid submitted');
        await refreshState();
      } catch (err: any) {
        auction.setError(err.message);
        toast.error('Failed to submit lend bid');
      } finally {
        auction.setTxPending(false);
      }
    },
    [sdk, isConnected, auction.epochNum],
  );

  const submitBorrow = useCallback(
    async (amount: bigint, rate: bigint) => {
      if (!sdk || !isConnected) return;
      auction.setTxPending(true);
      auction.setError(null);

      try {
        const owner = await sdk.wallet.getOwnerBytes();
        const nonce = generateNonce();
        const commitment = await computeCommitment(amount, rate, nonce, owner);
        const hashHex = toHex(commitment);

        await sdk.contract.submitBorrow(commitment);

        auction.addCommitment({
          hash: hashHex,
          amount,
          rate,
          nonce: toHex(nonce),
          owner: toHex(owner),
          side: 'borrow',
          epochNum: auction.epochNum,
          timestamp: Date.now(),
        });

        toast.success('Borrow bid submitted');
        await refreshState();
      } catch (err: any) {
        auction.setError(err.message);
        toast.error('Failed to submit borrow bid');
      } finally {
        auction.setTxPending(false);
      }
    },
    [sdk, isConnected, auction.epochNum],
  );

  const revealLend = useCallback(
    async (commitment: import('@/sdk/types').StoredCommitment) => {
      if (!sdk || !isConnected) return;
      auction.setTxPending(true);

      try {
        const { fromHex } = await import('@/utils/commitment');
        await sdk.contract.revealLend(
          fromHex(commitment.hash),
          fromHex(commitment.owner),
          commitment.amount,
          commitment.rate,
        );

        auction.removeCommitment(commitment.hash);
        toast.success('Lend bid revealed');
        await refreshState();
      } catch (err: any) {
        toast.error('Failed to reveal lend bid');
      } finally {
        auction.setTxPending(false);
      }
    },
    [sdk, isConnected],
  );

  const revealBorrow = useCallback(
    async (commitment: import('@/sdk/types').StoredCommitment, collateral: bigint) => {
      if (!sdk || !isConnected) return;
      auction.setTxPending(true);

      try {
        const { fromHex } = await import('@/utils/commitment');
        await sdk.contract.revealBorrow(
          fromHex(commitment.hash),
          fromHex(commitment.owner),
          commitment.amount,
          commitment.rate,
          collateral,
        );

        auction.removeCommitment(commitment.hash);
        toast.success('Borrow bid revealed');
        await refreshState();
      } catch (err: any) {
        toast.error('Failed to reveal borrow bid');
      } finally {
        auction.setTxPending(false);
      }
    },
    [sdk, isConnected],
  );

  return {
    ...auction,
    refreshState,
    submitLend,
    submitBorrow,
    revealLend,
    revealBorrow,
  };
}
