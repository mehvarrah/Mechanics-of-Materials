/**
 * Faculty 12: Mathematics & Computational Civil Engineering (fac12 / CE-000)
 * Aggregator for modular track lesson files (populated incrementally in Phases 3–8).
 */

import type { StandardUniversityLesson } from './university_lessons_types';
import { FAC12_TRACK_A_LESSONS } from './fac12_track_a_lessons';
import { FAC12_TRACK_B_LESSONS } from './fac12_track_b_lessons';
import { FAC12_TRACK_C_LESSONS } from './fac12_track_c_lessons';

export const FAC12_MATH_LESSONS: Record<string, StandardUniversityLesson> = {
  // Phase 3: Track A (Prerequisites), Track B (Calculus I), Track C (Calculus II)
  ...FAC12_TRACK_A_LESSONS,
  ...FAC12_TRACK_B_LESSONS,
  ...FAC12_TRACK_C_LESSONS,
  // Phase 4: Track D (Linear Algebra & Matrices)
  // Phase 5: Track E (ODEs) & Track F (Engineering Mathematics)
  // Phase 6: Track G (Numerical Methods) & Track J (Scientific Computing)
  // Phase 7: Track H (Engineering Probability & Statistics)
  // Phase 8: Track I (Optimization) & Track K (Advanced Civil Math)
};
