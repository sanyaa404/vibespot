import clsx from 'clsx'

export default function VibeChip({ vibe, count, active, onClick, size = 'sm' }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'vibe-chip',
        size === 'xs' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1',
        active
          ? 'bg-orange-100 border-orange-300 text-orange-700 font-semibold'
          : 'bg-cream-50 border-cream-300 text-stone-600 hover:bg-cream-100'
      )}
      style={vibe.color && !active ? { borderColor: vibe.color + '88' } : {}}
    >
      <span>{vibe.emoji}</span>
      <span>{vibe.name}</span>
      {count !== undefined && (
        <span className={clsx('ml-0.5', active ? 'text-orange-500' : 'text-stone-400')}>
          {count}
        </span>
      )}
    </button>
  )
}
