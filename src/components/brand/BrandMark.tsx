import { cn } from '@/lib/utils'

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg'
  withName?: boolean
  inverted?: boolean
  className?: string
}

const boxSize = { sm: 'h-8 w-8 rounded-lg', md: 'h-9 w-9 rounded-[10px]', lg: 'h-12 w-12 rounded-xl' }
const iconSize = { sm: 20, md: 22, lg: 30 }
const textSize = { sm: 'text-lg', md: 'text-xl', lg: 'text-2xl' }

/** Marca Venddi (símbolo V + check) — mesma geometria do logo original. */
export function BrandMark({ size = 'sm', withName = false, inverted = false, className }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'flex shrink-0 items-center justify-center shadow-sm',
          inverted ? 'bg-white' : 'bg-brand-600',
          boxSize[size]
        )}
        aria-hidden="true"
      >
        <svg width={iconSize[size]} height={iconSize[size]} viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
          <path d="M 18 20 L 30 42 L 42 20" stroke={inverted ? '#0a845b' : 'white'} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M 24 32 L 28 36 L 36 26" stroke={inverted ? '#0a845b' : 'white'} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9" />
        </svg>
      </span>
      {withName && (
        <span className={cn('font-bold tracking-tight', inverted ? 'text-white' : 'text-gray-900', textSize[size])}>Venddi</span>
      )}
    </span>
  )
}
