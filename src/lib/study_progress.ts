import type { StandardUniversityLesson } from '../data/university_lessons_types';
import { UNIVERSITY_FACULTIES } from '../data/university_faculties';
import { FA_CHAPTERS } from '../data/translations_fa';
import mecmoviesRaw from '../data/mecmovies.json';

export const STUDY_STORAGE_KEYS = {
  bookmarks: 'daneshkade_study_bookmarks_v1',
  notes: 'daneshkade_study_notes_v1',
  completedLessons: 'daneshkade_completed_lessons_v1',
  lastLesson: 'daneshkade_last_lesson_v1',
  legacyFac04Bookmarks: 'daneshkade_fac04_bookmarks',
  legacyFac04Notes: 'daneshkade_fac04_notes',
  legacyFac04Last: 'daneshkade_fac04_last_lesson',
  legacyFac03Bookmarks: 'daneshkade_fac03_bookmarks',
  legacyFac03Notes: 'daneshkade_fac03_notes',
  legacyFac03Last: 'daneshkade_fac03_last_lesson',
  mathMastery: 'daneshkade_math_mastery_v1',
} as const;

export const STUDY_PROGRESS_EVENT = 'daneshkade-study-progress-updated';

function emitProgressEvent() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STUDY_PROGRESS_EVENT));
    window.dispatchEvent(new Event('fac04-study-updated'));
    window.dispatchEvent(new Event('fac03-study-updated'));
  }
}

function readJsonArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readJsonMap(key: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function readCompletedLessonIds(): string[] {
  return readJsonArray(STUDY_STORAGE_KEYS.completedLessons);
}

export function toggleLessonCompleted(lessonId: string): string[] {
  if (typeof window === 'undefined') return [];
  const current = readCompletedLessonIds();
  const next = current.includes(lessonId)
    ? current.filter((x) => x !== lessonId)
    : [...current, lessonId];
  try {
    window.localStorage.setItem(STUDY_STORAGE_KEYS.completedLessons, JSON.stringify(next));
    emitProgressEvent();
  } catch {
    // Ignore storage restriction
  }
  return next;
}

export function readLessonBookmarks(): string[] {
  const unified = readJsonArray(STUDY_STORAGE_KEYS.bookmarks);
  const legacy04 = readJsonArray(STUDY_STORAGE_KEYS.legacyFac04Bookmarks);
  const legacy03 = readJsonArray(STUDY_STORAGE_KEYS.legacyFac03Bookmarks);
  if (legacy04.length === 0 && legacy03.length === 0) return unified;
  return Array.from(new Set([...unified, ...legacy04, ...legacy03]));
}

export function toggleLessonBookmark(lessonId: string): string[] {
  if (typeof window === 'undefined') return [];
  const current = readLessonBookmarks();
  const next = current.includes(lessonId)
    ? current.filter((x) => x !== lessonId)
    : [...current, lessonId];
  try {
    window.localStorage.setItem(STUDY_STORAGE_KEYS.bookmarks, JSON.stringify(next));
    window.localStorage.setItem(
      STUDY_STORAGE_KEYS.legacyFac04Bookmarks,
      JSON.stringify(next.filter((x) => x.startsWith('f4_')))
    );
    window.localStorage.setItem(
      STUDY_STORAGE_KEYS.legacyFac03Bookmarks,
      JSON.stringify(next.filter((x) => x.startsWith('f3_')))
    );
    emitProgressEvent();
  } catch {
    // Ignore storage restriction
  }
  return next;
}

export function readLessonNotes(): Record<string, string> {
  return {
    ...readJsonMap(STUDY_STORAGE_KEYS.legacyFac04Notes),
    ...readJsonMap(STUDY_STORAGE_KEYS.legacyFac03Notes),
    ...readJsonMap(STUDY_STORAGE_KEYS.notes),
  };
}

export function saveLessonNote(lessonId: string, note: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const next = { ...readLessonNotes() };
  if (note.trim().length === 0) {
    delete next[lessonId];
  } else {
    next[lessonId] = note;
  }
  try {
    window.localStorage.setItem(STUDY_STORAGE_KEYS.notes, JSON.stringify(next));
    const fac04Only: Record<string, string> = {};
    const fac03Only: Record<string, string> = {};
    for (const [k, v] of Object.entries(next)) {
      if (k.startsWith('f4_')) fac04Only[k] = v;
      if (k.startsWith('f3_')) fac03Only[k] = v;
    }
    window.localStorage.setItem(STUDY_STORAGE_KEYS.legacyFac04Notes, JSON.stringify(fac04Only));
    window.localStorage.setItem(STUDY_STORAGE_KEYS.legacyFac03Notes, JSON.stringify(fac03Only));
    emitProgressEvent();
  } catch {
    // Ignore storage restriction
  }
  return next;
}

export function readLastStudiedLesson(): { facultyId: string; lessonId: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEYS.lastLesson);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.facultyId === 'string' && typeof parsed.lessonId === 'string') {
        return parsed;
      }
    }
    const leg04 = window.localStorage.getItem(STUDY_STORAGE_KEYS.legacyFac04Last);
    if (leg04) return { facultyId: 'fac04', lessonId: leg04 };
    const leg03 = window.localStorage.getItem(STUDY_STORAGE_KEYS.legacyFac03Last);
    if (leg03) return { facultyId: 'fac03', lessonId: leg03 };
  } catch {
    // Ignore
  }
  return null;
}

