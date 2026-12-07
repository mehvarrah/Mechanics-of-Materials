import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createSrsCard,
  getDueSrsCards,
  getSrsDeckStats,
  MIN_EASE_FACTOR,
  reviewSrsCard,
} from './english_srs';
import {
  evaluateEnglishPlacement,
  getRecommendedSkillNode,
  mapWeightedPercentToCefr,
} from './english_placement';
import {
  awardMeaningfulXp,
  computeEnglishDashboardSummary,
  createEmptyEnglishState,
  recordExerciseOutcome,
  recordPlacementCompletion,
  recordSrsReviewOutcome,
  resolveMistakeEntry,
  toggleFavoriteEnglishTerm,
} from './english_progress';
import {
  FAC13_PLACEMENT_QUESTIONS,
  FAC13_SKILL_TREE,
} from '../data/fac13_placement_and_skills';
import { FAC13_BIBLIOGRAPHY } from '../data/fac13_bibliography';

test('SM-2 SRS progresses intervals on Good ratings and resets cleanly on lapse', () => {
  const day0 = new Date('2026-12-01T10:00:00.000Z');
  let card = createSrsCard({
    cardId: 'term:consolidation',
    termOrPrompt: 'consolidation',
    answer: 'تحکیم خاک',
    sourceKind: 'glossary',
    now: day0,
  });

  assert.equal(card.repetitions, 0);
  assert.equal(card.easeFactor, 2.5);

  // First Good review -> 1 day
  card = reviewSrsCard(card, 4, day0);
  assert.equal(card.repetitions, 1);
  assert.equal(card.intervalDays, 1);

  // Second Good review -> 6 days
  const day1 = new Date('2026-12-02T10:00:00.000Z');
  card = reviewSrsCard(card, 4, day1);
  assert.equal(card.repetitions, 2);
  assert.equal(card.intervalDays, 6);

  // Third Good review -> ~15 days
  const day7 = new Date('2026-12-08T10:00:00.000Z');
  card = reviewSrsCard(card, 4, day7);
  assert.equal(card.repetitions, 3);
  assert.equal(card.intervalDays, 15);

  // Lapse -> resets reps to 0, interval to 1, increments lapses, never drops below MIN_EASE_FACTOR
  const day22 = new Date('2026-12-23T10:00:00.000Z');
  for (let i = 0; i < 6; i++) {
    card = reviewSrsCard(card, 1, day22);
  }
  assert.equal(card.repetitions, 0);
  assert.equal(card.intervalDays, 1);
  assert.equal(card.lapses, 6);
  assert.ok(card.easeFactor >= MIN_EASE_FACTOR);

  const dueNow = getDueSrsCards({ [card.cardId]: card }, day22);
  assert.equal(dueNow.length, 0);
  const dueTomorrow = getDueSrsCards(
    { [card.cardId]: card },
    new Date('2026-12-25T10:00:00.000Z')
  );
  assert.equal(dueTomorrow.length, 1);
  assert.equal(getSrsDeckStats({ [card.cardId]: card }, day22).total, 1);
});

test('CEFR placement evaluator accurately classifies beginner, intermediate, and C2 civil learners', () => {
  assert.equal(mapWeightedPercentToCefr(0), 'Pre-A1');
  assert.equal(mapWeightedPercentToCefr(22), 'A1');
  assert.equal(mapWeightedPercentToCefr(38), 'A2');
  assert.equal(mapWeightedPercentToCefr(55), 'B1');
  assert.equal(mapWeightedPercentToCefr(70), 'B2');
  assert.equal(mapWeightedPercentToCefr(85), 'C1');
  assert.equal(mapWeightedPercentToCefr(96), 'C2');

  // All wrong -> Pre-A1
  const emptyRes = evaluateEnglishPlacement(FAC13_PLACEMENT_QUESTIONS, {});
  assert.equal(emptyRes.overallLevel, 'Pre-A1');
  assert.equal(emptyRes.espReadiness, 'foundation');
  assert.equal(emptyRes.recommendedNodeId, 'gen_pre_a1');

  // All correct -> C2 + advanced_esp -> msc_1264_track
  const allCorrectAnswers: Record<string, number> = {};
  for (const q of FAC13_PLACEMENT_QUESTIONS) {
    allCorrectAnswers[q.id] = q.correctIndex;
  }
  const topRes = evaluateEnglishPlacement(FAC13_PLACEMENT_QUESTIONS, allCorrectAnswers);
  assert.equal(topRes.overallLevel, 'C2');
  assert.equal(topRes.espReadiness, 'advanced_esp');
  assert.equal(topRes.score, FAC13_PLACEMENT_QUESTIONS.length);
  assert.equal(topRes.recommendedNodeId, 'msc_1264_track');

  const recNode = getRecommendedSkillNode(FAC13_SKILL_TREE, [], topRes);
  assert.equal(recNode?.id, 'msc_1264_track');
});

