import type { ReactNode } from 'react'
import type { ObjetBonus } from '@/lib/bonus'

/** Dégradé vertical ; `id` partagé entre les copies d'un même dessin (elles sont identiques). */
const G = ({ id, de, a, x2 = 0, y2 = 1 }: { id: string; de: string; a: string; x2?: number; y2?: number }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
    <stop offset="0" stopColor={de} />
    <stop offset="1" stopColor={a} />
  </linearGradient>
)

const DESSINS: Record<ObjetBonus, ReactNode> = {
  telepherique: (
    <>
      <defs>
        <G id="oTc" de="#fff6bd" a="#efcf4a" />
        <G id="oTb" de="#d9b534" a="#a98516" />
        <G id="oTv" de="#8fb4ff" a="#22357e" y2={1} x2={0.6} />
        <G id="oN" de="#ffffff" a="#cfd9f2" />
      </defs>
      <path d="M2 24 94 8" stroke="#aab4cf" strokeWidth="3" strokeLinecap="round" />
      <g className="objet-cabine">
        <circle cx="42" cy="15" r="4.500" fill="#7f8aa8" /><circle cx="54" cy="13" r="4.500" fill="#7f8aa8" />
        <circle cx="42" cy="15" r="1.600" fill="#e6ebf8" /><circle cx="54" cy="13" r="1.600" fill="#e6ebf8" />
        <path d="M40 19h16l-4 6h-8Z" fill="#5d6785" />
        <path d="M48 24v14" stroke="#7f8aa8" strokeWidth="4" strokeLinecap="round" />
        <path d="M22 38h52a8 8 0 0 1 8 8l-3 32a10 10 0 0 1-10 9H27a10 10 0 0 1-10-9l-3-32a8 8 0 0 1 8-8Z" fill="url(#oTc)" />
        <path d="M16 68h64l-1 10a10 10 0 0 1-10 9H27a10 10 0 0 1-10-9Z" fill="url(#oTb)" />
        <path d="M22 46h15v17H23.500Z M41 46h14v17H41Z M59 46h15l-1.500 17H59Z" fill="url(#oTv)" stroke="#8c6d10" strokeOpacity=".35" strokeLinejoin="round" />
        <path d="m26 61 7-14h3l-7 14ZM44 61l7-14h2l-7 14Z" fill="#fff" opacity=".45" />
        <path d="M12 42c1-7 8-9 14-7 5-5 13-4 17-1 5-4 13-3 16 1 6-3 14 0 14 1 6-1 10 2 10 6 0 5-6 5-8 1-2 7-9 6-10 0-4 5-11 4-12-1-3 7-12 6-13 0-4 5-11 4-12-1-3 6-9 5-10 1-2 4-7 4-6 0Z" fill="url(#oN)" />
        <rect x="26" y="74" width="44" height="3" rx="1.500" fill="#fff2a8" opacity=".6" />
      </g>
    </>
  ),
  avalanche: (
    <>
      <defs>
        <G id="oAm" de="#86a5ff" a="#2f4bb8" />
        <G id="oAo" de="#3f5cc8" a="#1a2a75" />
        <G id="oAn" de="#ffffff" a="#d3ddf6" />
        <radialGradient id="oAb" cx=".36" cy=".28" r=".8"><stop offset="0" stopColor="#fff" /><stop offset=".6" stopColor="#dfe7fa" /><stop offset="1" stopColor="#9fb0dd" /></radialGradient>
      </defs>
      <path d="M4 82 40 14q5-8 10 0l42 68Z" fill="url(#oAm)" />
      <path d="M45 10q3 0 5 4l42 68H54l-8-30 6-14Z" fill="url(#oAo)" />
      <path d="M40 14q5-8 10 0l15 24-9-3-5 9-7-8-7 7-5-8-7 3Z" fill="url(#oAn)" />
      <path d="M46 10q2 1 4 4l15 24-9-3-5 9-2-3 3-13Z" fill="#b9c7ee" />
      <g className="objet-eboulis">
        <circle cx="62" cy="50" r="5" fill="url(#oAb)" /><circle cx="33" cy="54" r="4" fill="url(#oAb)" /><circle cx="50" cy="48" r="3" fill="#fff" />
        <circle cx="22" cy="72" r="13" fill="url(#oAb)" /><circle cx="74" cy="72" r="14" fill="url(#oAb)" /><circle cx="46" cy="67" r="17" fill="url(#oAb)" />
        <circle cx="33" cy="80" r="10" fill="url(#oAb)" /><circle cx="61" cy="80" r="11" fill="url(#oAb)" />
      </g>
      <rect x="4" y="81" width="88" height="9" rx="4.500" fill="url(#oAn)" />
    </>
  ),
  boule: (
    <>
      <defs>
        <radialGradient id="oBb" cx=".36" cy=".3" r=".78"><stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor="#e6ecfb" /><stop offset="1" stopColor="#8fa2d6" /></radialGradient>
        <G id="oBt" de="#ffee8c" a="#ffee8c" />
      </defs>
      <g className="objet-traits" stroke="#ffee8c" strokeWidth="4.500" strokeLinecap="round">
        <path d="M8 34h16" /><path d="M2 50h18" /><path d="M10 66h15" />
      </g>
      <circle cx="58" cy="50" r="33" fill="url(#oBb)" />
      <path d="M37 38c3-8 10-14 18-15" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M66 40c4-1 7 1 8 4M52 60c3 3 8 3 10 0M42 52c1 2 3 3 5 3M70 60c2 0 4-1 5-3" stroke="#a9b9e2" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="38" r="2.400" fill="#a9b9e2" /><circle cx="48" cy="70" r="2.400" fill="#93a5d6" /><circle cx="66" cy="73" r="2" fill="#8799cd" />
      <circle cx="88" cy="22" r="3.500" fill="#fff" /><circle cx="24" cy="80" r="3" fill="#dfe7fa" /><circle cx="90" cy="80" r="2.500" fill="#dfe7fa" />
    </>
  ),
  igloo: (
    <>
      <defs>
        <radialGradient id="oId" cx=".34" cy=".2" r=".95"><stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor="#dbe5fb" /><stop offset="1" stopColor="#8ea4dc" /></radialGradient>
        <G id="oIt" de="#f4f7ff" a="#a9bbe8" />
        <radialGradient id="oIp" cx=".5" cy="1" r=".9"><stop offset="0" stopColor="#ffee8c" /><stop offset=".5" stopColor="#d08a2c" /><stop offset="1" stopColor="#1b1d3a" /></radialGradient>
      </defs>
      <path d="M8 78a40 48 0 0 1 80 0Z" fill="url(#oId)" />
      <path d="M12 60h72M21 45h54M36 34h24M48 31v14M34 45v15M62 45v15M22 60v18M74 60v18M48 45v15" stroke="#93a8de" strokeOpacity=".8" strokeWidth="2.400" strokeLinecap="round" />
      <path d="M28 82V69a20 20 0 0 1 40 0v13Z" fill="url(#oIt)" />
      <path d="M28 69h9M59 69h9M33 56l7 6M63 56l-7 6M48 49v8" stroke="#8ea4dc" strokeWidth="2.200" strokeLinecap="round" />
      <path d="M36 82V70a12 12 0 0 1 24 0v12Z" fill="url(#oIp)" className="objet-feu" />
      <path d="M20 47c4-9 11-15 19-17" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="3" y="78" width="90" height="10" rx="5" fill="url(#oIt)" />
    </>
  ),
  chocolat: (
    <>
      <defs>
        <G id="oCm" de="#ff6a5c" a="#b9211c" x2={0.7} />
        <G id="oCc" de="#8d5233" a="#4b2513" />
        <G id="oCg" de="#ffffff" a="#e4e0ee" />
      </defs>
      <g className="objet-vapeur" fill="none" stroke="#dfe5f5" strokeWidth="4" strokeLinecap="round" opacity=".85">
        <path d="M32 24c-5-6 5-9 0-17" /><path d="M46 24c-5-6 5-9 0-17" /><path d="M60 24c-5-6 5-9 0-17" />
      </g>
      <path d="M72 46h6a11 11 0 0 1 0 23h-9" fill="none" stroke="#c22a24" strokeWidth="7" />
      <path d="M17 36h58v32a19 19 0 0 1-19 19H36a19 19 0 0 1-19-19Z" fill="url(#oCm)" />
      <path d="M17 56h58v8H17Z" fill="#f1f4fb" opacity=".92" />
      <path d="m20 60 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3" fill="none" stroke="#c22a24" strokeWidth="1.800" strokeLinejoin="round" />
      <path d="M24 44v22a13 13 0 0 0 5 10" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="46" cy="36" rx="29" ry="8.500" fill="#e84a3f" /><ellipse cx="46" cy="36.500" rx="25" ry="6.500" fill="url(#oCc)" />
      <rect x="30" y="26" width="15" height="11" rx="4" fill="url(#oCg)" transform="rotate(-12 37 31)" />
      <rect x="47" y="27" width="15" height="11" rx="4" fill="url(#oCg)" transform="rotate(14 54 32)" />
    </>
  ),
}

/** Dessin d'un objet de la boîte bonus. */
export default function ObjetIcone({ objet, taille, className }: { objet: ObjetBonus; taille: number; className?: string }) {
  return (
    <svg viewBox="0 0 96 96" width={taille} height={taille} fill="none" aria-hidden="true" className={className} style={{ display: 'block', overflow: 'visible' }}>
      {DESSINS[objet]}
    </svg>
  )
}
