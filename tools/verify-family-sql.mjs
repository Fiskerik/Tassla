import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = process.env.TASSLA_SQL_TOOLS ?? '/tmp/tassla-sql-tools';
const { PGlite } = await import(pathToFileURL(path.join(root, 'node_modules/@electric-sql/pglite/dist/index.js')).href);
const source = fileURLToPath(new URL('../supabase', import.meta.url));
const baseline = process.env.TASSLA_SQL_BASELINE ?? source;
const bootstrap = `
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin;
    create schema auth;
    create table auth.users(id uuid primary key, email text);
    create function auth.jwt() returns jsonb language sql stable as $$
      select nullif(current_setting('request.jwt.claims', true), '')::jsonb
    $$;
    create function auth.uid() returns uuid language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), auth.jwt()->>'sub')::uuid
    $$;
    grant usage on schema auth to authenticated;
  `;

// The original daily-activity probe targets the schema before the single
// published version constraint. Keep that contract in its own empty database.
const legacy = new PGlite();
try {
  await legacy.exec(bootstrap);
  for (const migration of ['202610040001_foundation.sql', '202610130001_daily_activities.sql']) {
    await legacy.exec(await readFile(path.join(baseline, 'migrations', migration), 'utf8'));
  }
  await legacy.exec(await readFile(path.join(baseline, 'tests/daily-activities.sql'), 'utf8'));
  console.log('PASS daily-activities.sql on original daily schema');
} finally { await legacy.close(); }

const db = new PGlite();
try {
  await db.exec(bootstrap);
  const files = new Map();
  for (const dir of new Set([baseline, source])) {
    for (const file of await readdir(path.join(dir, 'migrations'))) {
      if (file.endsWith('.sql')) files.set(file, path.join(dir, 'migrations', file));
    }
  }
  for (const name of [...files.keys()].sort()) {
    try { await db.exec(await readFile(files.get(name), 'utf8')); }
    catch (error) { throw new Error(`${name}: ${error.message} ${error.where ?? ''}`); }
  }
  for (const script of ['knowledge-phase-checklists-v1','publish-knowledge-phase-checklists-v1','knowledge-faq-v1','publish-knowledge-faq-v1']) {
    const sql = await readFile(path.join(baseline, 'content', script + '.sql'), 'utf8');
    await db.exec(sql);
    if (script.includes('faq')) await db.exec(sql);
  }
  const tests = [path.join(baseline, 'tests/routine-checklist-validation.sql'), path.join(source, 'tests/family.sql'), ...['account-deletion', 'dog-profile-deletion', 'beta-metrics', 'plan-reminders', 'training-progression', 'dog-event-insights-read', 'kennel-attribution', 'daily-poll', 'knowledge-faq-catalog', 'knowledge-phase-catalog-content'].map(name => path.join(baseline, 'tests/' + name + '.sql'))];
  for (const test of tests) {
    try { await db.exec(await readFile(test, 'utf8')); }
    catch (error) { throw new Error(`${path.basename(test)}: ${error.message} ${error.where ?? ''} ${error.detail ?? ''}`); }
  }
  console.log(JSON.stringify({ result: 'PASS', migrations: files.size, tests: tests.map((test) => path.basename(test)),
    version: (await db.query('select version()')).rows[0].version, scope: 'Synthetic, single-session PostgreSQL in PGlite only' }, null, 2));
} finally { await db.close(); }
