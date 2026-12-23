import { supabase } from '@/lib/supabaseClient'

/** Objets de la boîte bonus Winter (façon Mario Kart). */
export type ObjetBonus = 'telepherique' | 'avalanche' | 'boule' | 'igloo' | 'chocolat'

/** Ligne de challenge_bonuses. Le tirage et les effets se font en base (ouvrir_boite_bonus, lancer_boule). */
export interface Bonus {
  id: string
  challenge_id: string
  user_id: string
  /** Lundi de la semaine qui a donné la boîte (YYYY-MM-DD, Europe/Paris). */
  semaine: string
  objet: ObjetBonus
  cible_id: string | null
  delta: number
  /** Un igloo a pris le coup. */
  bloque: boolean
  created_at: string
  /** null : boule pas encore lancée, igloo encore debout. */
  joue_at: string | null
}

export const OBJETS: Record<ObjetBonus, { nom: string; effet: string }> = {
  telepherique: { nom: 'Téléphérique', effet: 'Tu montes d’un point sans bouger.' },
  avalanche: { nom: 'Avalanche', effet: 'Le mieux classé des autres perd un point.' },
  boule: { nom: 'Boule de neige', effet: 'Un point en moins pour la personne de ton choix.' },
  igloo: { nom: 'Igloo', effet: 'Il te protège du prochain coup.' },
  chocolat: { nom: 'Chocolat chaud', effet: 'Aucun effet, mais tu l’as mérité.' },
}

/** Ordre de défilement de la roulette. */
export const ROULETTE: ObjetBonus[] = ['igloo', 'boule', 'telepherique', 'chocolat', 'avalanche']

/** Lundi de la semaine en cours à Paris, comme la base le calcule. */
export function lundiParis(now: Date = new Date()): string {
  const jour = new Date(`${now.toLocaleDateString('fr-CA', { timeZone: 'Europe/Paris' })}T00:00:00Z`)
  jour.setUTCDate(jour.getUTCDate() - ((jour.getUTCDay() + 6) % 7))
  return jour.toISOString().slice(0, 10)
}

export async function ouvrirBoite(challengeId: string): Promise<Bonus> {
  const { data, error } = await supabase.rpc('ouvrir_boite_bonus', { p_challenge: challengeId })
  if (error || !data) throw error ?? new Error('Boîte vide')
  return data as Bonus
}

export async function lancerBoule(bonusId: string, cibleId: string): Promise<Bonus> {
  const { data, error } = await supabase.rpc('lancer_boule', { p_bonus: bonusId, p_cible: cibleId })
  if (error || !data) throw error ?? new Error('Lancer raté')
  return data as Bonus
}
