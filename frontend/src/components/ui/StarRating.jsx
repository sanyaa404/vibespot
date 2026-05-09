import { Star } from 'lucide-react'
import clsx from 'clsx'

export default function StarRating({ value = 0, onChange, size = 18, readonly = false }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type={readonly ? 'button' : 'button'}
          onClick={() => !readonly && onChange?.(n)}
          className={clsx(
            'transition-transform',
            !readonly && 'hover:scale-110 cursor-pointer',
            readonly && 'cursor-default'
          )}
        >
          <Star
            size={size}
            strokeWidth={1.5}
            className={n <= value ? 'fill-amber-400 text-amber-400' : 'fill-none text-stone-300'}
          />
        </button>
      ))}
    </div>
  )
}
