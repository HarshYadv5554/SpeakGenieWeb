/**
 * Level Calculator Utility
 *
 * Calculates user level and progress based on total XP earned.
 * Formula: level = floor(totalXP / 100) + 1
 * Every 100 XP = 1 level (starting from level 1)
 */

export interface LevelInfo {
  level: number;              // Current level (1, 2, 3, ...)
  currentLevelXP: number;     // XP earned in current level (0-99)
  nextLevelXP: number;        // XP needed for next level (always 100)
  totalXP: number;            // Total lifetime XP
  progressPercentage: number; // Progress to next level (0-100%)
}

const XP_PER_LEVEL = 100;

/**
 * Calculate level information from total XP
 * @param totalXP Total XP earned by user
 * @returns Level information object
 */
export function calculateLevel(totalXP: number): LevelInfo {
  // Ensure totalXP is non-negative
  const safeTotal = Math.max(0, totalXP);

  // Calculate current level (starting from 1)
  const level = Math.floor(safeTotal / XP_PER_LEVEL) + 1;

  // Calculate XP in current level (remainder)
  const currentLevelXP = safeTotal % XP_PER_LEVEL;

  // XP needed for next level is always 100
  const nextLevelXP = XP_PER_LEVEL;

  // Calculate progress percentage
  const progressPercentage = (currentLevelXP / nextLevelXP) * 100;

  return {
    level,
    currentLevelXP,
    nextLevelXP,
    totalXP: safeTotal,
    progressPercentage
  };
}

/**
 * Calculate XP needed to reach a specific level
 * @param targetLevel Target level
 * @returns Total XP needed
 */
export function calculateXPForLevel(targetLevel: number): number {
  return targetLevel * XP_PER_LEVEL;
}

/**
 * Calculate how many levels will be gained from XP amount
 * @param xpAmount Amount of XP to add
 * @returns Number of levels that will be gained
 */
export function calculateLevelsGained(currentXP: number, xpAmount: number): number {
  const currentLevel = calculateLevel(currentXP).level;
  const newLevel = calculateLevel(currentXP + xpAmount).level;
  return newLevel - currentLevel;
}
