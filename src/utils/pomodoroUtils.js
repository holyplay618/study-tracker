// Pomodoro utilities
export const WORK_MIN = 25; // minutes
export const BREAK_MIN = 5; // minutes
export const WORK_DURATION = WORK_MIN * 60; // seconds
export const BREAK_DURATION = BREAK_MIN * 60; // seconds

/**
 * Returns the duration (seconds) for the given phase.
 * @param {'work'|'break'} phase
 */
export const getPhaseDuration = (phase) => (phase === 'work' ? WORK_DURATION : BREAK_DURATION);

/**
 * Toggles phase between 'work' and 'break'.
 * @param {'work'|'break'} current
 */
export const nextPhase = (current) => (current === 'work' ? 'break' : 'work');
