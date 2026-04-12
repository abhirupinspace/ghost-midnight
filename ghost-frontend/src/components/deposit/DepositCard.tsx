import { useState } from 'react';
import { useWalletStore } from '@/store/walletStore';
import { parseAmount, formatAmount } from '@/utils/format';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export default function DepositCard() {
  const { sdk, isConnected } = useWalletStore();
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async () => {
    if (!sdk || !amount) return;
    setIsPending(true);

    try {
      const owner = await sdk.wallet.getOwnerBytes();
      const parsedAmount = parseAmount(amount);

      if (mode === 'deposit') {
        await sdk.contract.deposit(owner, parsedAmount);
        toast.success(`Deposited ${amount}`);
      } else {
        await sdk.contract.withdraw(owner, parsedAmount);
        toast.success(`Withdrew ${amount}`);
      }

      setAmount('');
      // Refresh balance
      const balance = await sdk.wallet.getBalance();
      useWalletStore.setState({ balance });
    } catch (err: any) {
      toast.error(err.message || `Failed to ${mode}`);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-4">Manage Funds</h2>

      {/* Toggle */}
      <div className="flex bg-ghost-900 rounded-lg p-1 mb-4">
        {(['deposit', 'withdraw'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={clsx(
              'flex-1 py-2 rounded-md text-sm font-medium transition-all',
              mode === m
                ? 'bg-surface-lighter text-white shadow-sm'
                : 'text-ghost-500 hover:text-ghost-300',
            )}
          >
            {m === 'deposit' ? 'Deposit' : 'Withdraw'}
          </button>
        ))}
      </div>

      {/* Amount input */}
      <div className="mb-4">
        <label className="label">Amount</label>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="input-field pr-16 font-mono"
            min="0"
            step="0.01"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-ghost-500 text-sm">
            tDUST
          </span>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!isConnected || !amount || isPending}
        className={clsx(
          'w-full',
          mode === 'deposit' ? 'btn-primary' : 'btn-secondary',
        )}
      >
        {isPending ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            Processing...
          </span>
        ) : mode === 'deposit' ? (
          'Deposit'
        ) : (
          'Withdraw'
        )}
      </button>
    </div>
  );
}
