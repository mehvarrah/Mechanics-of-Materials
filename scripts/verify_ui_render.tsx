/**
 * React SSR DOM & Math Render Verification Suite.
 * Renders every standalone view, all 16 ChapterStudyGuides, all 16 ChapterSandboxes,
 * and ALL 164 NativeModulePlayer modules using renderToStaticMarkup,
 * verifying zero runtime crashes, zero NaN/undefined leaks, and proper KaTeX math rendering.
 * Run with: npx tsx scripts/verify_ui_render.tsx
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import data from '../src/data/mecmovies.json';
import { CHAPTERS_RICH } from '../src/data/chapters_rich';
import { FA_CHAPTERS, FA_MOVIES } from '../src/data/translations_fa';
import { MechanicsIntroView } from '../src/components/MechanicsIntroView';
import { ChapterStudyGuide } from '../src/components/ChapterStudyGuide';
import { ChapterSandbox } from '../src/components/ChapterSandbox';
import { StressStrainLab } from '../src/components/StressStrainLab';
import { AppendicesReference } from '../src/components/AppendicesReference';
import { EngineeringCalculatorsView, CALCULATORS } from '../src/components/EngineeringCalculatorsView';
import { AdvancedTopicsView, ADVANCED_TOPICS } from '../src/components/AdvancedTopicsView';
import { SolvedProblemsBank } from '../src/components/SolvedProblemsBank';
import { SOLVED_PROBLEMS_BANK } from '../src/data/solved_problems_bank';
import { NativeAssignmentsView } from '../src/components/NativeAssignmentsView';
import { NativeModulePlayer } from '../src/components/NativeModulePlayer';
import { StructuralAnimationStudio } from '../src/components/StructuralAnimationStudio';
import { CantileverVideoReplica } from '../src/components/CantileverVideoReplica';
import { TopicAnimationPlayer, TOPIC_ANIM_META, TopicAnimId } from '../src/components/TopicAnimationPlayer';
import { FacultiesPortalView } from '../src/components/FacultiesPortalView';
import { FacultySidebarNav } from '../src/components/FacultySidebarNav';
import { UniversityLessonView } from '../src/components/UniversityLessonView';
import { UniversityHomeView } from '../src/components/UniversityHomeView';
import { FAC01_STATICS_LESSONS } from '../src/data/fac01_statics_lessons';
import { FAC04_HIGHWAY_LESSONS } from '../src/data/fac04_highway_lessons';
import { UNIVERSITY_FACULTIES } from '../src/data/university_faculties';
import { buildFacultyCurriculum } from '../src/lib/study_progress';
import { RichMathText, TextbookMath } from '../src/components/TextbookMath';

let passed = 0;
let failed = 0;

function checkRender(label: string, element: React.ReactElement, requireKatex = false) {
  try {
    const html = renderToStaticMarkup(element);
    if (!html || html.length < 40) {
      failed++;
      console.error(`❌ FAIL: ${label} produced empty markup`);
      return;
    }
    if (/\bNaN\b/.test(html) || /\bundefined\b/.test(html)) {
      failed++;
      console.error(`❌ FAIL: ${label} leaked NaN or undefined in markup`);
      return;
    }
    const cleaned = html
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<annotation[\s\S]*?<\/annotation>/gi, '');
    if (/\$\\[a-zA-Z]+/.test(cleaned) || /\$[A-Za-z0-9_]+\s*=/.test(cleaned)) {
      failed++;
      console.error(`❌ FAIL: ${label} has unrendered raw KaTeX $...$ math string`);
      return;
    }
    if (html.includes('katex-error')) {
      failed++;
      console.error(`❌ FAIL: ${label} produced a KaTeX parse error (.katex-error)`);
      return;
    }
    if (requireKatex && !html.includes('katex')) {
      failed++;
      console.error(`❌ FAIL: ${label} missing expected KaTeX output`);
      return;
    }
    passed++;
  } catch (err) {
    failed++;
    console.error(`❌ FAIL: ${label} threw exception:`, err);
  }
}

const noop = () => {};
const chapters = (data as any).chapters as {
  id: string;
  num: number | null;
  title: string;
  movies: { file: string; thumb: string; title: string; category: string; comment: string }[];
}[];

// 1. Standalone Core Views
checkRender(
  'MechanicsIntroView (bi)',
  <MechanicsIntroView langMode="bi" onOpenChapter={noop} onOpenChapters={noop} onBackHome={noop} />,
  true
);
checkRender(
  'MechanicsIntroView (en)',
  <MechanicsIntroView langMode="en" onOpenChapter={noop} onOpenChapters={noop} onBackHome={noop} />,
  true
);
checkRender('StressStrainLab (bi)', <StressStrainLab langMode="bi" />, true);
checkRender('AppendicesReference deflections (bi)', <AppendicesReference langMode="bi" initialTab="deflections" />, true);
checkRender('AppendicesReference steel_shapes (bi)', <AppendicesReference langMode="bi" initialTab="steel_shapes" />, false);
checkRender('AppendicesReference materials (bi)', <AppendicesReference langMode="bi" initialTab="materials" />, false);
checkRender('AppendicesReference equations (bi)', <AppendicesReference langMode="bi" initialTab="equations" />, true);
checkRender('SolvedProblemsBank (bi)', <SolvedProblemsBank langMode="bi" onOpenChapter={noop} />, true);
for (const scene of ['tension_comp', 'cantilever', 'cross_section', 'material_lab'] as const) {
  checkRender(
    `StructuralAnimationStudio (${scene})`,
    <StructuralAnimationStudio langMode="bi" initialScene={scene} />,
    scene === 'tension_comp' || scene === 'cross_section'
  );
}
checkRender('CantileverVideoReplica (bi)', <CantileverVideoReplica langMode="bi" />, false);
for (const topicId of Object.keys(TOPIC_ANIM_META) as TopicAnimId[]) {
  checkRender(
    `TopicAnimationPlayer (${topicId})`,
    <TopicAnimationPlayer topicId={topicId} langMode="bi" compact />,
    false
  );
}

// 1B. All 15 Calculators + Live Schematics + KaTeX Derivations
for (const calc of CALCULATORS) {
  checkRender(
    `EngineeringCalculatorsView ${calc.id}`,
    <EngineeringCalculatorsView langMode="bi" initialCalcId={calc.id} />,
    true
  );
}

// 1C. All 12 Advanced Topics × 3 Comprehensive Study Tabs (3D Buckling, 3D Fracture, Worked KaTeX Examples & Pitfalls)
for (const adv of ADVANCED_TOPICS) {
  for (const tab of ['lesson', 'example', 'pitfalls'] as const) {
    checkRender(
      `AdvancedTopicsView ${adv.id} (${tab})`,
      <AdvancedTopicsView langMode="bi" initialTopicId={adv.id} initialStudyTab={tab} />,
      true
    );
  }
}

// 1D. All 34 Solved Problems in SOLVED_PROBLEMS_BANK (including Problem 5.2 KaTeX title check)
for (const prob of SOLVED_PROBLEMS_BANK) {
  const defaultValues = Object.fromEntries(prob.params.map((p) => [p.key, p.defaultVal]));
  const solved = prob.solve(defaultValues);
  checkRender(
    `SolvedProblem ${prob.id}`,
    <div>
      <h2><RichMathText text={prob.titleFa} /></h2>
      <p><RichMathText text={prob.statementFa} /></p>
      {solved.steps.map((st, idx) => (
        <div key={idx}>
          <span><RichMathText text={st.titleFa} /></span>
          <TextbookMath expr={st.eq} displayMode size="sm" />
        </div>
      ))}
    </div>,
    true
  );
}

checkRender(
  'NativeAssignmentsView (finalexam tab)',
  <NativeAssignmentsView
    chapters={chapters}
    langMode="bi"
    completedIds={[]}
    activeTab="finalexam"
    onChangeTab={noop}
    onOpenModule={noop}
    onOpenChapter={noop}
    onBackHome={noop}
  />,
  true
);
checkRender(
  'NativeAssignmentsView (solved tab)',
  <NativeAssignmentsView
    chapters={chapters}
    langMode="bi"
    completedIds={[]}
    activeTab="solved"
    onChangeTab={noop}
    onOpenModule={noop}
    onOpenChapter={noop}
    onBackHome={noop}
  />,
  true
);

// 2. All 16 Chapter Study Guides + Sandboxes + ALL 164 NativeModulePlayer Views
for (const ch of chapters) {
  const chTitleFa = FA_CHAPTERS[ch.id] || ch.title;
  const rich = CHAPTERS_RICH[ch.id];
  if (rich) {
    checkRender(`ChapterStudyGuide ${ch.id}`, <ChapterStudyGuide chapterMeta={rich} langMode="bi" />, true);
  }
  checkRender(`ChapterSandbox ${ch.id}`, <ChapterSandbox chapterId={ch.id} langMode="bi" />, false);

  ch.movies.forEach((m, idx) => {
    const isDup = ch.id === 'ch12' && idx === 13;
    const modKey = isDup ? 'ch12/m12_14_dup' : `${ch.id}/${m.file}`;
    const faMeta = FA_MOVIES[`${ch.id}/${m.file}`];
    checkRender(
      `NativeModulePlayer ${modKey}`,
      <NativeModulePlayer
        chapterTitleFa={chTitleFa}
        chapterTitleEn={ch.title}
        modKey={modKey}
        titleFa={isDup ? 'M12.14: ترسیم المان تبدیل تنش' : faMeta?.title || m.title}
        titleEn={isDup ? 'M12.14: Stress Element Orientation Sketching' : m.title}
        commentFa={faMeta?.comment || m.comment || ''}
        commentEn={m.comment || ''}
        categoryFa={m.category || 'Concept'}
        categoryEn={m.category || 'Concept'}
        langMode="bi"
        onLangModeChange={noop}
        isCompleted={false}
        onToggleCompleted={noop}
        onMarkCompleted={noop}
        isSaved={false}
        onToggleSaved={noop}
        onBackToChapter={noop}
        onOpenChapters={noop}
        facultyTitleFa="دانشکده مهندسی عمران"
        facultyTitleEn="Civil Engineering Faculty"
        onOpenFaculty={noop}
        moduleIndex={idx}
        totalModulesInChapter={ch.movies.length}
        onSelectAdjacentModule={noop}
        hasPrevModule={idx > 0}
        hasNextModule={idx < ch.movies.length - 1}
        onNextChapter={noop}
      />,
      true
    );
  });
}

// 3. Faculty Sidebar, Faculties Portal (Fac01/Fac02/Fac04) & UniversityLessonView Prev/Next Verification
for (const lm of ['bi', 'fa', 'en'] as const) {
  checkRender(
    `FacultiesPortalView all (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId={null}
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    false
  );
  checkRender(
    `FacultiesPortalView fac01 overview (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac01"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
      onOpenChapter={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac01 lesson (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac01"
      selectedLessonId="f1_vectors"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
      onOpenChapter={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac04 lesson (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac04"
      selectedLessonId="f4_machinery"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
}

const fac01 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac01')!;
const fac01Nodes = buildFacultyCurriculum('fac01', { ...FAC01_STATICS_LESSONS, ...FAC04_HIGHWAY_LESSONS });
checkRender(
  'FacultySidebarNav (fac01)',
  <FacultySidebarNav
    langMode="bi"
    activeFaculty={fac01}
    nodes={fac01Nodes}
    activeNodeKey="chapter:ch01"
    completedLessonIds={['f1_vectors']}
    completedModuleKeys={[]}
    onSelectFaculty={noop}
    onSelectOverview={noop}
    onSelectNode={noop}
  />,
  false
);

const firstFac01Lesson = Object.values(FAC01_STATICS_LESSONS)[0];
checkRender(
  'UniversityLessonView with Prev/Next Nodes',
  <UniversityLessonView
    lesson={firstFac01Lesson}
    langMode="bi"
    onBackToFaculty={noop}
    facultyTitleFa={fac01.titleFa}
    facultyTitleEn={fac01.titleEn}
    curriculumPositionLabel="بخش ۱ از ۲۴"
    prevNode={null}
    nextNode={fac01Nodes[1] || null}
    onNavigateNode={noop}
    onOpenMobileOutline={noop}
  />,
  true
);

for (const lm of ['bi', 'fa', 'en'] as const) {
  checkRender(
    `UniversityHomeView (${lm})`,
    <UniversityHomeView
      langMode={lm}
      heroAnimPhase={0.35}
      chapters={[
        {
          id: 'ch01',
          num: 1,
          faShort: 'تنش',
          enShort: 'Stress',
          done: 2,
          total: 10,
        },
      ]}
      totalModulesCount={164}
      onOpenFaculties={noop}
      onOpenCivilIntro={noop}
      onOpenIntro={noop}
      onOpenChaptersOverview={noop}
      onOpenChapter={noop}
      onOpenCalculators={noop}
      onOpenAnimations={noop}
      onOpenAppendices={noop}
      onOpenAssignments={noop}
      onOpenAdvanced={noop}
    />,
    true
  );
}

console.log(`\nREACT DOM/SSR VERIFICATION SUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} views)`);
if (failed > 0) {
  process.exit(1);
}