export function writeLastStudiedLesson(facultyId: string, lessonId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STUDY_STORAGE_KEYS.lastLesson,
      JSON.stringify({ facultyId, lessonId })
    );
    if (facultyId === 'fac04') {
      window.localStorage.setItem(STUDY_STORAGE_KEYS.legacyFac04Last, lessonId);
    }
    if (facultyId === 'fac03') {
      window.localStorage.setItem(STUDY_STORAGE_KEYS.legacyFac03Last, lessonId);
    }
    emitProgressEvent();
  } catch {
    // Ignore
  }
}

export interface MathMasteryState {
  placementAnswers?: Record<string, number>;
  placementScore?: number;
  placementTotal?: number;
  recommendedTrackId?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K';
  remedialCourseIds?: string[];
  placementEvaluatedAt?: string;
}

export function readMathMasteryState(): MathMasteryState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEYS.mathMastery);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as MathMasteryState)
      : {};
  } catch {
    return {};
  }
}

export function saveMathPlacementResult(result: {
  answers: Record<string, number>;
  score: number;
  total: number;
  recommendedTrackId: MathMasteryState['recommendedTrackId'];
  remedialCourseIds: string[];
}): void {
  if (typeof window === 'undefined') return;
  try {
    const prev = readMathMasteryState();
    const next: MathMasteryState = {
      ...prev,
      placementAnswers: result.answers,
      placementScore: result.score,
      placementTotal: result.total,
      recommendedTrackId: result.recommendedTrackId,
      remedialCourseIds: result.remedialCourseIds,
      placementEvaluatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STUDY_STORAGE_KEYS.mathMastery, JSON.stringify(next));
    emitProgressEvent();
  } catch {
    // Ignore restricted storage
  }
}

export interface FacultyCurriculumNode {
  key: string;
  kind: 'lesson' | 'chapter' | 'advanced';
  targetId: string;
  code: string;
  titleFa: string;
  titleEn: string;
  groupFa: string;
  groupEn: string;
  moduleCount?: number;
}

const MEC_CHAPTERS = (mecmoviesRaw as {
  chapters: { id: string; num: number | null; title: string; movies: unknown[] }[];
}).chapters;

const FAC01_CHAPTER_IDS = [
  'ch01',
  'ch02',
  'ch03',
  'ch04',
  'ch05',
  'ch06',
  'ch07',
  'ch08',
  'ch09',
  'ch10',
  'ch11',
  'ch12',
  'ch13',
  'ch14',
  'ch15',
  'ch16',
];