test('Learner progress tracks real XP, consecutive streaks, mistake notebook, SRS auto-enqueue, and achievements', () => {
  const day1 = new Date('2026-12-01T09:00:00.000Z');
  const day2 = new Date('2026-12-02T09:00:00.000Z');
  const day3 = new Date('2026-12-03T09:00:00.000Z');

  let state = createEmptyEnglishState();
  assert.equal(state.xpTotal, 0);
  assert.equal(state.currentStreak, 0);
  assert.equal(computeEnglishDashboardSummary(state, day1).accuracyPercent, null);

  // Placement completion awards 50 XP and unlocks CEFR Compass achievement
  const allCorrect: Record<string, number> = {};
  for (const q of FAC13_PLACEMENT_QUESTIONS) allCorrect[q.id] = q.correctIndex;
  const placement = evaluateEnglishPlacement(FAC13_PLACEMENT_QUESTIONS, allCorrect, day1);
  state = recordPlacementCompletion(state, placement, day1);
  assert.equal(state.xpTotal, 50);
  assert.equal(state.currentStreak, 1);
  assert.ok(state.unlockedAchievementIds.includes('ach_placement'));

  // Wrong exercise adds to mistake notebook and auto-creates SRS review card
  state = recordExerciseOutcome(
    state,
    {
      exerciseId: 'ex_passive_01',
      lessonId: 'eng_g_b1_01',
      skill: 'grammar',
      isCorrect: false,
      xpReward: 15,
      promptEn: 'Rebar ____ in tension zones.',
      userAnswer: 'place',
      correctAnswer: 'is placed',
      explanationFa: 'در متون فنی از ساختار مجهول استفاده می‌شود.',
    },
    day2
  );
  assert.equal(state.currentStreak, 2);
  assert.equal(state.mistakeNotebook.length, 1);
  assert.equal(state.mistakeNotebook[0].resolved, false);
  assert.ok(state.srsCards['mistake:ex_passive_01']);

  // Reviewing the SRS card on day 3 extends streak to 3 and unlocks 3-day streak badge
  state = recordSrsReviewOutcome(state, 'mistake:ex_passive_01', 4, day3);
  assert.equal(state.currentStreak, 3);
  assert.ok(state.unlockedAchievementIds.includes('ach_streak_3'));

  // Resolving mistake marks it resolved cleanly
  state = resolveMistakeEntry(state, state.mistakeNotebook[0].id);
  assert.equal(state.mistakeNotebook[0].resolved, true);

  // Saving 5 terms unlocks Civil Lexicon Builder and populates SRS deck
  for (let i = 1; i <= 5; i++) {
    state = toggleFavoriteEnglishTerm(state, `term_${i}`, `Term ${i}`, `معنی ${i}`, day3);
  }
  assert.equal(state.favoriteTermIds.length, 5);
  assert.ok(state.unlockedAchievementIds.includes('ach_esp_collector'));

  // Awarding 50 more XP unlocks First 100 XP
  state = awardMeaningfulXp(state, 50, 5, day3);
  assert.ok(state.xpTotal >= 100);
  assert.ok(state.unlockedAchievementIds.includes('ach_first_100xp'));
});

test('Faculty 13 skill tree covers Pre-A1..C2, all 7 Civil ESP domains, and M.Sc. 1264 with unique IDs and verified bibliography', () => {
  const nodeIds = new Set(FAC13_SKILL_TREE.map((n) => n.id));
  assert.equal(nodeIds.size, FAC13_SKILL_TREE.length);

  const espDomains = new Set(
    FAC13_SKILL_TREE.filter((n) => n.track === 'esp_civil').map((n) => n.civilDomain)
  );
  assert.equal(espDomains.size, 7);
  assert.ok(FAC13_SKILL_TREE.some((n) => n.track === 'msc_1264'));

  const bibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  assert.equal(bibIds.size, FAC13_BIBLIOGRAPHY.length);
  assert.ok(FAC13_BIBLIOGRAPHY.some((b) => b.tier === 'Core'));
  assert.ok(FAC13_BIBLIOGRAPHY.some((b) => b.tier === 'Supplementary'));
  assert.ok(FAC13_BIBLIOGRAPHY.some((b) => b.tier === 'Reference Library'));
});
