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
      nodes.push({
        key: `lesson:${lid}`,
        kind: 'lesson',
        targetId: lid,
        code: lesson.code,
        titleFa: lesson.titleFa,
        titleEn: lesson.titleEn,
        groupFa:
          facultyId === 'fac01'
            ? 'الف · دروس استاتیک (۷ درس جامع)'
            : 'دروس تخصصی ۱۶بخشی',
        groupEn:
          facultyId === 'fac01'
            ? 'Part A · Statics (7 Comprehensive Lessons)'
            : 'Core 16-Section Curriculum',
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

export function getFacultyChapterIds(facultyId: string): string[] {
  if (facultyId === 'fac01') return FAC01_CHAPTER_IDS;
  return [];
}

export function getOwnerFacultyForChapter(_chapterId: string): 'fac01' {
  return 'fac01';
}
