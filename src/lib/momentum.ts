import { differenceInDays, isSameDay, subDays, isYesterday } from 'date-fns';

export const DEFAULT_DECAY_FACTOR = 0.92;
export const INERTIA_BREAK_THRESHOLD_DAYS = 7;
export const STREAK_THRESHOLD_DAYS = 7;
export const STREAK_BONUS_DURATION_DAYS = 3;
export const STREAK_MULTIPLIER = 1.2;
export const INERTIA_BREAK_MULTIPLIER = 3.0;

/**
 * Calculates the effort value (E_a) for an action.
 * E_a = ln(1 + duration_minutes) × impact_multiplier
 */
export function calculateEffort(
  durationMinutes: number,
  impactMultiplier: number = 1.0,
  isStreakActive: boolean = false,
  isInertiaBreak: boolean = false
): number {
  let effort = Math.log(1 + durationMinutes) * impactMultiplier;

  if (isInertiaBreak) {
    effort *= INERTIA_BREAK_MULTIPLIER;
  } else if (isStreakActive) {
    effort *= STREAK_MULTIPLIER;
  }

  return effort;
}

/**
 * Calculates the new momentum score (M_t).
 * M_t = (M_{t-1} × D^n) + Σ(E_a)
 */
export function calculateMomentum(
  prevMomentum: number,
  decayFactor: number,
  daysSinceLastAction: number,
  effortToday: number
): number {
  // Apply decay: M_t = M_{t-1} × (D ^ n)
  let decayedMomentum = prevMomentum * Math.pow(decayFactor, daysSinceLastAction);

  // If momentum reaches below 0.1, reset to 0
  if (decayedMomentum < 0.1) {
    decayedMomentum = 0;
  }

  return decayedMomentum + effortToday;
}

/**
 * Determines if the inertia break bonus should be applied.
 * If a user returns after momentum has been 0 for more than 7 days.
 */
export function checkInertiaBreak(
  currentMomentum: number,
  beachedAt: Date | null,
  today: Date = new Date()
): boolean {
  if (currentMomentum > 0 || !beachedAt) return false;
  
  const daysBeached = differenceInDays(today, beachedAt);
  return daysBeached > INERTIA_BREAK_THRESHOLD_DAYS;
}

/**
 * Updates the streak count based on the last action date.
 */
export function updateStreak(
  currentStreak: number,
  lastActionAt: Date | null,
  today: Date = new Date()
): { newStreak: number; multiplierActiveUntil: Date | null } {
  if (!lastActionAt) {
    return { newStreak: 1, multiplierActiveUntil: null };
  }

  if (isSameDay(lastActionAt, today)) {
    return { newStreak: currentStreak, multiplierActiveUntil: null }; // Already logged today
  }

  if (isYesterday(lastActionAt)) {
    const newStreak = currentStreak + 1;
    let multiplierActiveUntil = null;
    
    if (newStreak >= STREAK_THRESHOLD_DAYS) {
      // Apply 1.2x multiplier for the next 3 days
      multiplierActiveUntil = new Date(today);
      multiplierActiveUntil.setDate(today.getDate() + STREAK_BONUS_DURATION_DAYS);
    }
    
    return { newStreak, multiplierActiveUntil };
  }

  // Streak broken
  return { newStreak: 1, multiplierActiveUntil: null };
}

/**
 * Checks if the streak multiplier is currently active.
 */
export function isStreakMultiplierActive(
  multiplierActiveUntil: Date | null,
  today: Date = new Date()
): boolean {
  if (!multiplierActiveUntil) return false;
  return today <= multiplierActiveUntil;
}
