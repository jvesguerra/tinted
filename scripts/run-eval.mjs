import { spawnSync } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const stages = [
  { name: 'Typecheck', args: ['run', 'typecheck'] },
  { name: 'Lint', args: ['run', 'lint'] },
  { name: 'Functional Eval & Tests', args: ['test', '--', '--runInBand'] },
];

const results = [];
const totalStart = Date.now();

console.log('\n=== Color Your Day — Full Verification Eval ===\n');

for (const stage of stages) {
  const start = Date.now();
  console.log(`> Running ${stage.name}...`);
  const run = spawnSync(npmCmd, stage.args, {
    stdio: 'inherit',
    shell: isWindows,
    env: { ...process.env, EVAL_REPORT: '1' },
  });
  const durationMs = Date.now() - start;
  const passed = run.status === 0;
  results.push({ name: stage.name, passed, durationMs });
  if (!passed) {
    console.error(`\n[FAIL] ${stage.name} failed (${durationMs}ms)\n`);
    break;
  }
}

const totalMs = Date.now() - totalStart;
const allPassed = results.length === stages.length && results.every((r) => r.passed);

console.log('\n================ EVAL SUMMARY ================');
for (const stage of stages) {
  const result = results.find((r) => r.name === stage.name);
  if (!result) {
    console.log(`[SKIP] ${stage.name}`);
  } else {
    console.log(
      `[${result.passed ? 'PASS' : 'FAIL'}] ${result.name} (${(result.durationMs / 1000).toFixed(1)}s)`,
    );
  }
}
console.log(`Result: ${allPassed ? 'ALL CHECKS PASSED' : 'EVAL FAILED'} (${(totalMs / 1000).toFixed(1)}s)`);
console.log('==============================================\n');

process.exit(allPassed ? 0 : 1);
