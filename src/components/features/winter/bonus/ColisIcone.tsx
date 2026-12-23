/** La boîte bonus : corps, couvercle enneigé et lumière séparés, pour qu'elle s'ouvre (classes colis-*). */
export default function ColisIcone({ taille, className }: { taille: number; className?: string }) {
  return (
    <svg viewBox="0 0 160 160" width={taille} height={taille} fill="none" aria-hidden="true" className={className} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <linearGradient id="cF" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stopColor="#fff3a6" /><stop offset=".55" stopColor="#fbdf62" /><stop offset="1" stopColor="#d9ae27" /></linearGradient>
        <linearGradient id="cC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff7c4" /><stop offset="1" stopColor="#ecc743" /></linearGradient>
        <linearGradient id="cN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#c9d5f3" /></linearGradient>
        <linearGradient id="cL" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff8d0" stopOpacity=".95" /><stop offset="1" stopColor="#ffee8c" stopOpacity="0" /></linearGradient>
        <linearGradient id="cR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#34373d" /><stop offset=".5" stopColor="#1b1d1f" /><stop offset="1" stopColor="#0d0e10" /></linearGradient>
      </defs>
      <path className="colis-lumiere" d="M30 66-8-70h176l-38 136Z" fill="url(#cL)" />
      <ellipse className="colis-ombre" cx="80" cy="150" rx="60" ry="8" fill="#05070f" opacity=".5" />
      <g>
        <ellipse className="colis-dedans" cx="80" cy="64" rx="54" ry="9" fill="#fff8d0" />
        <path d="M24 62h112v68a18 18 0 0 1-18 18H42a18 18 0 0 1-18-18Z" fill="url(#cF)" />
        <path d="M24 118c20 10 92 10 112 0v12a18 18 0 0 1-18 18H42a18 18 0 0 1-18-18Z" fill="#b98d12" opacity=".35" />
        <path d="M33 76v44" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" />
        <path d="M66 96a14.500 14.500 0 1 1 21.500 12.700c-5 2.900-7.500 5.300-7.500 10.300" stroke="url(#cR)" strokeWidth="10" strokeLinecap="round" />
        <circle cx="80" cy="133" r="6" fill="#1b1d1f" />
      </g>
      <g className="colis-couvercle">
        <rect x="16" y="40" width="128" height="30" rx="11" fill="url(#cC)" />
        <path d="M18 61h124a11 11 0 0 1-9 9H27a11 11 0 0 1-9-9Z" fill="#b98d12" opacity=".4" />
        <path d="M11 44c-2-14 9-22 22-20 6-11 24-14 34-6 10-8 28-6 34 4 12-5 25 0 28 6 13-2 23 6 20 17-2 8-12 8-15 0-2 15-18 15-20 1-4 9-17 9-20-1-3 19-23 18-26 0-4 10-18 10-21 0-4 13-19 11-20-1-3 8-15 8-16 0Z" fill="url(#cN)" />
        <path d="M34 32c5-7 14-9 22-6" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  )
}
