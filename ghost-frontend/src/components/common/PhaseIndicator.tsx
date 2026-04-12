import clsx from 'clsx';
import { PHASE_NAMES } from '@/sdk/types';

const PHASE_COLORS = [
  'bg-blue-500/20 text-blue-400 border-blue-500/30',     // BIDDING
  'bg-amber-500/20 text-amber-400 border-amber-500/30',  // REVEAL
  'bg-purple-500/20 text-purple-400 border-purple-500/30', // CLEARING
  'bg-phantom-green/20 text-phantom-green border-phantom-green/30', // ACTIVE
];

const PHASE_DESCRIPTIONS = [
  'Submit sealed bids — your amount and rate are hidden',
  'Reveal your bids — prove your commitment matches',
  'Operator settles matched pairs at clearing rate',
  'Loans active — borrowers may repay',
];

interface Props {
  phase: number;
  epochNum: number;
}

export default function PhaseIndicator({ phase, epochNum }: Props) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-ghost-400 text-sm">Epoch</span>
          <span className="font-mono font-bold text-lg">#{epochNum}</span>
        </div>
        <div
          className={clsx(
            'phase-badge border',
            PHASE_COLORS[phase] || PHASE_COLORS[0],
          )}
        >
          {PHASE_NAMES[phase] || 'UNKNOWN'}
        </div>
      </div>

      {/* Phase progress */}
      <div className="flex gap-1.5 mb-3">
        {PHASE_NAMES.map((name, i) => (
          <div key={name} className="flex-1 flex flex-col items-center gap-1.5">
            <div
              className={clsx(
                'h-1.5 w-full rounded-full transition-all duration-500',
                i < phase
                  ? 'bg-phantom-green'
                  : i === phase
                    ? 'bg-phantom-green animate-pulse-glow'
                    : 'bg-surface-lighter',
              )}
            />
            <span
              className={clsx(
                'text-[10px] uppercase tracking-wider',
                i === phase ? 'text-phantom-green font-semibold' : 'text-ghost-600',
              )}
            >
              {name}
            </span>
          </div>
        ))}
      </div>

      <p className="text-ghost-400 text-xs">{PHASE_DESCRIPTIONS[phase]}</p>
    </div>
  );
}