export function buildFacultyCurriculum(
  facultyId: string,
  allLessons: Record<string, StandardUniversityLesson>
): FacultyCurriculumNode[] {
  const faculty = UNIVERSITY_FACULTIES.find((f) => f.id === facultyId);
  if (!faculty) return [];

  const nodes: FacultyCurriculumNode[] = [];
  const seenLessonIds = new Set<string>();

  for (const sub of faculty.subtopics) {
    const lid = sub.lessonId || sub.id;
    const lesson = sub.hasLesson ? allLessons[lid] : undefined;
    if (lesson && !seenLessonIds.has(lid)) {
      seenLessonIds.add(lid);
      let groupFa =
        facultyId === 'fac01'
          ? 'الف · دروس استاتیک (۷ درس جامع)'
          : 'دروس تخصصی ۱۶بخشی';
      let groupEn =
        facultyId === 'fac01'
          ? 'Part A · Statics (7 Comprehensive Lessons)'
          : 'Core 16-Section Curriculum';

      if (facultyId === 'fac05') {
        const primarySub = faculty.subtopics.find((s) => s.id === lid) || sub;
        const isTech = primarySub.track === 'concrete_tech';
        groupFa = isTech
          ? 'الف · مسیر تکنولوژی بتن (Concrete Technology)'
          : 'ب · مسیر تحلیل و طراحی سازه‌های بتن‌آرمه (RC Design)';
        groupEn = isTech
          ? 'Track A · Concrete Technology'
          : 'Track B · Reinforced Concrete Analysis & Design';
      } else if (facultyId === 'fac07') {
        const primarySub = faculty.subtopics.find((s) => s.id === lid) || sub;
        if (primarySub.track === 'chopra_part1') {
          groupFa = 'بخش اول چوپرا · سیستم‌های یک درجه آزادی (فصل ۱ تا ۸)';
          groupEn = 'Chopra Part I · Single-Degree-of-Freedom Systems (Ch. 1–8)';
        } else if (primarySub.track === 'chopra_part2') {
          groupFa = 'بخش دوم چوپرا · سیستم‌های چند درجه آزادی (فصل ۹ تا ۱۸)';
          groupEn = 'Chopra Part II · Multi-Degree-of-Freedom Systems (Ch. 9–18)';
        } else if (primarySub.track === 'chopra_part3') {
          groupFa = 'بخش سوم چوپرا · ساختمان‌های چندطبقه و آیین‌نامه‌ها (فصل ۱۹ تا ۲۳)';
          groupEn = 'Chopra Part III · Multistory Buildings & Codes (Ch. 19–23)';
        } else if (primarySub.track === 'chopra_appendices') {
          groupFa = 'ضمائم کتاب چوپرا (A، B، C و نمایه)';
          groupEn = 'Chopra Book Appendices (A, B, C & Index)';
        } else {
          groupFa = 'مهندسی زلزله کاربردی و مرورهای فشرده (دروس پایه fac07)';
          groupEn = 'Applied Earthquake Engineering & Quick Bridges (fac07 Base)';
        }
      } else if (facultyId === 'fac12') {
        const primarySub = faculty.subtopics.find((s) => s.id === lid) || sub;
        const trackLabels: Record<string, { fa: string; en: string }> = {
          math_track_a: { fa: 'مسیر A · پیش‌نیازها و جبران پایه', en: 'Track A · Prerequisites' },
          math_track_b: { fa: 'مسیر B · ریاضی عمومی ۱', en: 'Track B · Calculus I' },
          math_track_c: { fa: 'مسیر C · ریاضی عمومی ۲', en: 'Track C · Calculus II' },
          math_track_d: { fa: 'مسیر D · جبر خطی و ماتریس‌ها', en: 'Track D · Linear Algebra' },
          math_track_e: { fa: 'مسیر E · معادلات دیفرانسیل معمولی', en: 'Track E · ODEs' },
          math_track_f: { fa: 'مسیر F · ریاضیات مهندسی', en: 'Track F · Engineering Math' },
          math_track_g: { fa: 'مسیر G · محاسبات عددی', en: 'Track G · Numerical Methods' },
          math_track_h: { fa: 'مسیر H · آمار و احتمال مهندسی', en: 'Track H · Probability & Statistics' },
          math_track_i: { fa: 'مسیر I · بهینه‌سازی و تصمیم‌گیری', en: 'Track I · Optimization' },
          math_track_j: { fa: 'مسیر J · محاسبات علمی و برنامه‌نویسی', en: 'Track J · Scientific Computing' },
          math_track_k: { fa: 'مسیر K · ریاضیات پیشرفته عمران', en: 'Track K · Advanced Civil Math' },
        };
        const matched = primarySub.track ? trackLabels[primarySub.track] : undefined;
        if (matched) {
          groupFa = matched.fa;
          groupEn = matched.en;
        }
      }

      nodes.push({
        key: `lesson:${lid}`,
        kind: 'lesson',
        targetId: lid,
        code: lesson.code,
        titleFa: lesson.titleFa,
        titleEn: lesson.titleEn,
        groupFa,
        groupEn,
      });
    }
  }

  if (facultyId === 'fac01') {
    for (const chId of FAC01_CHAPTER_IDS) {
      const ch = MEC_CHAPTERS.find((c) => c.id === chId);
      if (!ch) continue;
      const faName = FA_CHAPTERS[ch.id] || ch.title;
      nodes.push({
        key: `chapter:${ch.id}`,
        kind: 'chapter',
        targetId: ch.id,
        code: ch.num !== null ? `Ch.${ch.num}` : 'App.',
        titleFa: ch.num !== null ? `فصل ${ch.num}: ${faName}` : faName,
        titleEn: ch.num !== null ? `Chapter ${ch.num}: ${ch.title}` : ch.title,
        groupFa: 'ب · کل مقاومت مصالح (۱۶ فصل و ۱۶۴ ماژول تعاملی)',
        groupEn: 'Part B · Complete Mechanics of Materials (16 Chapters · 164 Modules)',
        moduleCount: ch.movies.length,
      });
    }

    nodes.push(
      {
        key: 'advanced:buckling_columns',
        kind: 'advanced',
        targetId: 'buckling_columns',
        code: 'Adv.01',
        titleFa: 'کمانش ستون‌ها، اویلر و فرمول سکانت',
        titleEn: 'Column Buckling, Euler & Secant Formula',
        groupFa: 'ج · مباحث تکمیلی ستون و شکست',
        groupEn: 'Part C · Advanced Stability & Failure',
      },
      {
        key: 'advanced:failure_theories',
        kind: 'advanced',
        targetId: 'failure_theories',
        code: 'Adv.07',
        titleFa: 'تئوری‌های شکست (فون‌میسز، ترسکا و مور–کولمب)',
        titleEn: 'Failure Theories (Von Mises, Tresca & Mohr)',
        groupFa: 'ج · مباحث تکمیلی ستون و شکست',
        groupEn: 'Part C · Advanced Stability & Failure',
      }
    );
  }

  return nodes;
}

