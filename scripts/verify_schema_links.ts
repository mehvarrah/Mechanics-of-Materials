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
import { FAC05_CONCRETE_LESSONS } from '../src/data/fac05_concrete_lessons';
import {
  FAC05_BIBLIOGRAPHY,
  FAC05_CORE_ORIENTATION,
  FAC05_CURRICULUM_MODULES,
  FAC05_CURRICULUM_PARTS,
  FAC05_GLOSSARY,
  FAC05_PRACTICAL_PROJECTS_PLAN,
  FAC05_PREREQ_REFRESHERS,
  FAC05_QUALITY_RUBRIC_SPEC,
  FAC05_SOFTWARE_ECOSYSTEM,
  FAC05_STANDARDS_FAMILIES,
  FAC05_TRACK_BRIDGES,
  FAC05_TRACKS,
  FAC05_VIRTUAL_LABS_PLAN,
} from '../src/data/fac05_core_curriculum';
import { FAC06_STEEL_LESSONS } from '../src/data/fac06_steel_lessons';
import {
  FAC06_BIBLIOGRAPHY,
  FAC06_CURRICULUM_MODULES,
  FAC06_VIRTUAL_LABS_PLAN,
} from '../src/data/fac06_core_curriculum';
import { UNIVERSITY_FACULTIES } from '../src/data/university_faculties';
import { MECHANICS_CHAPTER_VISUALS } from '../src/data/mechanics_chapter_visuals';
import {
  buildFacultyCurriculum,
  computeConcreteDualTrackProgress,
} from '../src/lib/study_progress';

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
  ...FAC06_BIBLIOGRAPHY.map((b) => b.id),
]);
for (const [facName, dict] of [
  ['fac02', FAC02_STRUCTURAL_LESSONS],
  ['fac03', FAC03_GEOTECH_LESSONS],
  ['fac04', FAC04_HIGHWAY_LESSONS],
  ['fac06', FAC06_STEEL_LESSONS],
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

console.log('=== 8. Verifying Faculty 6 (Structural Steel Design — CE-600) Phases 1–12 Complete Integrity ===');
{
  const fac06Meta = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac06');
  check('fac06 exists in UNIVERSITY_FACULTIES', Boolean(fac06Meta));
  const subtopics = fac06Meta?.subtopics ?? [];
  check('fac06 has 22 complete subtopics (CE-601 through CE-615 + aliases)', subtopics.length === 22, `found ${subtopics.length}`);
  assertUniqueIds('fac06.subtopics', subtopics.map((s) => s.id));

  for (const st of subtopics) {
    const resolvedId = st.lessonId ?? st.id;
    const lesson = FAC06_STEEL_LESSONS[resolvedId];
    check(`fac06 subtopic ${st.id} -> ${resolvedId} exists in FAC06_STEEL_LESSONS`, Boolean(lesson));
  }

  for (const [lessonKey, lesson] of Object.entries(FAC06_STEEL_LESSONS)) {
    lesson.formulas.forEach((f, idx) => checkKatexStrict(`KaTeX fac06/${lessonKey}.formulas[${idx}]`, f.latex));
    if (lesson.visualFigures && lesson.visualFigures.length > 0) {
      for (const fig of lesson.visualFigures) {
        const cleanRef = fig.src.split('?')[0].split('#')[0];
        const resolved = cleanRef.startsWith('/')
          ? path.join(publicDir, cleanRef.slice(1))
          : path.resolve(publicDir, cleanRef);
        check(`fac06/${lessonKey} visualFigure "${fig.src}" exists in public/`, fs.existsSync(resolved), resolved);
      }
    }
  }

  // Verify all 19 curriculum modules (ST-01..ST-19) are existing_core and cover exact topics 1..228
  check('FAC06_CURRICULUM_MODULES has 19 modules (ST-01..ST-19)', FAC06_CURRICULUM_MODULES.length === 19, `found ${FAC06_CURRICULUM_MODULES.length}`);
  const coveredTopics = new Set<number>();
  for (const mod of FAC06_CURRICULUM_MODULES) {
    check(`fac06 module ${mod.code} status === existing_core`, mod.status === 'existing_core', mod.status);
    check(`fac06 module ${mod.code} has at least 1 active lessonId`, mod.existingLessonIds.length >= 1);
    for (const lid of mod.existingLessonIds) {
      check(`fac06 module ${mod.code} lessonId "${lid}" resolves`, Boolean(FAC06_STEEL_LESSONS[lid]));
    }
    for (const t of mod.coveredTopicNumbers) {
      coveredTopics.add(t);
    }
  }
  const missingTopics: number[] = [];
  for (let t = 1; t <= 228; t++) {
    if (!coveredTopics.has(t)) missingTopics.push(t);
  }
  check('fac06 curriculum covers all 228 topics (1..228) with zero gaps', missingTopics.length === 0, missingTopics.join(', '));

  // Verify all 23 virtual labs (#1..#23) are existing_core and bound to valid FAC06 lessonIds
  check('FAC06_VIRTUAL_LABS_PLAN has 23 labs', FAC06_VIRTUAL_LABS_PLAN.length === 23, `found ${FAC06_VIRTUAL_LABS_PLAN.length}`);
  for (const lab of FAC06_VIRTUAL_LABS_PLAN) {
    check(`fac06 virtual lab #${lab.labNum} (${lab.id}) status === existing_core`, lab.status === 'existing_core', lab.status);
    check(`fac06 virtual lab #${lab.labNum} (${lab.id}) lessonId "${lab.lessonId}" resolves`, Boolean(FAC06_STEEL_LESSONS[lab.lessonId]));
  }
}

// 10. Faculty 5 (Concrete Technology & RC Design — Dual-Track Phase 1 Architecture)
{
  const fac05 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac05');
  check('fac05 exists in UNIVERSITY_FACULTIES', Boolean(fac05));
  const fac05SubtopicIds = new Set((fac05?.subtopics || []).map((s) => s.id));
  const legacyF5Ids = [
    'f5_cement_agg', 'f5_fresh_hard', 'f5_mix_design', 'f5_durability', 'f5_tests', 'f5_advanced_conc',
    'f5_rebar', 'f5_rc_behavior', 'f5_beam_design', 'f5_shear_torsion', 'f5_col_design', 'f5_slab_design',
    'f5_shear_wall', 'f5_footing', 'f5_anchorage', 'f5_serviceability', 'f5_detailing', 'f5_prestressed',
  ];
  check('fac05 preserves all 18 legacy f5_* subtopics + 7 Phase 3/4/5 lessons (25 total)', fac05SubtopicIds.size === 25 && legacyF5Ids.every((id) => fac05SubtopicIds.has(id)), `found ${fac05SubtopicIds.size}`);
  for (const sub of fac05?.subtopics || []) {
    check(`fac05 subtopic ${sub.id} tagged with valid track`, sub.track === 'concrete_tech' || sub.track === 'rc_design');
  }

  const ctMods = FAC05_CURRICULUM_MODULES.filter((m) => m.track === 'concrete_tech');
  const rcMods = FAC05_CURRICULUM_MODULES.filter((m) => m.track === 'rc_design');
  check('FAC05 Track A (Concrete Technology) has 24 modules', ctMods.length === 24, `found ${ctMods.length}`);
  check('FAC05 Track B (RC Analysis & Design) has 21 modules', rcMods.length === 21, `found ${rcMods.length}`);
  check('FAC05_TRACKS counts match roadmap', FAC05_TRACKS.concrete_tech.totalModules === 24 && FAC05_TRACKS.rc_design.totalModules === 21);

  const ctParts = FAC05_CURRICULUM_PARTS.filter((p) => p.track === 'concrete_tech');
  const rcParts = FAC05_CURRICULUM_PARTS.filter((p) => p.track === 'rc_design');
  check('FAC05 Concrete Technology has 9 parts', ctParts.length === 9, `found ${ctParts.length}`);
  check('FAC05 RC Design has 5 stages', rcParts.length === 5, `found ${rcParts.length}`);

  const modCodeSet = new Set(FAC05_CURRICULUM_MODULES.map((m) => m.code));
  const partIdSet = new Set(FAC05_CURRICULUM_PARTS.map((p) => p.id));
  const labIdSet = new Set(FAC05_VIRTUAL_LABS_PLAN.map((l) => l.id));
  check('FAC05 all 45 module codes unique', modCodeSet.size === 45, `found ${modCodeSet.size}`);

  for (const mod of FAC05_CURRICULUM_MODULES) {
    check(`fac05 ${mod.code} partId resolves`, partIdSet.has(mod.partId), mod.partId);
    for (const pre of mod.prereqModuleCodes) {
      check(`fac05 ${mod.code} prereq ${pre} resolves`, modCodeSet.has(pre));
    }
    for (const cross of mod.crossTrackLinks) {
      check(`fac05 ${mod.code} cross-track link ${cross} resolves`, modCodeSet.has(cross));
      const target = FAC05_CURRICULUM_MODULES.find((m) => m.code === cross);
      check(`fac05 ${mod.code} cross-track link ${cross} crosses track`, Boolean(target && target.track !== mod.track));
    }
    for (const lid of mod.existingLessonIds) {
      check(`fac05 ${mod.code} existingLessonId ${lid} resolves`, Boolean(FAC05_CONCRETE_LESSONS[lid]));
    }
    for (const sid of mod.subtopicIds) {
      check(`fac05 ${mod.code} subtopicId ${sid} resolves`, fac05SubtopicIds.has(sid));
    }
    for (const labId of mod.labIds) {
      check(`fac05 ${mod.code} labId ${labId} resolves`, labIdSet.has(labId));
    }
  }

  const ctLabs = FAC05_VIRTUAL_LABS_PLAN.filter((l) => l.track === 'concrete_tech');
  const rcLabs = FAC05_VIRTUAL_LABS_PLAN.filter((l) => l.track === 'rc_design');
  check('FAC05 has 10 Concrete Technology virtual labs', ctLabs.length === 10, `found ${ctLabs.length}`);
  check('FAC05 has 9 RC Design virtual labs', rcLabs.length === 9, `found ${rcLabs.length}`);
  check('FAC05_PRACTICAL_PROJECTS_PLAN has 10 staged projects', FAC05_PRACTICAL_PROJECTS_PLAN.length === 10);
  check('FAC05_SOFTWARE_ECOSYSTEM populated', FAC05_SOFTWARE_ECOSYSTEM.length >= 8);
  check('FAC05_BIBLIOGRAPHY populated', FAC05_BIBLIOGRAPHY.length >= 12);
  check('FAC05_STANDARDS_FAMILIES populated', FAC05_STANDARDS_FAMILIES.length >= 5);
  check('FAC05_GLOSSARY populated across both tracks', FAC05_GLOSSARY.some((g) => g.track === 'concrete_tech') && FAC05_GLOSSARY.some((g) => g.track === 'rc_design'));

  for (const br of FAC05_TRACK_BRIDGES) {
    check(`fac05 bridge ${br.id} fromTechCode ${br.fromTechCode} valid`, modCodeSet.has(br.fromTechCode));
    check(`fac05 bridge ${br.id} toRcCode ${br.toRcCode} valid`, modCodeSet.has(br.toRcCode));
    let katexOk = true;
    try {
      katex.renderToString(br.symbolLatex, { throwOnError: true });
    } catch {
      katexOk = false;
    }
    check(`fac05 bridge ${br.id} KaTeX symbol valid`, katexOk, br.symbolLatex);
  }

  for (const ref of FAC05_PREREQ_REFRESHERS) {
    let katexOk = true;
    try {
      katex.renderToString(ref.keyFormulaLatex, { throwOnError: true });
      katex.renderToString(ref.miniExampleLatex, { throwOnError: true });
    } catch {
      katexOk = false;
    }
    check(`fac05 refresher ${ref.id} KaTeX valid`, katexOk);
  }

  for (const rq of FAC05_CORE_ORIENTATION.readinessQuestions) {
    check(
      `fac05 readiness question ${rq.id} valid answer index`,
      rq.optionsFa.length === rq.optionsEn.length && rq.correctIndex >= 0 && rq.correctIndex < rq.optionsFa.length
    );
  }

  const w = FAC05_QUALITY_RUBRIC_SPEC.weights;
  const rubricSum =
    w.scientificAccuracy +
    w.depthAndCompleteness +
    w.examplesAndExercises +
    w.interactivityAndLabs +
    w.visualsAndDiagrams +
    w.referencesAndStandards +
    w.uxAndAccessibility;
  check('FAC05 rubric weights sum to 100', rubricSum === 100, `sum=${rubricSum}`);
  check('FAC05 rubric passing score is 85', FAC05_QUALITY_RUBRIC_SPEC.passingScore === 85);

  // Dual-track sidebar grouping & independent progress calculation (Phase 5: 9 Track A + 9 Track B)
  const currNodes = buildFacultyCurriculum('fac05', FAC05_CONCRETE_LESSONS);
  const techNodes = currNodes.filter((n) => n.groupEn.includes('Track A'));
  const rcNodes = currNodes.filter((n) => n.groupEn.includes('Track B'));
  check('buildFacultyCurriculum(fac05) splits into Track A (9 active) and Track B (9 active)', techNodes.length === 9 && rcNodes.length === 9, `A=${techNodes.length}, B=${rcNodes.length}`);
  check('f5_prestressed stays in Track B (RC Design)', rcNodes.some((n) => n.targetId === 'f5_prestressed'));

  const prog = computeConcreteDualTrackProgress(['f5_cement_agg', 'f5_beam_design', 'f5_col_design'], FAC05_CONCRETE_LESSONS);
  check('Dual-track progress Track A = 1/9 (11%)', prog.concreteTech.completedCount === 1 && prog.concreteTech.percentActiveLessons === 11, `got ${prog.concreteTech.completedCount}/${prog.concreteTech.totalActiveLessons} (${prog.concreteTech.percentActiveLessons}%)`);
  check('Dual-track progress Track B = 2/9 (22%)', prog.rcDesign.completedCount === 2 && prog.rcDesign.percentActiveLessons === 22);

  // Phase 3, 4 & 5 verification: CT-01..CT-11 upgraded, Labs 1..6 existing_core, rubric >= 85
  for (const code of ['CT-01', 'CT-02', 'CT-03', 'CT-04', 'CT-05', 'CT-06', 'CT-07', 'CT-08', 'CT-09', 'CT-10', 'CT-11']) {
    const m = FAC05_CURRICULUM_MODULES.find((x) => x.code === code);
    check(`Phase 3/4/5 module ${code} status is upgraded with real lesson`, Boolean(m && m.status === 'upgraded' && m.existingLessonIds.length >= 1));
  }
  for (const labId of ['ct_lab_gradation', 'ct_lab_sg_moisture', 'ct_lab_slump', 'ct_lab_mix_design', 'ct_lab_compression', 'ct_lab_stress_strain']) {
    const lab = FAC05_VIRTUAL_LABS_PLAN.find((l) => l.id === labId);
    check(`Phase 3/4/5 lab ${labId} is existing_core with valid hostLessonId`, Boolean(lab && lab.status === 'existing_core' && lab.hostLessonId && FAC05_CONCRETE_LESSONS[lab.hostLessonId]));
  }
  const fac05BibIds = new Set(FAC05_BIBLIOGRAPHY.map((b) => b.id));
  for (const lid of ['f5_cement_agg', 'f5_hydration_chem', 'f5_aggregates_water']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 3 lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_materials_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 3 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }
  for (const lid of ['f5_admixtures_scms', 'f5_mix_design', 'f5_fresh_concrete']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 4 lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_mix_fresh_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 4 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }
  for (const lid of ['f5_microstructure_itz', 'f5_hardened_mech', 'f5_concrete_lab_ndt']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 5 lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_hardened_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 5 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }
}

console.log(`\nSCHEMA & LINKS SUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} assertions)`);
if (failed > 0) {
  process.exit(1);
}
