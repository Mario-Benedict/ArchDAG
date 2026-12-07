import { ALL_LESSONS } from '../src/data';
import { MACRO_EDGES, PILLARS, TRACK_ORDER, TRACKS } from '../src/lib/tracks';
import { validateCurriculumGraph } from '../src/lib/validation';

function main(): void {
  const result = validateCurriculumGraph(ALL_LESSONS, PILLARS, MACRO_EDGES);

  const mergePillarCount = PILLARS.filter((p) => p.isMergeNode === true).length;
  const trackPillarCount = PILLARS.length - mergePillarCount;

  console.log('');
  console.log('==============================================================');
  console.log('  ArchDAG Curriculum DAG Integrity Validator');
  console.log('==============================================================');
  console.log(
    `  Pillars:        ${result.stats.totalPillars} (${trackPillarCount} track + ${mergePillarCount} merge)`
  );
  console.log(`  Macro Edges:    ${MACRO_EDGES.length}`);
  console.log(
    `  Lessons:        ${result.stats.totalLessons} (${result.stats.mergeLessons} cross-track merge)`
  );
  console.log('--------------------------------------------------------------');
  console.log('  Lessons by Track:');

  for (const trackId of TRACK_ORDER) {
    const meta = TRACKS[trackId];
    const count = result.stats.lessonsByTrack[trackId];
    console.log(
      `    • ${meta.shortName.padEnd(14)} (${trackId.padEnd(8)}): ${count}`
    );
  }

  console.log('--------------------------------------------------------------');

  if (result.warnings.length > 0) {
    console.log(`  Warnings (${result.warnings.length}):`);
    for (const warning of result.warnings) {
      console.log(
        `    [WARN] [${warning.scope}] ${warning.entityId} (${warning.code}): ${warning.message}`
      );
    }
    console.log(
      '--------------------------------------------------------------'
    );
  }

  if (!result.valid) {
    console.error(`  FAILED with ${result.errors.length} error(s):`);
    for (const error of result.errors) {
      console.error(
        `    [ERR]  [${error.scope}] ${error.entityId} (${error.code}): ${error.message}`
      );
    }
    console.log(
      '=============================================================='
    );
    console.log('');
    process.exit(1);
  }

  console.log('  STATUS: PASS — Zero errors, zero cycles, zero dangling refs.');
  console.log('==============================================================');
  console.log('');
  process.exit(0);
}

main();
