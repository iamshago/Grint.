import type { ReactNode } from 'react'
import type { ObjetBonus } from '@/lib/bonus'

const DESSINS: Record<ObjetBonus | 'boite', ReactNode> = {
  boite: (
    <>
      <rect x="9" y="13" width="46" height="44" rx="10" fill="#ffee8c" />
      <path d="M9 45v2a10 10 0 0 0 10 10h26a10 10 0 0 0 10-10v-2a10 10 0 0 1-10 7H19a10 10 0 0 1-10-7Z" fill="#e3c94f" />
      <path d="M26 31.5a6.2 6.2 0 1 1 9.3 5.4c-2.2 1.3-3.2 2.3-3.2 4.4" fill="none" stroke="#1b1d1f" strokeWidth="4.6" strokeLinecap="round" />
      <circle cx="32" cy="48.4" r="2.8" fill="#1b1d1f" />
      <path d="M7 19c0-6 5-10 11-10h28c6 0 11 4 11 10 0 3.4-4.6 3.6-5.6.6-.9 5.6-7.4 5-8-.2-1.6 3-6 2.8-7-.4-1.200 6.400-9.200 6.200-10 .2-1.400 3.400-6 3-6.800-.6C18.600 22.600 7 25 7 19Z" fill="#f1f4fb" />
    </>
  ),
  telepherique: (
    <>
      <path d="M3 17 61 7" stroke="#989da6" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="32" cy="12" r="3.600" fill="#f1f4fb" />
      <path d="M32 12v13" stroke="#f1f4fb" strokeWidth="3" strokeLinecap="round" />
      <rect x="11" y="24" width="42" height="32" rx="9" fill="#ffee8c" />
      <path d="M11 46h42v1a9 9 0 0 1-9 9H20a9 9 0 0 1-9-9Z" fill="#e3c94f" />
      <rect x="16" y="30" width="9.500" height="12" rx="3" fill="#1b1d1f" />
      <rect x="27.300" y="30" width="9.500" height="12" rx="3" fill="#1b1d1f" />
      <rect x="38.500" y="30" width="9.500" height="12" rx="3" fill="#1b1d1f" />
      <path d="M12 25c3-4 7-5 11-4s6-1 10-1 6 2 10 1 7 1 9 4Z" fill="#f1f4fb" />
    </>
  ),
  avalanche: (
    <>
      <path d="M4 55 28 11a4 4 0 0 1 7 0l25 44Z" fill="#507fff" />
      <path d="M31.500 9a4 4 0 0 1 3.500 2l25 44H34Z" fill="#3a61cf" />
      <path d="m21.500 23 6.500-12a4 4 0 0 1 7 0l8 14-6-2-4 5-5-5Z" fill="#f1f4fb" />
      <circle cx="16" cy="49" r="9" fill="#dde0e7" />
      <circle cx="47" cy="50" r="9" fill="#dde0e7" />
      <circle cx="30" cy="46" r="11" fill="#f1f4fb" />
      <circle cx="40" cy="52" r="8" fill="#f1f4fb" />
      <circle cx="21" cy="54" r="7" fill="#f1f4fb" />
      <circle cx="44" cy="35" r="3.400" fill="#f1f4fb" />
      <circle cx="17" cy="35" r="2.400" fill="#f1f4fb" />
      <rect x="6" y="55" width="52" height="5" rx="2.500" fill="#f1f4fb" />
    </>
  ),
  boule: (
    <>
      <path d="M4 26h11M2 36h9M7 46h9" stroke="#ffee8c" strokeWidth="3" strokeLinecap="round" />
      <circle cx="38" cy="34" r="21" fill="#f1f4fb" />
      <path d="M57.600 26.500A21 21 0 0 1 22 47.500 21 21 0 0 0 57.600 26.500Z" fill="#bcc6de" />
      <path d="M29 27c2-4 5-6 9-6.500" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="44" cy="31" r="2" fill="#bcc6de" />
      <circle cx="35" cy="39" r="1.700" fill="#bcc6de" />
      <circle cx="30" cy="34" r="1.300" fill="#bcc6de" />
    </>
  ),
  igloo: (
    <>
      <path d="M5 52a27 30 0 0 1 54 0Z" fill="#f1f4fb" />
      <path d="M8 40h48M14 30h36M32 22v8M22 30v10M42 30v10M14 40v12M50 40v12" stroke="#a9b8dc" strokeWidth="2.200" strokeLinecap="round" />
      <path d="M20 54V46a12 12 0 0 1 24 0v8Z" fill="#dde6fb" />
      <path d="M25 54v-7a7 7 0 0 1 14 0v7Z" fill="#1b1d1f" stroke="#507fff" strokeWidth="2" />
      <rect x="3" y="51" width="58" height="6" rx="3" fill="#f1f4fb" />
    </>
  ),
  chocolat: (
    <>
      <path d="M22 17c-3-4 3-6 0-11M32 17c-3-4 3-6 0-11M42 17c-3-4 3-6 0-11" fill="none" stroke="#989da6" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M48 30h4a8 8 0 0 1 0 16h-5" fill="none" stroke="#e8413a" strokeWidth="5" />
      <path d="M12 24h38v21a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12Z" fill="#e8413a" />
      <path d="M12 41h38v4a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12Z" fill="#c22f29" />
      <ellipse cx="31" cy="24" rx="19" ry="5.500" fill="#6b3b24" />
      <rect x="21" y="18.500" width="9" height="7" rx="2.500" fill="#f1f4fb" transform="rotate(-10 25 22)" />
      <rect x="32" y="19" width="9" height="7" rx="2.500" fill="#fff" transform="rotate(12 36 22)" />
    </>
  ),
}

/** Dessin d'un objet de la boîte bonus (ou de la boîte elle-même). */
export default function ObjetIcone({ objet, taille, className }: { objet: ObjetBonus | 'boite'; taille: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={taille} height={taille} fill="none" aria-hidden="true" className={className} style={{ display: 'block' }}>
      {DESSINS[objet]}
    </svg>
  )
}
