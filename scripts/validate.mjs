#!/usr/bin/env node
// Validate the plugin before it ships: the manifest, every agent definition and every skill.
// Errors fail the run; warnings are printed. Usage: node scripts/validate.mjs [plugin-dir]

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const NAME = /^[a-z][a-z0-9-]{1,63}$/;
const KNOWN_TOOLS = new Set(['Read', 'Write', 'Edit', 'MultiEdit', 'Bash', 'Glob', 'Grep', 'WebFetch', 'WebSearch',
  'Agent', 'Task', 'TodoWrite', 'NotebookEdit', 'Skill']);

/** Minimal front matter reader: scalars and "- item" lists, which is all agent and skill files use. */
export function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const data = {};
  let listKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && listKey) {
      data[listKey].push(item[1].replace(/^["']|["']$/g, ''));
      continue;
    }
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    listKey = kv[2] === '' ? kv[1] : null;
    data[kv[1]] = kv[2] === '' ? [] : kv[2].replace(/^["']|["']$/g, '');
  }
  return { data, body: m[2] };
}

export function validate(dir) {
  const errors = [];
  const warnings = [];
  const rel = (p) => relative(dir, p);

  const manifestPath = join(dir, '.claude-plugin', 'plugin.json');
  if (!existsSync(manifestPath)) {
    errors.push('.claude-plugin/plugin.json is missing');
  } else {
    let manifest;
    try {
      manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    } catch (e) {
      errors.push(`plugin.json is not valid JSON: ${e.message}`);
    }
    if (manifest) {
      if (!NAME.test(manifest.name ?? '')) errors.push('plugin.json: name must be lowercase letters, digits and dashes');
      if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? '')) errors.push('plugin.json: version must be semver (x.y.z)');
      if (!manifest.description) errors.push('plugin.json: description is required');
      for (const key of ['hooks', 'commands', 'agents', 'mcpServers']) {
        const ref = typeof manifest[key] === 'string' ? manifest[key] : null;
        if (ref && !existsSync(resolve(dir, ref))) warnings.push(`plugin.json: ${key} points to ${ref}, which is not in this checkout`);
      }
    }
  }

  const seen = new Map();
  const checkDoc = (file, kind) => {
    const fm = frontMatter(readFileSync(file, 'utf8'));
    if (!fm) return errors.push(`${rel(file)}: missing front matter`);
    const { name, description, tools } = fm.data;
    if (!NAME.test(name ?? '')) errors.push(`${rel(file)}: name must be lowercase letters, digits and dashes`);
    if (!description || description.length < 40) errors.push(`${rel(file)}: description must say what it does and when to use it`);
    else if (!/\b(use|when|after|before)\b/i.test(description)) warnings.push(`${rel(file)}: description does not say when to use it`);
    if (description && description.length > 1024) errors.push(`${rel(file)}: description is over 1024 characters`);
    if (Array.isArray(tools)) for (const t of tools) if (!KNOWN_TOOLS.has(t) && !t.startsWith('mcp__')) warnings.push(`${rel(file)}: unknown tool "${t}"`);
    if (fm.body.trim().length < 200) warnings.push(`${rel(file)}: body is very short for a ${kind}`);
    const key = `${kind}:${name}`;
    if (seen.has(key)) errors.push(`${rel(file)}: ${kind} name "${name}" is also used by ${seen.get(key)}`);
    seen.set(key, rel(file));
  };

  const agentsDir = join(dir, 'agents');
  if (existsSync(agentsDir)) {
    for (const f of readdirSync(agentsDir).filter((f) => f.endsWith('.md'))) checkDoc(join(agentsDir, f), 'agent');
  }
  const skillsDir = join(dir, 'skills');
  if (existsSync(skillsDir)) {
    for (const d of readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory())) {
      const file = join(skillsDir, d, 'SKILL.md');
      if (!existsSync(file)) { errors.push(`skills/${d}: SKILL.md is missing`); continue; }
      checkDoc(file, 'skill');
      const { name } = frontMatter(readFileSync(file, 'utf8'))?.data ?? {};
      if (name && name !== d) errors.push(`skills/${d}/SKILL.md: name "${name}" does not match its folder`);
    }
  }

  // Every relative link in the README must resolve, so the repository never points at nothing.
  const readme = join(dir, 'README.md');
  if (existsSync(readme)) {
    for (const [, target] of readFileSync(readme, 'utf8').matchAll(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g)) {
      if (!existsSync(resolve(dir, target.split('#')[0]))) errors.push(`README.md links to ${target}, which does not exist`);
    }
  }
  return { errors, warnings };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = resolve(process.argv[2] ?? '.');
  const { errors, warnings } = validate(dir);
  for (const w of warnings) console.log(`warning  ${w}`);
  for (const e of errors) console.log(`error    ${e}`);
  console.log(errors.length ? `\n${errors.length} error(s)` : '\nplugin is valid');
  process.exit(errors.length ? 1 : 0);
}