export interface ConcreteTrackProgressMetric {
  track: 'concrete_tech' | 'rc_design';
  lessonIds: string[];
  completedLessonIds: string[];
  completedCount: number;
  totalActiveLessons: number;
  totalPlannedModules: number;
  percentActiveLessons: number;
}

export interface ConcreteDualTrackProgress {
  concreteTech: ConcreteTrackProgressMetric;
  rcDesign: ConcreteTrackProgressMetric;
  overallCompletedCount: number;
  overallActiveLessons: number;
  overallPercentActive: number;
}

/**
 * Computes strictly independent completion percentages for Track A (Concrete Technology)
 * and Track B (RC Analysis & Design) while staying 100% compatible with existing `f5_*` storage.
 */
export function computeConcreteDualTrackProgress(
  completedIds: string[],
  allLessons: Record<string, StandardUniversityLesson>
): ConcreteDualTrackProgress {
  const faculty = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac05');
  const completedSet = new Set(completedIds);

  const techLessonIds: string[] = [];
  const rcLessonIds: string[] = [];
  const assigned = new Set<string>();

  if (faculty) {
    // First pass: direct primary lessons (sub.lessonId absent or equals sub.id)
    for (const sub of faculty.subtopics) {
      const lid = sub.lessonId || sub.id;
      if (!sub.hasLesson || !allLessons[lid]) continue;
      if (sub.lessonId && sub.lessonId !== sub.id) continue;
      if (assigned.has(lid)) continue;
      assigned.add(lid);
      if (sub.track === 'concrete_tech') techLessonIds.push(lid);
      else rcLessonIds.push(lid);
    }
    // Second pass: any lesson only referenced via alias
    for (const sub of faculty.subtopics) {
      const lid = sub.lessonId || sub.id;
      if (!sub.hasLesson || !allLessons[lid] || assigned.has(lid)) continue;
      assigned.add(lid);
      if (sub.track === 'concrete_tech') techLessonIds.push(lid);
      else rcLessonIds.push(lid);
    }
  }

  const buildMetric = (
    track: 'concrete_tech' | 'rc_design',
    ids: string[],
    plannedCount: number
  ): ConcreteTrackProgressMetric => {
    const done = ids.filter((id) => completedSet.has(id));
    const total = ids.length;
    return {
      track,
      lessonIds: ids,
      completedLessonIds: done,
      completedCount: done.length,
      totalActiveLessons: total,
      totalPlannedModules: plannedCount,
      percentActiveLessons: total > 0 ? Math.round((done.length / total) * 100) : 0,
    };
  };

  const concreteTech = buildMetric('concrete_tech', techLessonIds, 24);
  const rcDesign = buildMetric('rc_design', rcLessonIds, 21);
  const overallCompletedCount = concreteTech.completedCount + rcDesign.completedCount;
  const overallActiveLessons = concreteTech.totalActiveLessons + rcDesign.totalActiveLessons;

  return {
    concreteTech,
    rcDesign,
    overallCompletedCount,
    overallActiveLessons,
    overallPercentActive:
      overallActiveLessons > 0
        ? Math.round((overallCompletedCount / overallActiveLessons) * 100)
        : 0,
  };
}

