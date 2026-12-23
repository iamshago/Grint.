import { useEffect, useRef, useState, type RefObject } from 'react'
import { ROULETTE, type ObjetBonus } from '@/lib/bonus'

/** Boules sur le câble : deux fois la série, pour qu'il y en ait toujours assez en vue. */
export const NB = ROULETTE.length * 2
/** Vitesse de croisière (boules par seconde). */
const V = 10
const SORTIE = 0.85 // les boules sortent de la boîte (s)
const ELAN = 0.45
const REPOS = 0.4 // le balancement s'amortit avant le gros plan
const PLAN = 0.65
const TREMBLE = 0.45

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const borne = (t: number) => Math.min(1, Math.max(0, t))
const doux = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const rebond = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2
/** Écart signé sur la boucle, entre -NB/2 et NB/2. */
const boucle = (d: number) => ((((d + NB / 2) % NB) + NB) % NB) - NB / 2

interface Cable {
  /** La boule tirée, une fois le câble arrêté. */
  gagnante: number | null
  /** Le givre fond : on voit l'objet. */
  degelee: boolean
}

/**
 * Le câble de la loterie : les boules sortent de la boîte, s'accrochent, filent, ralentissent et
 * s'arrêtent sur l'objet tiré en base. Puis la caméra recule : la tienne vient au centre et dégèle,
 * les quatre autres restent givrées là-haut. Un toucher saute la fin de la course.
 */
export function useCable(scene: RefObject<HTMLDivElement | null>, tirage: ObjetBonus | null): Cable & { passer: () => void } {
  const [etat, setEtat] = useState<Cable>({ gagnante: null, degelee: false })
  const tirageRef = useRef(tirage)
  const saute = useRef(false)
  useEffect(() => {
    tirageRef.current = tirage
  })

  useEffect(() => {
    const el = scene.current
    if (!el) return
    const boules = Array.from(el.querySelectorAll<HTMLElement>('[data-boule]'))
    const cable = el.querySelector<HTMLElement>('[data-cable]')
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const debut = performance.now()
    let avant = debut
    let p = 0 // position du câble, en boules
    let v = 0
    let angle = 0
    let tour = 0
    let frein: { p0: number; d: number; t0: number; duree: number; k: number } | null = null
    let arret: number | null = null
    let annonce = 0
    let image = 0

    const dessiner = (now: number) => {
      const t = (now - debut) / 1000
      const dt = Math.min(0.032, (now - avant) / 1000)
      avant = now
      const vAvant = v

      if (arret === null) {
        const recu = tirageRef.current
        if (recu && !frein && (calme || t > SORTIE + ELAN + 0.3)) {
          let q = Math.ceil(p + 6)
          while (ROULETTE[q % ROULETTE.length] !== recu) q++
          frein = { p0: p, d: q - p, t0: t, duree: (3 * (q - p)) / V, k: q % NB }
        }
        if (frein) {
          const u = calme || saute.current ? 1 : borne((t - frein.t0) / frein.duree)
          p = frein.p0 + frein.d * (1 - (1 - u) ** 3)
          v = V * (1 - u) ** 2
          if (u === 1) {
            v = 0
            arret = t
            setEtat({ gagnante: frein.k, degelee: false })
          }
        } else if (!calme) {
          v = V * borne((t - SORTIE) / ELAN) ** 2
          p += v * dt
        }
      }

      // Balancement : les boules traînent derrière le câble, puis repartent en avant quand il s'arrête
      tour += (-70 * (angle - v * 1.7) - 4.2 * tour + (vAvant - v) * -3) * dt
      angle += tour * dt

      const apres = arret === null ? 0 : calme ? 9 : t - arret
      const e = doux(borne((apres - REPOS) / PLAN))
      if (annonce === 0 && apres > REPOS + PLAN + (calme ? 0 : TREMBLE)) {
        annonce = 1
        setEtat({ gagnante: frein?.k ?? null, degelee: true })
      }

      const L = el.clientWidth
      const H = el.clientHeight
      const pas = mix(176, L * 0.19, e)
      const y0 = mix(H * 0.26, H * 0.11, e)
      const pente = mix(0.11, 0.06, e)
      if (cable) {
        cable.style.transform = `translate(${L / 2 - 400}px, ${y0}px) rotate(${-Math.atan(pente)}rad)`
        cable.style.opacity = String(borne(t / 0.35))
      }
      boules.forEach((b, k) => {
        const d = boucle(p - k)
        const loin = Math.abs(d)
        const mienne = arret !== null && frein?.k === k
        const vue = mienne || loin * pas < L / 2 + 110
        b.style.visibility = vue && (e < 0.5 || loin < 2.5) ? 'visible' : 'hidden'
        if (!vue) return
        const centre = Math.max(0, 1 - loin)
        let x = L / 2 + d * pas
        let y = y0 - pente * d * pas
        let s = mix(0.56 + 0.24 * centre, 0.27, e)
        let o = mix(0.6 + 0.4 * centre, 0.9, e)
        let r = angle
        if (mienne) {
          s = mix(0.8, 1.05, e)
          x = L / 2
          y = mix(y0, H * 0.4 - 128 * 1.05, e)
          o = 1
          r = angle * (1 - e)
          b.style.zIndex = '3'
        } else if (t < SORTIE + 0.1 && !calme) {
          // Elles jaillissent de la boîte et s'accrochent, l'une après l'autre
          const u = borne((t - (d + 2) * 0.07) / 0.58)
          const w = rebond(u)
          const arc = Math.sin(u * Math.PI) * 60
          x = mix(L / 2, x, w)
          y = mix(H * 0.42, y, w) - arc
          s *= mix(0.3, 1, u)
          o *= borne(u * 5)
          r += (1 - u) * d * 40
        }
        b.style.opacity = o.toFixed(3)
        b.style.transform = `translate(${(x - 100).toFixed(2)}px, ${(y - 6).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`
      })
      // Une fois tout posé, plus rien à redessiner
      if (annonce && apres > REPOS + PLAN + 2.5) return
      image = requestAnimationFrame(dessiner)
    }
    image = requestAnimationFrame(dessiner)
    return () => cancelAnimationFrame(image)
  }, [scene])

  return {
    ...etat,
    passer: () => {
      saute.current = true
    },
  }
}
