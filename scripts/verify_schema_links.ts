/**
 * Schema, Unique-ID, Translation Completeness, KaTeX Math Safety & Local-Asset Integrity Verifier.
 * Run with: npx tsx scripts/verify_schema_links.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';

import mecmoviesData from '../src/data/mecmovies.json';
import { FA_CHAPTERS, FA_MOVIES } from '../src/data/translations_fa';
import { SOLVED_PROBLEMS_BANK } from '../src/data/solved_problems_bank';
import { GRADED_EXAM_BANK } from '../src/data/exams_bank';
import {
  BEAM_DEFLECTION_CASES,
  CENTROID_SHAPES,
  FUNDAMENTAL_EQUATIONS_SUMMARY,
  INERTIA_SHAPES,
  MATERIAL_PROPERTIES_TABLE,
  STEEL_SHAPES_TABLE,
} from '../src/data/appendices_data';
import { FRAME_2D_PRESETS, SECTION_PROFILES } from '../src/lib/frame2d_engine';
import { BEAM_48_CATALOG } from '../src/lib/beam48_engine';
import { ADVANCED_TOPICS } from '../src/components/AdvancedTopicsView';
import { ADVANCED_TOPICS_GUIDES } from '../src/data/advanced_topics_data';
import { FAC02_STRUCTURAL_LESSONS } from '../src/data/fac02_structural_lessons';
import { FAC03_GEOTECH_LESSONS } from '../src/data/fac03_geotech_lessons';
import { FAC04_HIGHWAY_LESSONS } from '../src/data/fac04_highway_lessons';
import {
  FAC02_BIBLIOGRAPHY,
  FAC02_CURRICULUM_MODULES,
  FAC02_VIRTUAL_LABS_PLAN,
} from '../src/data/fac02_core_curriculum';
import { FAC03_BIBLIOGRAPHY } from '../src/data/fac03_core_curriculum';
import { FAC04_BIBLIOGRAPHY } from '../src/data/fac04_core_curriculum';
import { UNIVERSITY_FACULTIES } from '../src/data/university_faculties';
import { MECHANICS_CHAPTER_VISUALS } from '../src/data/mechanics_chapter_visuals';

let passed = 0;
let failed = 0;

function check(label: string, cond: boolean, detail = '') {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error(`❌ SCHEMA/LINK FAIL: ${label}${detail ? ' — ' + detail : ''}`);
  }
}

function assertUniqueIds(group: string, ids: string[]) {
  const seen = new Set<string>();
  const dups: string[] = [];
  for (const id of ids) {
    if (!id || typeof id !== 'string') {
      failed++;
      console.error(`❌ SCHEMA/LINK FAIL: ${group} contains empty/non-string ID`);
      continue;
    }
    if (seen.has(id)) dups.push(id);
    seen.add(id);
  }
  check(`${group} unique IDs (${ids.length} items)`, dups.length === 0, dups.join(', '));
}

function checkKatexStrict(label: string, latex: string) {
  try {
    const out = katex.renderToString(latex, {
      throwOnError: true,
      strict: false,
      trust: false,
      maxSize: 500,
      maxExpand: 200,
    });
    check(label, typeof out === 'string' && out.includes('katex'));
  } catch (err) {
    check(label, false, err instanceof Error ? err.message : String(err));
  }
}

console.log('=== 1. Verifying Catalog & Bank Unique IDs & Non-Empty Bilingual Fields ===');
const chapters = (mecmoviesData as {
  chapters: { id: string; num: number | null; title: string; movies: { file: string; title: string; thumb: string; comment: string }[] }[];
  assignments: { file: string; title: string; tooltip: string }[];
}).chapters;
const assignments = (mecmoviesData as {
  assignments: { file: string; title: string; tooltip: string }[];
}).assignments;

assertUniqueIds('mecmovies.chapters', chapters.map((c) => c.id));

const moduleKeys: string[] = [];
for (const ch of chapters) {
  const faCh = FA_CHAPTERS[ch.id];
  check(`FA_CHAPTERS[${ch.id}] populated`, Boolean(faCh && faCh.trim().length > 0));
  ch.movies.forEach((m, idx) => {
    const isDup = ch.id === 'ch12' && idx === 13;
    const key = isDup ? 'ch12/m12_14_dup' : `${ch.id}/${m.file}`;
    moduleKeys.push(key);
    check(`Movie ${key} has non-empty English title & comment`, Boolean(m.title?.trim() && m.comment?.trim()));
    if (!isDup) {
      const faM = FA_MOVIES[`${ch.id}/${m.file}`];
      check(`FA_MOVIES[${key}] has non-empty title & comment`, Boolean(faM?.title?.trim() && faM?.comment?.trim()));
    }
  });
}
assertUniqueIds('mecmovies.movies (164 unique module keys)', moduleKeys);

assertUniqueIds('SOLVED_PROBLEMS_BANK', SOLVED_PROBLEMS_BANK.map((p) => p.id));
for (const sp of SOLVED_PROBLEMS_BANK) {
  check(
    `SolvedProblem ${sp.id} bilingual titles & statements non-empty`,
    Boolean(sp.titleFa?.trim() && sp.titleEn?.trim() && sp.statementFa?.trim() && sp.statementEn?.trim())
  );
}

assertUniqueIds('GRADED_EXAM_BANK', GRADED_EXAM_BANK.map((q) => q.id));
for (const q of GRADED_EXAM_BANK) {
  check(
    `ExamQuestion ${q.id} bilingual prompt & explain non-empty`,
    Boolean(q.qFa?.trim() && q.qEn?.trim() && q.explainFa?.trim() && q.explainEn?.trim())
  );
  if (q.formulaTex) checkKatexStrict(`KaTeX ExamQuestion ${q.id}`, q.formulaTex);
}

assertUniqueIds('FRAME_2D_PRESETS', FRAME_2D_PRESETS.map((f) => f.id));
assertUniqueIds('SECTION_PROFILES', SECTION_PROFILES.map((s) => s.id));
assertUniqueIds('BEAM_48_CATALOG', BEAM_48_CATALOG.map((b) => b.code));
assertUniqueIds('ADVANCED_TOPICS', ADVANCED_TOPICS.map((t) => t.id));
for (const t of ADVANCED_TOPICS) {
  check(
    `AdvancedTopic ${t.id} has matching guide in ADVANCED_TOPICS_GUIDES`,
    Boolean(ADVANCED_TOPICS_GUIDES[t.id] && ADVANCED_TOPICS_GUIDES[t.id].lessonSections.length >= 1)
  );
  t.equations.forEach((eq, i) => checkKatexStrict(`KaTeX AdvancedTopic ${t.id}[${i}]`, eq));
}

assertUniqueIds('CENTROID_SHAPES', CENTROID_SHAPES.map((s) => s.id));
assertUniqueIds('INERTIA_SHAPES', INERTIA_SHAPES.map((s) => s.id));
assertUniqueIds('BEAM_DEFLECTION_CASES', BEAM_DEFLECTION_CASES.map((b) => b.id));
check('STEEL_SHAPES_TABLE non-empty', STEEL_SHAPES_TABLE.length >= 8);
check('MATERIAL_PROPERTIES_TABLE non-empty', MATERIAL_PROPERTIES_TABLE.length >= 10);
for (const grp of FUNDAMENTAL_EQUATIONS_SUMMARY) {
  grp.equations.forEach((eqItem, idx) => checkKatexStrict(`KaTeX Appendix E ${grp.titleEn}[${idx}]`, eqItem.latex));
}

console.log('=== 2. Verifying Public Legacy Assignment Files & Zero Broken Local Refs ===');
const publicDir = path.resolve(process.cwd(), 'public');
const assignDir = path.join(publicDir, 'assignments');
const expectedAssignPages = ['index.html', ...assignments.map((a) => a.file)];
const uniqueAssignPages = Array.from(new Set(expectedAssignPages));

for (const fileName of uniqueAssignPages) {
  const fullPath = path.join(assignDir, fileName);
  const exists = fs.existsSync(fullPath);
  check(`public/assignments/${fileName} exists on disk`, exists);
  if (!exists) continue;
  const html = fs.readFileSync(fullPath, 'utf-8');
  const hasBootstrap = /\.\.\/css\/bootstrap|\.\.\/js\/mathjax/i.test(html);
  check(`public/assignments/${fileName} free of dead ../css/bootstrap or ../js/mathjax`, !hasBootstrap);
  const hasAppRedirect = /\/#(?:assignments|solved|home|chapters)/i.test(html);
  check(`public/assignments/${fileName} redirects to valid SPA hash`, hasAppRedirect);

  // Check any local href/src (excluding external http/https and #spa-hash) resolves on disk or SPA root
  const attrRegex = /(?:href|src)=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(html)) !== null) {
    const ref = match[1].trim();
    if (!ref || ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('/#') || ref.startsWith('#')) {
      continue;
    }
    const cleanRef = ref.split('?')[0].split('#')[0];
    const resolved = cleanRef.startsWith('/')
      ? path.join(publicDir, cleanRef.slice(1))
      : path.resolve(assignDir, cleanRef);
    check(`Local asset ref "${ref}" in assignments/${fileName} resolves on disk`, fs.existsSync(resolved), resolved);
  }
}

console.log('=== 3. Verifying index.html & manifest/meta Integrity ===');
const indexHtmlPath = path.resolve(process.cwd(), 'index.html');
check('Root index.html exists', fs.existsSync(indexHtmlPath));
if (fs.existsSync(indexHtmlPath)) {
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
  check('index.html has MecMovies title & description', indexHtml.includes('MecMovies') && indexHtml.includes('name="description"'));
  check('index.html has og:title & og:description', indexHtml.includes('og:title') && indexHtml.includes('og:description'));
}

console.log('=== 4. Verifying Faculty 3 Visual Figure Assets Exist on Disk ===');
for (const [lessonKey, lesson] of Object.entries(FAC03_GEOTECH_LESSONS)) {
  if (!lesson.visualFigures || lesson.visualFigures.length === 0) continue;
  for (const fig of lesson.visualFigures) {
    const cleanRef = fig.src.split('?')[0].split('#')[0];
    const resolved = cleanRef.startsWith('/')
      ? path.join(publicDir, cleanRef.slice(1))
      : path.resolve(publicDir, cleanRef);
    check(`Lesson ${lessonKey} visualFigure "${fig.src}" exists in public/`, fs.existsSync(resolved), resolved);
  }
}

console.log('=== 4B. Verifying Faculty 2 Visual Figures & KaTeX Integrity ===');
for (const [lessonKey, lesson] of Object.entries(FAC02_STRUCTURAL_LESSONS)) {
  lesson.formulas.forEach((f, idx) => checkKatexStrict(`KaTeX ${lessonKey}.formulas[${idx}]`, f.latex));
  if (!lesson.visualFigures || lesson.visualFigures.length === 0) continue;
  for (const fig of lesson.visualFigures) {
    const cleanRef = fig.src.split('?')[0].split('#')[0];
    const resolved = cleanRef.startsWith('/')
      ? path.join(publicDir, cleanRef.slice(1))
      : path.resolve(publicDir, cleanRef);
    check(`Lesson ${lessonKey} visualFigure "${fig.src}" exists in public/`, fs.existsSync(resolved), resolved);
  }
}

console.log('=== 5. Verifying Strength of Materials (ch01..ch16) Visual Pack & Local Image Assets ===');
for (const ch of chapters) {
  const vp = MECHANICS_CHAPTER_VISUALS[ch.id];
  check(`Chapter ${ch.id} has visual pack (photo + diagram + table)`, Boolean(vp && vp.photo?.src && vp.table?.rows?.length >= 3));
  if (vp?.photo?.src) {
    const cleanRef = vp.photo.src.split('?')[0].split('#')[0];
    const resolved = cleanRef.startsWith('/')
      ? path.join(publicDir, cleanRef.slice(1))
      : path.resolve(publicDir, cleanRef);
    check(`Chapter ${ch.id} visual photo "${vp.photo.src}" exists in public/`, fs.existsSync(resolved), resolved);
  }
}

console.log('=== 6. Verifying Academic Bibliography References Across Core Faculties ===');
const validBibIds = new Set<string>([
  ...FAC02_BIBLIOGRAPHY.map((b) => b.id),
  ...FAC03_BIBLIOGRAPHY.map((b) => b.id),
  ...FAC04_BIBLIOGRAPHY.map((b) => b.id),
]);
for (const [facName, dict] of [
  ['fac02', FAC02_STRUCTURAL_LESSONS],
  ['fac03', FAC03_GEOTECH_LESSONS],
  ['fac04', FAC04_HIGHWAY_LESSONS],
] as const) {
  const seen = new Set<string>();
  for (const lesson of Object.values(dict)) {
    if (seen.has(lesson.subtopicId)) continue;
    seen.add(lesson.subtopicId);
    for (const bid of lesson.academicExt?.bibliographyIds ?? []) {
      check(`${facName}/${lesson.subtopicId} bibliographyId "${bid}" resolves`, validBibIds.has(bid));
    }
  }
}

console.log('=== 7. Verifying Faculty 2 (Structural Analysis — CE-200) Phases 1–13 Complete Integrity ===');
{
  const fac02Meta = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac02');
  check('fac02 exists in UNIVERSITY_FACULTIES', Boolean(fac02Meta));
  const subtopics = fac02Meta?.subtopics ?? [];
  check('fac02 has 22 complete subtopics (SA-101 through SA-420)', subtopics.length === 22, `found ${subtopics.length}`);
  assertUniqueIds('fac02.subtopics', subtopics.map((s) => s.id));

  for (const st of subtopics) {
    const lesson = FAC02_STRUCTURAL_LESSONS[st.id];
    check(`fac02 subtopic ${st.id} exists in FAC02_STRUCTURAL_LESSONS`, Boolean(lesson));
    if (lesson) {
      check(`fac02 lesson ${st.id} has academicExt + interactiveSandboxType`, Boolean(lesson.academicExt?.interactiveSandboxType));
      check(
        `fac02 lesson ${st.id} has prereqs, tieredExamples & interactiveWalkthroughs`,
        Boolean(
          (lesson.academicExt?.beforeYouStartPrereqs?.length ?? 0) >= 1 &&
          (lesson.academicExt?.tieredExamples?.length ?? 0) >= 1 &&
          (lesson.academicExt?.interactiveWalkthroughs?.length ?? 0) >= 1
        )
      );
    }
  }

  // Verify exact 1..171 topic coverage with zero gaps or duplicates
  const coveredTopics = new Set<number>();
  for (const mod of FAC02_CURRICULUM_MODULES) {
    check(`fac02 module ${mod.code} has at least 1 active lessonId`, mod.existingLessonIds.length >= 1);
    for (const lid of mod.existingLessonIds) {
      check(`fac02 module ${mod.code} lessonId "${lid}" resolves`, Boolean(FAC02_STRUCTURAL_LESSONS[lid]));
    }
    for (const t of mod.coveredTopicNumbers) {
      coveredTopics.add(t);
    }
  }
  const missingTopics: number[] = [];
  for (let t = 1; t <= 171; t++) {
    if (!coveredTopics.has(t)) missingTopics.push(t);
  }
  check('fac02 curriculum covers all 171 topics (1..171) with zero gaps', missingTopics.length === 0, missingTopics.join(', '));

  // Verify all 22 virtual labs are active and bound to valid lessonIds
  check('FAC02_VIRTUAL_LABS_PLAN has 22 labs', FAC02_VIRTUAL_LABS_PLAN.length === 22, `found ${FAC02_VIRTUAL_LABS_PLAN.length}`);
  for (const lab of FAC02_VIRTUAL_LABS_PLAN) {
    check(`fac02 virtual lab #${lab.labNum} (${lab.id}) status === existing_core`, lab.status === 'existing_core', lab.status);
    check(`fac02 virtual lab #${lab.labNum} (${lab.id}) lessonId "${lab.lessonId}" resolves`, Boolean(FAC02_STRUCTURAL_LESSONS[lab.lessonId]));
  }
}

console.log(`\nSCHEMA & LINKS SUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} assertions)`);
if (failed > 0) {
  process.exit(1);
}
