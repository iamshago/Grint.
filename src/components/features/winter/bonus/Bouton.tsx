interface BoutonProps {
  children: string
  onClick: () => void
  discret?: boolean
  disabled?: boolean
}

/** Bouton pleine largeur des écrans de la boîte bonus. */
export function Bouton({ children, onClick, discret = false, disabled = false }: BoutonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`block w-full max-w-[354px] mx-auto rounded-[12px] p-[16px] font-sans font-semibold text-[16px] leading-[24px] active:scale-[0.97] transition-transform duration-150 disabled:opacity-60 ${discret ? 'mt-[4px] text-bg-2' : 'bg-pr-1 text-tx-1'}`}
    >
      {children}
    </button>
  )
}
