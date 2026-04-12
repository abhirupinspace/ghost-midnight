import { useWallet } from '@/hooks/useWallet';
import { truncateAddress } from '@/utils/format';
import clsx from 'clsx';

export default function ConnectWallet() {
  const { isConnected, isConnecting, address, connect, disconnect } = useWallet();

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <div className="px-3 py-1.5 bg-surface-lighter rounded-lg border border-surface-border">
          <span className="text-xs font-mono text-phantom-green">
            {truncateAddress(address)}
          </span>
        </div>
        <button
          onClick={disconnect}
          className="px-3 py-1.5 text-xs text-ghost-400 hover:text-phantom-red transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={isConnecting}
      className={clsx(
        'px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200',
        'bg-phantom-green/90 text-ghost-950 hover:bg-phantom-green hover:shadow-lg hover:shadow-phantom-glow',
        isConnecting && 'opacity-60 cursor-wait',
      )}
    >
      {isConnecting ? (
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 border-2 border-ghost-950 border-t-transparent rounded-full animate-spin" />
          Connecting...
        </span>
      ) : (
        'Connect Lace'
      )}
    </button>
  );
}
