import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { cohortCollection, cohortKey, historicalDimensions } from '../cohort.mjs';

function validateDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('Expected a UTC date in YYYY-MM-DD format.');
  }
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error('Expected a valid UTC calendar date.');
  }
}

function validateRange({ from, to }) {
  if (from !== undefined) validateDate(from);
  if (to !== undefined) validateDate(to);
  if (from && to && from > to) throw new Error('--from must be on or before --to.');
}

function addCounts(target, { submissions, confirmedWithin7d }) {
  if (![submissions, confirmedWithin7d].every(Number.isSafeInteger) ||
      submissions < 0 || confirmedWithin7d < 0 || confirmedWithin7d > submissions) {
    throw new Error('Invalid cohort counters.');
  }
  target.submissions += submissions;
  target.confirmedWithin7d += confirmedWithin7d;
  if (![target.submissions, target.confirmedWithin7d].every(Number.isSafeInteger)) {
    throw new Error('Cohort counter total exceeds safe integer range.');
  }
}

const zeroCounts = () => ({ submissions: 0, confirmedWithin7d: 0 });

export function summarizeCohorts(rows, range = {}) {
  const { from, to } = range;
  validateRange(range);
  const totals = zeroCounts();
  const groups = new Map();
  for (const row of rows) {
    validateDate(row.date);
    if ((from && row.date < from) || (to && row.date > to)) continue;
    if (!['en', 'zh-TW'].includes(row.locale)) throw new Error('Invalid cohort locale.');
    const dimensions = historicalDimensions(row.date, row.locale, row);
    const expectedKey = cohortKey(dimensions);
    const key = row.cohortKey ?? expectedKey;
    if (key !== expectedKey) throw new Error('Cohort key does not match its anonymous dimensions.');
    const group = groups.get(key) ?? { ...dimensions, ...zeroCounts() };
    addCounts(group, row);
    addCounts(totals, row);
    groups.set(key, group);
  }
  return { groups: [...groups.keys()].sort().map((key) => groups.get(key)), totals };
}

export async function readCohortReport(db, range = {}) {
  validateRange(range);
  let query = db.collection(cohortCollection);
  if (range.from) query = query.where('date', '>=', range.from);
  if (range.to) query = query.where('date', '<=', range.to);
  const { docs } = await query.get();
  return summarizeCohorts(docs.map((doc) => ({ ...doc.data(), cohortKey: doc.id })), range);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values: { input, from, to } } = parseArgs({
      options: { input: { type: 'string' }, from: { type: 'string' }, to: { type: 'string' } },
    });
    if (!input) throw new Error('Usage: node server/scripts/waitlist-cohorts.mjs --input COHORTS.json [--from YYYY-MM-DD] [--to YYYY-MM-DD]');
    let rows;
    try {
      rows = JSON.parse(await readFile(input, 'utf8'));
    } catch {
      throw new Error('Could not read the cohort JSON file.');
    }
    if (!Array.isArray(rows)) throw new Error('Expected a JSON array of cohort rows.');
    console.log(JSON.stringify(summarizeCohorts(rows, { from, to }), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
