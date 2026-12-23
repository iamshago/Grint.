/** Points d'une personne dans la course, séances et bonus rejoués dans l'ordre. */
export interface PointsCourse {
  pts: number
  /** Points gagnés (ou perdus) depuis lundi. */
  semaine: number
  /** Heure (ISO) où chaque point a été atteint pour la première fois : montee[7] = le 8e point.
   *  Un coup reçu fait perdre un point, pas une médaille déjà gagnée. */
  montee: string[]
}

/**
 * Une séance = +1 ; un bonus = +1 ou −1 ; jamais sous zéro.
 * Même calcul que challenge_points (supabase/migrations/20261223_winter_bonus.sql).
 */
export function compterCourse(seances: number[], bonus: Array<{ t: number; delta: number }>, lundi: number): PointsCourse {
  const faits = [...seances.map((t) => ({ t, delta: 1 })), ...bonus].sort((a, b) => a.t - b.t)
  const montee: string[] = []
  let pts = 0
  let avantLundi = 0
  for (const f of faits) {
    pts = Math.max(0, pts + f.delta)
    if (pts > montee.length) montee.push(new Date(f.t).toISOString())
    if (f.t < lundi) avantLundi = pts
  }
  return { pts, semaine: pts - avantLundi, montee }
}
