import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { frontMatter, validate } from '../scripts/validate.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LONG_BODY = '\n# Body\n' + 'This agent does one focused job and hands back evidence. '.repeat(5);

function plugin(files) {
  const dir = mkdtempSync(join(tmpdir(), 'oma-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

const manifest = JSON.stringify({ name: 'demo', version: '1.0.0', description: 'Demo plugin' });
const agent = (name, description = 'Reviews a diff for correctness. Use after every developer hand-back.') =>
  `---\nname: ${name}\ndescription: ${description}\ntools:\n- "Read"\n- "Grep"\n---${LONG_BODY}`;

test('this repository passes its own validation', () => {
  assert.deepEqual(validate(ROOT).errors, []);
});

test('front matter reads scalars and lists', () => {
  const { data } = frontMatter(agent('reviewer'));
  assert.equal(data.name, 'reviewer');
  assert.deepEqual(data.tools, ['Read', 'Grep']);
});

test('a well-formed plugin has no errors', () => {
  const dir = plugin({
    '.claude-plugin/plugin.json': manifest,
    'agents/reviewer.md': agent('reviewer'),
    'skills/lesson/SKILL.md': agent('lesson', 'Records a correction as a permanent rule. Use when the developer corrects the AI.'),
  });
  assert.deepEqual(validate(dir), { errors: [], warnings: [] });
});

test('broken manifests, names, duplicates and dead README links are errors', () => {
  const dir = plugin({
    '.claude-plugin/plugin.json': JSON.stringify({ name: 'Demo Plugin', version: '1.0' }),
    'agents/a.md': agent('reviewer'),
    'agents/b.md': agent('reviewer'),
    'agents/c.md': 'no front matter here',
    'skills/lesson/SKILL.md': agent('lessons'),
    'README.md': 'See [the roster](docs/agents.md).',
  });
  const { errors } = validate(dir);
  for (const expected of [
    'plugin.json: name must be lowercase letters, digits and dashes',
    'plugin.json: version must be semver (x.y.z)',
    'plugin.json: description is required',
    'agents/b.md: agent name "reviewer" is also used by agents/a.md',
    'agents/c.md: missing front matter',
    'skills/lesson/SKILL.md: name "lessons" does not match its folder',
    'README.md links to docs/agents.md, which does not exist',
  ]) assert.ok(errors.includes(expected), `missing: ${expected}\ngot: ${errors.join('\n')}`);
});

test('vague descriptions and unknown tools are flagged', () => {
  const dir = plugin({
    '.claude-plugin/plugin.json': manifest,
    'agents/x.md': agent('x', 'Does things.'),
    'agents/y.md': `---\nname: y\ndescription: Writes the release notes for every shipped version of the product.\ntools:\n- "Telepathy"\n---${LONG_BODY}`,
  });
  const { errors, warnings } = validate(dir);
  assert.ok(errors.includes('agents/x.md: description must say what it does and when to use it'));
  assert.ok(warnings.includes('agents/y.md: unknown tool "Telepathy"'));
  assert.ok(warnings.includes('agents/y.md: description does not say when to use it'));
});
