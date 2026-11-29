const V = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700',
  secondary: 'bg-white text-brand-800 shadow-sm hover:bg-brand-50',
  outline: 'border border-gray-300 bg-white text-gray-800 shadow-sm hover:border-gray-400 hover:bg-gray-50',
  ghost: 'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
}
const S = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-12 px-6 text-[15px]' }
type P = { variant?: keyof typeof V; size?: keyof typeof S; className?: string }

/** Classes de botão para usar em <a> (links de CTA). Base em `.btn` (globals.css). */
export const btn = ({ variant = 'primary', size = 'md', className = '' }: P = {}) => `btn ${V[variant]} ${S[size]} ${className}`

export function BrandMark({ inverted = false, className = '' }: { inverted?: boolean; className?: string }) {
  const stroke = inverted ? '#0a845b' : '#fff'
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-lg shadow-sm ${inverted ? 'bg-white' : 'bg-brand-600'}`}>
        <svg width="20" height="20" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
          <path d="M 18 20 L 30 42 L 42 20" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M 24 32 L 28 36 L 36 26" stroke={stroke} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9" />
        </svg>
      </span>
      <span className={`text-lg font-bold tracking-tight ${inverted ? 'text-white' : 'text-gray-900'}`}>Venddi</span>
    </span>
  )
}