export interface ChopraCourseProgressMetric {
  partId: 'part1_sdof' | 'part2_mdof' | 'part3_buildings' | 'appendices';
  completedCount: number;
  totalCount: number;
  percent: number;
}

export interface ChopraCourseProgressSummary {
  parts: ChopraCourseProgressMetric[];
  completedTotal: number;
  totalCanonicalNodes: number;
  overallPercent: number;
}

/**
 * Computes live progress across the 26 canonical Chopra nodes inside fac07
 * reading directly from the unified `daneshkade_completed_lessons_v1` storage.
 */
export function computeChopraCourseProgress(completedIds: string[]): ChopraCourseProgressSummary {
  const completedSet = new Set(completedIds);
  const faculty = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac07');
  const partMap: { id: ChopraCourseProgressMetric['partId']; track: string }[] = [
    { id: 'part1_sdof', track: 'chopra_part1' },
    { id: 'part2_mdof', track: 'chopra_part2' },
    { id: 'part3_buildings', track: 'chopra_part3' },
    { id: 'appendices', track: 'chopra_appendices' },
  ];

  const parts: ChopraCourseProgressMetric[] = partMap.map(({ id, track }) => {
    const ids = (faculty?.subtopics || [])
      .filter((s) => s.track === track && s.hasLesson)
      .map((s) => s.lessonId || s.id);
    const done = ids.filter((lid) => completedSet.has(lid)).length;
    return {
      partId: id,
      completedCount: done,
      totalCount: ids.length,
      percent: ids.length > 0 ? Math.round((done / ids.length) * 100) : 0,
    };
  });

  const completedTotal = parts.reduce((acc, p) => acc + p.completedCount, 0);
  const totalCanonicalNodes = parts.reduce((acc, p) => acc + p.totalCount, 0);

  return {
    parts,
    completedTotal,
    totalCanonicalNodes,
    overallPercent:
      totalCanonicalNodes > 0 ? Math.round((completedTotal / totalCanonicalNodes) * 100) : 0,
  };
}

export function getFacultyChapterIds(facultyId: string): string[] {
  if (facultyId === 'fac01') return FAC01_CHAPTER_IDS;
  return [];
}

export function getOwnerFacultyForChapter(_chapterId: string): 'fac01' {
  return 'fac01';
}
