import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { getCurrentLocalWeekBounds } from '@/lib/weekBounds'
import { compterCourse } from '@/lib/course'
import { isSummitChallenge } from '@/lib/winter'
import type { Bonus } from '@/lib/bonus'
import { CHALLENGE_SELECT, type Challenge, type ChallengeProgress, type ChallengeRanking, type ProfileSummary } from '@/types'

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000

interface UseChallengeProgressResult {
  challenge: Challenge | null
  progress: ChallengeProgress | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

/**
 * Calcule la progression d'un défi (équipe + classement individuel).
 *
 * Variables :
 *  - N = nombre de participants
 *  - S = sessions_per_week_per_member
 *  - W_total = ceil((ends_at - starts_at) / 7j)
 *  - W_elapsed = clamp(now - starts_at, 0..W_total)
 *  - totalGoal = S × N × W_total
 *  - totalCompleted = SUM completed_workouts de tous les participants entre starts_at et min(now, ends_at)
 *  - pts(p) = nb completed_workouts entre max(starts_at, joined_at(p)) et min(now, ends_at)
 *    (rejoindre avant starts_at est possible : rien ne compte avant le départ)
 *  - Winter (défi à sommet) : les bonus de challenge_bonuses s'ajoutent aux pts (+1 / −1)
 *  - sessionsPerWeek(p) = séances / max(1, semaines depuis joined_at)
 */
export function useChallengeProgress(challengeId: string | null | undefined): UseChallengeProgressResult {
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [progress, setProgress] = useState<ChallengeProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!challengeId) {
      setChallenge(null)
      setProgress(null)
      setLoading(false)
      return
    }
    setError(null)
    setLoading(true)
    try {
      const { data: ch, error: e1 } = await supabase
        .from('challenges')
        .select(CHALLENGE_SELECT)
        .eq('id', challengeId)
        .maybeSingle()

      if (e1) throw e1
      if (!ch) {
        setChallenge(null)
        setProgress(null)
        return
      }
      const challengeRow = ch as Challenge
      setChallenge(challengeRow)

      const startsAt = new Date(challengeRow.starts_at)
      const endsAt = new Date(challengeRow.ends_at)
      const now = new Date()
      const windowEnd = endsAt < now ? endsAt : now
      // Avant starts_at, on peut déjà rejoindre mais rien ne compte encore :
      // aucune séance n'est lue, tout le monde est à 0 pt.
      const notStarted = now < startsAt

      // Participants + leur profile (jointure manuelle, pas de FK déclarée vers profiles)
      const { data: parts, error: e2 } = await supabase
        .from('challenge_participants')
        .select('user_id, joined_at')
        .eq('challenge_id', challengeRow.id)

      if (e2) throw e2
      const participants = (parts ?? []) as Array<{ user_id: string; joined_at: string }>
      const N = participants.length

      // Profils
      const userIds = participants.map((p) => p.user_id)
      let profilesById: Record<string, ProfileSummary> = {}
      if (userIds.length > 0) {
        const { data: profs, error: e3 } = await supabase
          .from('profiles')
          .select('id, display_name, avatar_id, avatar_url, username')
          .in('id', userIds)
        if (e3) throw e3
        profilesById = Object.fromEntries(
          (profs ?? []).map((p: ProfileSummary) => [p.id, p]),
        )
      }

      // Séances complétées par tous les participants dans la fenêtre du défi
      let totalCompleted = 0
      let weeklyCompleted = 0
      const seancesByUser: Record<string, number[]> = {}
      // Pour la course Winter : séances de la semaine et heure du dernier point
      // (à égalité, celui qui y était avant reste devant).
      const seancesSemaine: Record<string, number> = {}
      const lastPointByUser: Record<string, number> = {}
      const prevPointByUser: Record<string, number> = {}
      // Bornes de la semaine collective courante (lundi 00:00 → dimanche 23:59:59 heure locale).
      const weekBounds = getCurrentLocalWeekBounds(now)
      const weekStartMs = new Date(weekBounds.startISO).getTime()
      const weekEndMs = new Date(weekBounds.endISO).getTime()
      if (userIds.length > 0 && !notStarted) {
        const { data: cw, error: e4 } = await supabase
          .from('completed_workouts')
          .select('user_id, completed_at')
          .in('user_id', userIds)
          .gte('completed_at', startsAt.toISOString())
          .lte('completed_at', windowEnd.toISOString())

        if (e4) throw e4
        // Défense côté lecture : 1 séance max par utilisateur et par jour LOCAL.
        // (Filet de sécurité tant que la table tolère encore d'éventuels doublons —
        // cohérent avec getCurrentLocalWeekBounds qui raisonne aussi en heure locale.)
        const seenByUserDay = new Set<string>()
        for (const row of cw ?? []) {
          if (!row.user_id) continue
          // pts par utilisateur : on ne compte qu'à partir de son joined_at
          const part = participants.find((p) => p.user_id === row.user_id)
          if (!part) continue
          const completedAt = new Date(row.completed_at as string)
          if (completedAt < new Date(part.joined_at)) continue
          // YYYY-MM-DD en heure locale (toLocaleDateString('fr-CA') → "2026-05-10")
          const dayKey = completedAt.toLocaleDateString('fr-CA')
          const dedupKey = `${row.user_id}|${dayKey}`
          if (seenByUserDay.has(dedupKey)) continue
          seenByUserDay.add(dedupKey)
          ;(seancesByUser[row.user_id] ??= []).push(completedAt.getTime())
          totalCompleted += 1
          // Compteur hebdo collectif (groupe) — mêmes contraintes (>= joined_at).
          const ts = completedAt.getTime()
          if (ts >= weekStartMs && ts <= weekEndMs) {
            weeklyCompleted += 1
            seancesSemaine[row.user_id] = (seancesSemaine[row.user_id] ?? 0) + 1
          }
          if (ts > (lastPointByUser[row.user_id] ?? 0)) {
            if (lastPointByUser[row.user_id]) prevPointByUser[row.user_id] = lastPointByUser[row.user_id]
            lastPointByUser[row.user_id] = ts
          } else if (ts > (prevPointByUser[row.user_id] ?? 0)) {
            prevPointByUser[row.user_id] = ts
          }
        }
      }

      // Boîtes bonus (Winter). Table absente ou illisible : la course se joue sans.
      let bonus: Bonus[] | null = null
      if (isSummitChallenge(challengeRow)) {
        const { data: bs, error: e5 } = await supabase
          .from('challenge_bonuses')
          .select('*')
          .eq('challenge_id', challengeRow.id)
          .order('created_at', { ascending: false })
        if (!e5) bonus = (bs ?? []) as Bonus[]
      }

      const weeksTotal = Math.max(1, Math.ceil((endsAt.getTime() - startsAt.getTime()) / ONE_WEEK_MS))
      const elapsedMs = Math.min(now.getTime(), endsAt.getTime()) - startsAt.getTime()
      const weeksElapsed = Math.max(0, Math.min(weeksTotal, elapsedMs / ONE_WEEK_MS))

      const S = challengeRow.sessions_per_week_per_member
      const weeklyTarget = S * N
      const totalGoal = weeklyTarget * weeksTotal

      const ranking: ChallengeRanking[] = participants
        .map((p) => {
          const seances = seancesByUser[p.user_id] ?? []
          const inscrit = new Date(p.joined_at).getTime()
          const coups = (bonus ?? [])
            .filter((b) => b.cible_id === p.user_id && b.delta !== 0 && b.joue_at && new Date(b.joue_at).getTime() >= inscrit)
            .map((b) => ({ t: new Date(b.joue_at as string).getTime(), delta: b.delta }))
          const { pts, semaine, montee } = compterCourse(seances, coups, weekStartMs)
          // Moyenne depuis le départ réel de la personne : inscrite avant
          // starts_at, sa moyenne part de starts_at (pas de jours « à vide »).
          const fromMs = Math.max(new Date(p.joined_at).getTime(), startsAt.getTime())
          const personalElapsedWeeks = Math.max(
            1,
            (Math.min(now.getTime(), endsAt.getTime()) - fromMs) / ONE_WEEK_MS,
          )
          const sessionsPerWeek = seances.length / personalElapsedWeeks
          return {
            user_id: p.user_id,
            joined_at: p.joined_at,
            profile: profilesById[p.user_id],
            pts,
            sessionsPerWeek,
            ptsThisWeek: semaine,
            seancesSemaine: seancesSemaine[p.user_id] ?? 0,
            montee,
            lastPointAt: lastPointByUser[p.user_id] ? new Date(lastPointByUser[p.user_id]).toISOString() : null,
            prevPointAt: prevPointByUser[p.user_id] ? new Date(prevPointByUser[p.user_id]).toISOString() : null,
          }
        })
        .sort((a, b) => b.pts - a.pts)

      setProgress({
        totalCompleted,
        totalGoal,
        participantCount: N,
        weeklyTarget,
        weeklyCompleted,
        isExpired: endsAt.getTime() < now.getTime(),
        notStarted,
        weeksTotal,
        weeksElapsed,
        ranking,
        bonus,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }, [challengeId])

  useEffect(() => {
    void fetch()
  }, [fetch])

  return { challenge, progress, loading, error, refresh: fetch }
}
