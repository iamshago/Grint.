import type { ChallengeProgress } from '@/types'
import { resolveAvatarSrc } from '@/lib/avatars'
import { firstNameOnly } from '@/lib/displayName'
import { sortRace } from '@/lib/winter'

export interface Personne {
  id: string
  nom: string
  avatar: string
  pts: number
  rang: number
}

/** Les participants dans l'ordre de la course, avec de quoi les afficher. */
export function personnesDe(progress: ChallengeProgress): Personne[] {
  return sortRace(progress.ranking).map((r, i) => ({
    id: r.user_id,
    nom: firstNameOnly(r.profile?.display_name) || r.profile?.username || '—',
    avatar: resolveAvatarSrc(r.profile),
    pts: r.pts,
    rang: i + 1,
  }))
}
