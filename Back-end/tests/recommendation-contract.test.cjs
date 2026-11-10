// Independent fixture oracle (exhaustive/heuristic), not a production service or HTTP API.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { performance } = require('node:perf_hooks');
const levels = ['A1','A2','B1','B2','C1'];
const stages = ['FOUNDATION','CORE','EXAM_PRACTICE'];
const roles = ['COURSEBOOK','WORKBOOK','GRADED_READER','REFERENCE','PRACTICE_TEST'];
const compareText = (a,b) => a < b ? -1 : a > b ? 1 : 0;
const goals = [{ code:'GENERAL',isActive:true }, { code:'IELTS',isActive:true }, { code:'TOEIC',isActive:false }];

// Test-only boundary adapter: real ProfileDTO uses Book_ID, while §9 uses Fxx aliases.
function parseProfileDTO(dto, catalog, taxonomy = goals) {
  const invalid = (field) => {
    throw Object.assign(new Error(`Invalid ${field}`), { status:400, details:[{ field }] });
  };
  if (!taxonomy.some((g) => g.code === dto.goal && g.isActive === true)) invalid('goal');
  const ids = dto.completedBookIds === undefined ? [] : dto.completedBookIds;
  if (!Array.isArray(ids) || ids.length > 100
    || ids.some((id) => typeof id !== 'string' || !/^BOK[0-9]{3}$/.test(id))
    || new Set(ids).size !== ids.length) invalid('completedBookIds');
  const known = new Set(catalog.map((b) => b.id));
  return profile({ goal:dto.goal, completed:ids.filter((id) => known.has(id)) });
}
const book = (id, goal, min, max, stage, role, skills, price, minutes, prerequisites = []) => ({
  id, goals: [goal], min, max, stage, role, skills, price, minutes, prerequisites,
  language: 'EN', active: true, stock: 1, recommendable: true,
});
const books = [
  book('F01','GENERAL','A1','A2','FOUNDATION','COURSEBOOK',['GRAMMAR'],150000,900),
  book('F02','GENERAL','A2','B1','FOUNDATION','WORKBOOK',['VOCABULARY','READING'],120000,600),
  book('F03','GENERAL','A2','A2','FOUNDATION','GRADED_READER',['READING'],60000,300),
  book('F04','GENERAL','A2','B1','CORE','COURSEBOOK',['LISTENING'],140000,600),
  book('F05','IELTS','B1','B2','CORE','COURSEBOOK',['READING','LISTENING','WRITING','SPEAKING'],250000,1500),
  book('F06','IELTS','B1','B2','EXAM_PRACTICE','WORKBOOK',['WRITING'],120000,900,['F05']),
  book('F07','IELTS','B1','B2','CORE','WORKBOOK',['READING'],60000,300),
  book('F08','IELTS','B1','B2','CORE','COURSEBOOK',['LISTENING'],140000,600),
];
const profile = (overrides = {}) => ({ goal:'GENERAL', level:'A2', skills:['GRAMMAR','READING'],
  budget:500000, days:60, daily:30, language:'EN', completed:[], ...overrides });
const stageFor = (p) => levels.indexOf(p.level) < 2 ? 'FOUNDATION'
  : p.goal === 'IELTS' && levels.indexOf(p.level) >= 3 ? 'EXAM_PRACTICE' : 'CORE';
const distance = (b, p) => Math.max(levels.indexOf(b.min) - levels.indexOf(p.level), levels.indexOf(p.level) - levels.indexOf(b.max), 0);
const target = (b,p) => b.goals.includes(p.goal) ? 1
  : p.goal === 'IELTS' && stageFor(p) === 'FOUNDATION' && b.stage === 'FOUNDATION'
    && b.goals.includes('GENERAL') ? 0.5 : 0;
const eligible = (b,p,prerequisite = false) => b && b.active && b.stock > 0 && b.recommendable
  && levels.includes(b.min) && levels.includes(b.max) && levels.indexOf(b.min) <= levels.indexOf(b.max)
  && b.goals.length && b.skills.length && stages.includes(b.stage) && b.role && b.minutes > 0
  && ['EN','EN_VI'].includes(b.language) && (p.language === 'EN_VI' || b.language === 'EN')
  && !p.completed.includes(b.id) && (prerequisite || (target(b,p) > 0 && distance(b,p) <= 1));
function score(b,p) {
  const delta = stages.indexOf(b.stage) - stages.indexOf(stageFor(p));
  const raw = 35*target(b,p) + 25*(distance(b,p) === 0 ? 1 : distance(b,p) === 1 ? 0.5 : 0)
    + 20*p.skills.filter((s) => b.skills.includes(s)).length/p.skills.length
    + 10*(delta === 0 ? 1 : delta === 1 ? 0.5 : 0) + 10*Math.max(0,1-b.price/p.budget);
  return Math.round(Number(raw.toFixed(8)) * 10) / 10;
}
function close(ids, catalog, p) {
  const included = new Set(), visiting = new Set();
  const completed = new Set(p.completed.filter((id) => catalog.some((b) => b.id === id)));
  function visit(id) {
    if (completed.has(id) || included.has(id)) return;
    assert(!visiting.has(id), 'PREREQUISITE_CYCLE');
    const b = catalog.find((candidate) => candidate.id === id);
    assert(b, 'MISSING_PREREQUISITE');
    assert(eligible(b,p,true), 'BOOK_INELIGIBLE');
    visiting.add(id);
    b.prerequisites.forEach(visit);
    visiting.delete(id);
    included.add(id);
  }
  ids.forEach(visit);
  return [...included].sort().map((id) => catalog.find((b) => b.id === id));
}
function evaluate(items,p) {
  const price = items.reduce((sum,b) => sum+b.price,0);
  const minutes = items.reduce((sum,b) => sum+b.minutes,0);
  const covered = p.skills.filter((s) => items.some((b) => b.skills.includes(s))).length;
  return { ids:items.map((b) => b.id).sort(), price, minutes, covered,
    mean:items.length ? items.reduce((sum,b) => sum+score(b,p),0)/items.length : 0,
    valid:price<=p.budget && minutes<=p.days*p.daily && items.length<=6 };
}
const compare = (a,b) => b.covered-a.covered || a.ids.length-b.ids.length || b.mean-a.mean
  || a.price-b.price || compareText(a.ids.join(','),b.ids.join(','));

function topological(items, catalog, p) {
  const byId = new Map(items.map((b) => [b.id,b]));
  const completed = new Set(p.completed.filter((id) => catalog.some((b) => b.id === id)));
  const indegree = new Map(items.map((b) => [b.id,0]));
  const dependents = new Map(items.map((b) => [b.id,[]]));
  for (const b of items) for (const prerequisite of b.prerequisites) {
    if (completed.has(prerequisite)) continue;
    assert(byId.has(prerequisite), 'MISSING_PREREQUISITE');
    indegree.set(b.id,indegree.get(b.id)+1);
    dependents.get(prerequisite).push(b.id);
  }
  const priority = (a,b) => stages.indexOf(byId.get(a).stage)-stages.indexOf(byId.get(b).stage)
    || roles.indexOf(byId.get(a).role)-roles.indexOf(byId.get(b).role) || compareText(a,b);
  // A sorted-array priority queue is sufficient for these small test fixtures.
  const ready = items.filter((b) => indegree.get(b.id) === 0).map((b) => b.id);
  const order = [];
  while (ready.length) {
    ready.sort(priority);
    const id = ready.shift();
    order.push(id);
    for (const next of dependents.get(id)) {
      indegree.set(next,indegree.get(next)-1);
      if (indegree.get(next) === 0) ready.push(next);
    }
  }
  assert.equal(order.length,items.length,'PREREQUISITE_CYCLE');
  return order;
}

function heuristic(catalog,p,candidates,trace) {
  let selected = [];
  const expand = (ids) => {
    try {
      const items = close(ids,catalog,p), value = evaluate(items,p);
      return value.valid ? { items,value } : null;
    } catch (error) {
      if (error.code !== 'ERR_ASSERTION') throw error;
      return null;
    }
  };
  while (evaluate(selected,p).covered < p.skills.length) {
    const current = evaluate(selected,p);
    const choices = [];
    for (const b of candidates) {
      const expanded = expand([...current.ids,b.id]);
      if (!expanded) continue;
      const delta = expanded.items.filter((item) => !current.ids.includes(item.id));
      if (!delta.length) continue;
      const penalty = delta.some((item) => selected.some((old) => old.role === item.role)) ? 0.3 : 0;
      const value = evaluate(delta,p);
      const gain = (expanded.value.covered-current.covered+value.mean/100-penalty)
        / (Math.max(1,value.price)/100000);
      choices.push({ ...expanded,gain });
    }
    choices.sort((a,b) => b.gain-a.gain || compare(a.value,b.value));
    if (!choices.length) break;
    selected = choices[0].items;
  }
  trace.push({ phase:'greedy',ids:evaluate(selected,p).ids });
  while (true) {
    const current = evaluate(selected,p), swaps = [];
    for (const remove of selected) for (const add of candidates) {
      if (current.ids.includes(add.id)) continue;
      const next = expand([...current.ids.filter((id) => id !== remove.id),add.id]);
      if (next && compare(next.value,current) < 0) swaps.push(next);
    }
    swaps.sort((a,b) => compare(a.value,b.value));
    if (!swaps.length) break;
    selected = swaps[0].items;
    trace.push({ phase:'swap',ids:evaluate(selected,p).ids });
  }
  const result = evaluate(selected,p);
  return result.covered > 0 ? result : undefined;
}

function best(catalog,p,trace = []) {
  const candidates = catalog.filter((b) => eligible(b,p));
  trace.push({ phase:'branch',candidates:candidates.length,method:candidates.length>15?'heuristic':'exhaustive' });
  if (candidates.length>15) {
    const result = heuristic(catalog,p,candidates,trace);
    return result ? { ...result,status:result.covered===p.skills.length?'COMPLETE':'PARTIAL' }
      : { status:'NONE',ids:[] };
  }
  const results = [];
  for (let mask=1; mask<2**candidates.length; mask++) {
    const selected = candidates.filter((_,index) => mask & (1<<index));
    if (selected.length>6) continue;
    try {
      const result = evaluate(close(selected.map((b) => b.id), catalog, p),p);
      if (result.valid && result.covered>0) results.push(result);
    } catch (error) {
      if (error.code !== 'ERR_ASSERTION') throw error;
      // A closure violating the contract cannot be recommended.
    }
  }
  const result = results.sort(compare)[0];
  return result ? { ...result, status:result.covered===p.skills.length?'COMPLETE':'PARTIAL' }
    : { status:'NONE', ids:[] };
}

test('VD1: GENERAL COMPLETE, exact scores and totals', () => {
  const p = profile();
  assert.deepEqual(books.slice(0,4).map((b) => score(b,p)), [87,87.6,88.8,72.2]);
  assert.deepEqual(best(books,p), { ids:['F01','F03'],price:210000,minutes:1200,covered:2,mean:87.9,valid:true,status:'COMPLETE' });
});
test('VD2: IELTS CORE PARTIAL uses IELTS books, not GENERAL', () => {
  const p = profile({ goal:'IELTS',level:'B1',skills:['READING','LISTENING','WRITING'],budget:200000,days:90,daily:40 });
  const result = best(books,p);
  assert.deepEqual(result.ids,['F07','F08']);
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.covered,2);
  assert.equal(result.price,200000);
  assert.deepEqual(books.slice(4).map((b) => score(b,p)),[90,75.7,83.7,79.7]);
});
test('VD3: NONE until budget/time or completed prerequisite changes', () => {
  const p = profile({goal:'IELTS',level:'B1',skills:['WRITING'],budget:150000,days:30,daily:30});
  assert.equal(best(books,p).status,'NONE');
  assert.deepEqual(best(books,{...p,completed:['F05']}).ids,['F06']);
  assert.equal(best(books,{...p,budget:250000,days:50}).status,'COMPLETE');
});
test('GENERAL fallback exists only at IELTS FOUNDATION', () => {
  for (const [level,allowed] of [['A2',true],['B1',false],['B2',false]]) {
    const p = profile({goal:'IELTS',level});
    assert.equal(!!eligible(books[0],p),allowed);
    assert.equal(target(books[0],p),allowed?0.5:0);
  }
});

test('IELTS A2 excludes GENERAL CORE and EXAM_PRACTICE, not FOUNDATION', () => {
  const p = profile({ goal:'IELTS',level:'A2' });
  for (const stage of ['CORE','EXAM_PRACTICE']) {
    const b = { ...books[0],stage };
    assert.equal(!!eligible(b,p),false);
    assert.equal(target(b,p),0);
  }
  assert.equal(!!eligible(books[0],p),true);
  assert.equal(target(books[0],p),0.5);
  // Direct IELTS match remains T=1, independently of the GENERAL exception.
  assert.equal(target({ ...books[0],goals:['GENERAL','IELTS'],stage:'CORE' },p),1);
});

test('candidate counting keeps over-budget/time/size closures until hard-constraint evaluation', () => {
  const p = profile();
  for (const b of [{ ...books[0],price:p.budget+1 },{ ...books[0],minutes:p.days*p.daily+1 }]) {
    assert.equal(!!eligible(b,p),true);
    assert.equal(evaluate(close([b.id],[b],p),p).valid,false);
  }
  const chain = Array.from({ length:7 },(_,i) => ({ ...books[0],id:`P${i}`,price:0,minutes:10,
    prerequisites:i<6?[`P${i+1}`]:[] }));
  assert.equal(chain.filter((b) => eligible(b,p)).length,7);
  assert.equal(close(['P0'],chain,p).length,7);
  assert.equal(evaluate(close(['P0'],chain,p),p).valid,false);
  const vd2 = profile({ goal:'IELTS',level:'B1',skills:['READING','LISTENING','WRITING'],budget:200000,days:90,daily:40 });
  assert.deepEqual(books.filter((b) => eligible(b,vd2)).map((b) => b.id),['F05','F06','F07','F08']);
  assert.equal(score(books[4],vd2),90); // F05 has B=0, but is still scored for debug.
  assert.equal(evaluate(close(['F06'],books,vd2),vd2).valid,false);
});
test('shared lower-level GENERAL prerequisite counted once, completed node stops traversal', () => {
  const catalog = [books[0], {...books[6],prerequisites:['F01']}, {...books[7],prerequisites:['F01']}];
  const p = profile({goal:'IELTS',level:'B2',skills:['READING','LISTENING']});
  assert.deepEqual(close(['F07','F08'],catalog,p).map((b) => b.id),['F01','F07','F08']);
  assert.equal(evaluate(close(['F07','F08'],catalog,p),p).price,350000);
  assert.deepEqual(close(['F07','F08'],catalog,{...p,completed:['F01']}).map((b) => b.id),['F07','F08']);
  assert.deepEqual(close(['F06'],books,{...p,completed:['F05']}).map((b) => b.id),['F06']);
});

test('closure skills and all book scores count, including prerequisite T=0 and L=0', () => {
  const catalog = [books[0],{ ...books[6],prerequisites:['F01'] }];
  const p = profile({ goal:'IELTS',level:'B2',skills:['GRAMMAR','READING'] });
  const result = evaluate(close(['F07'],catalog,p),p);
  assert.equal(target(books[0],p),0);
  assert.equal(distance(books[0],p),2);
  assert.equal(score(books[0],p),17);
  assert.equal(result.covered/p.skills.length*100,100);
  assert.equal(result.mean,47.9); // (17 + 78.8) / 2, not just the main book's score.
  const completed = evaluate(close(['F07'],catalog,{ ...p,completed:['F01'] }),p);
  assert.equal(completed.covered/p.skills.length*100,50);
  assert.equal(completed.mean,78.8);
  assert.equal(evaluate([],p).mean,0);
  assert.equal(best([],p).status,'NONE');
});

test('Kahn priority queue reorders newly ready nodes before the next pop', () => {
  const catalog = [
    book('BOK001','GENERAL','A2','B1','CORE','COURSEBOOK',['GRAMMAR'],10000,10),
    book('BOK002','GENERAL','A2','B1','FOUNDATION','WORKBOOK',['READING'],10000,10,['BOK001']),
    book('BOK003','GENERAL','A2','B1','CORE','WORKBOOK',['READING'],10000,10),
    book('BOK004','GENERAL','A2','B1','CORE','WORKBOOK',['READING'],10000,10),
    book('BOK005','GENERAL','A2','B1','CORE','REFERENCE',['READING'],10000,10),
  ];
  const expected = ['BOK001','BOK002','BOK003','BOK004','BOK005'];
  for (const items of [catalog,[...catalog].reverse(),[...catalog.slice(2),...catalog.slice(0,2)]]) {
    assert.deepEqual(topological(items,catalog,profile()),expected);
  }
  assert.deepEqual(topological(catalog.slice(1),catalog,profile({ completed:['BOK001'] })),expected.slice(1));
  assert.deepEqual(topological(close(['F01','F03'],books,profile()),books,profile()),['F01','F03']);
  const cycle = [{ ...catalog[0],prerequisites:['BOK002'] },catalog[1]];
  assert.throws(() => topological(cycle,cycle,profile()),/PREREQUISITE_CYCLE/);
  assert.throws(() => topological([catalog[1]],[catalog[1]],profile({ completed:['BOK001'] })),/MISSING_PREREQUISITE/);
});

test('inactive TOEIC and unknown goals fail with 400, never a successful NONE', () => {
  for (const goal of ['TOEIC','UNKNOWN','ielts',null,42]) {
    assert.throws(() => parseProfileDTO({ goal },books),
      (error) => error.status===400 && error.details[0].field==='goal');
  }
  assert.equal(parseProfileDTO({ goal:'IELTS' },books).goal,'IELTS');
  assert.equal(best([],parseProfileDTO({ goal:'GENERAL' },books)).status,'NONE');
});

test('completedBookIds validates type, exact ID format, duplicates and the 100-ID boundary', () => {
  const invalid = [null,'BOK001',[1],[''],['BOK01'],['BOK0001'],['bok001'],[' BOK001'],['BOK001 '],
    ['BOK001','BOK001'],Array.from({ length:101 },(_,i) => `BOK${String(i).padStart(3,'0')}`)];
  for (const completedBookIds of invalid) {
    assert.throws(() => parseProfileDTO({ goal:'GENERAL',completedBookIds },books),
      (error) => error.status===400 && error.details[0].field==='completedBookIds');
  }
  assert.deepEqual(parseProfileDTO({ goal:'GENERAL' },books).completed,[]);
  const ids = Array.from({ length:100 },(_,i) => `BOK${String(i).padStart(3,'0')}`);
  assert.deepEqual(parseProfileDTO({ goal:'GENERAL',completedBookIds:ids },[{ ...books[0],id:'BOK001',active:false }]).completed,['BOK001']);
});

test('a valid unknown completed ID cannot hide a missing prerequisite', () => {
  const catalog = [{ ...books[0],id:'BOK001',prerequisites:['BOK999'] }];
  const p = parseProfileDTO({ goal:'GENERAL',completedBookIds:['BOK999'] },catalog);
  assert.deepEqual(p.completed,[]);
  assert.throws(() => close(['BOK001'],catalog,p),/MISSING_PREREQUISITE/);
  // Defensive closure check also holds for direct calls with unnormalized fixtures.
  assert.throws(() => close(['BOK001'],catalog,profile({ completed:['BOK999'] })),/MISSING_PREREQUISITE/);
});
test('prerequisites still require metadata, availability, language; cycles/missing IDs fail', () => {
  const p = profile({goal:'IELTS',level:'B1'});
  for (const change of [{stock:0},{active:false},{recommendable:false},{minutes:0},{skills:[]},{language:'EN_VI'}]) {
    const catalog = books.map((b) => b.id==='F05'?{...b,...change}:b);
    assert.throws(() => close(['F06'],catalog,p),/BOOK_INELIGIBLE/);
  }
  assert.throws(() => close(['missing'],books,p),/MISSING_PREREQUISITE/);
  assert.throws(() => close(['F06'],books.map((b) => b.id==='F05'?{...b,prerequisites:['F06']}:b),p),/PREREQUISITE_CYCLE/);
});
test('EN_VI accepts EN and EN_VI; EN excludes bilingual books', () => {
  const bilingual = {...books[0],language:'EN_VI'};
  assert(!eligible(bilingual,profile()));
  assert(eligible(bilingual,profile({language:'EN_VI'})));
  assert(eligible(books[0],profile({language:'EN_VI'})));
});
test('zero price produces finite marginal benefit; candidate order does not affect output', () => {
  const free = {...books[0],price:0};
  assert(Number.isFinite((1+score(free,profile())/100)/(Math.max(1,free.price)/100000)));
  assert.equal(score(free,profile()),90);
  assert.deepEqual(best([...books].reverse(),profile()),best(books,profile()));
});

function largeCatalog() {
  const general = Array.from({ length:16 },(_,i) =>
    book(`BOK${String(i+1).padStart(3,'0')}`,'GENERAL','A2','B1','FOUNDATION','REFERENCE',['VOCABULARY'],400000,100));
  general[0] = { ...general[0],role:'COURSEBOOK',skills:['GRAMMAR'],price:50000 };
  general[1] = { ...general[1],role:'WORKBOOK',skills:['READING'],price:60000 };
  general[2] = { ...general[2],role:'COURSEBOOK',skills:['GRAMMAR','READING'],price:180000,minutes:200 };
  const ielts = general.map((b,i) => ({ ...b,id:`BOK${String(i+17).padStart(3,'0')}`,goals:['IELTS'] }));
  return [...general,...ielts];
}

test('32-book synthetic catalog covers both goals and exercises greedy plus an improving 1-for-1 swap', (t) => {
  const catalog = largeCatalog(), p = profile(), trace = [];
  assert.equal(catalog.length,32);
  for (const goal of ['GENERAL','IELTS']) {
    assert.equal(catalog.filter((b) => b.goals.includes(goal)).length,16);
    assert.equal(catalog.filter((b) => eligible(b,profile({ goal,level:'B1' }))).length,16);
  }
  const started = performance.now();
  const result = best(catalog,p,trace);
  const runtimeMs = performance.now()-started;
  assert.deepEqual(trace[0],{ phase:'branch',candidates:16,method:'heuristic' });
  assert.deepEqual(trace[1],{ phase:'greedy',ids:['BOK001','BOK002'] });
  assert.deepEqual(trace[2],{ phase:'swap',ids:['BOK001','BOK003'] });
  assert.equal(trace.length,3);
  assert.deepEqual(result.ids,['BOK001','BOK003']);
  assert.equal(result.status,'COMPLETE');
  assert.equal(result.price,230000);
  assert.equal(result.valid,true);
  const greedy = evaluate(close(trace[1].ids,catalog,p),p);
  assert(compare(result,greedy)<0,'swap must strictly improve the documented objective');
  assert.deepEqual(best([...catalog].reverse(),p),result);
  const selected = close(result.ids,catalog,p);
  const skillOccurrences = selected.reduce((sum,b) => sum+p.skills.filter((s) => b.skills.includes(s)).length,0);
  const overlap = (skillOccurrences-result.covered)/skillOccurrences;
  assert.equal(overlap,1/3);
  t.diagnostic(`synthetic fixture: coverage=100%, requested-skill overlap=${overlap.toFixed(3)}, runtimeMs=${runtimeMs.toFixed(3)}; not production measurements`);
});

test('15 candidates use exhaustive search; impossible candidates still count toward the threshold', () => {
  const catalog = largeCatalog().filter((b) => b.goals.includes('GENERAL'));
  const trace = [];
  assert.deepEqual(best(catalog.slice(0,15),profile(),trace).ids,['BOK003']);
  assert.deepEqual(trace[0],{ phase:'branch',candidates:15,method:'exhaustive' });
  const impossible = catalog.map((b) => ({ ...b,price:1000000 })), heuristicTrace = [];
  assert.equal(best(impossible,profile(),heuristicTrace).status,'NONE');
  assert.deepEqual(heuristicTrace[0],{ phase:'branch',candidates:16,method:'heuristic' });
});
test('contract documents the fixture prices and recalculated examples', () => {
  const doc = readFileSync(resolve(__dirname,'../../docs/contracts/recommendation-rules.md'),'utf8');
  for (const b of books) {
    const line = doc.split('\n').find((l) => l.startsWith(`| ${b.id} |`));
    assert(line, `Missing ${b.id}`);
    const cells = line.split('|').map((s) => s.trim());
    assert.equal(Number(cells[8].replaceAll('.','')), b.price);
    assert.equal(Number(cells[9].replaceAll('.','')), b.minutes);
  }
  assert.match(doc,/83,7/);
  assert.match(doc,/79,7/);
  assert.match(doc,/\{F07, F08\} = 200\.000/);
  assert.match(doc,/rulesVersion = "1"/);
  assert.match(doc,/≥ 30 sách\/edition/);
  assert.match(doc,/\| Goal hỗ trợ \| `GENERAL`, `IELTS` \|/);
  assert.match(doc,/\*\*Kết quả:\*\* `COMPLETE`, coverage 100%, `remainingBudgetVnd = 290\.000`/);
  assert.match(doc,/\*\*Kết quả:\*\* `PARTIAL`, coverage 66,7%, `missingSkills = \[WRITING\]`/);
  assert.match(doc,/\*\*Kết quả:\*\* `NONE`, `bundleId = null`/);
});

test('F09: evaluateBundle distinguishes editing vs new generation and reports MISSING_PREREQUISITE without silently pulling back deleted prerequisite', () => {
  const { evaluateBundle } = require('../src/services/recommendation/evaluateBundle');
  const catalog = [
    {
      id: 'BOK001',
      status: 'active',
      stock: 10,
      priceVnd: 150000,
      learning: {
        levelMin: 'A1',
        levelMax: 'A2',
        stage: 'FOUNDATION',
        role: 'COURSEBOOK',
        language: 'EN',
        goals: ['GENERAL'],
        skills: ['GRAMMAR'],
        isRecommendable: true,
        estimatedMinutes: 300,
        prerequisiteBookIds: []
      }
    },
    {
      id: 'BOK002',
      status: 'active',
      stock: 10,
      priceVnd: 150000,
      learning: {
        levelMin: 'A2',
        levelMax: 'B1',
        stage: 'CORE',
        role: 'COURSEBOOK',
        language: 'EN',
        goals: ['GENERAL'],
        skills: ['READING'],
        isRecommendable: true,
        estimatedMinutes: 300,
        prerequisiteBookIds: ['BOK001']
      }
    }
  ];

  const profileDto = {
    goal: 'GENERAL',
    level: 'A2',
    skills: ['GRAMMAR', 'READING'],
    budgetVnd: 500000,
    availableDays: 60,
    dailyMinutes: 30,
    language: 'EN',
    completedBookIds: []
  };

  // User sends only BOK002 (having deleted prerequisite BOK001)
  const editResult = evaluateBundle(profileDto, ['BOK002'], catalog);

  assert.equal(editResult.valid, false, 'Edit with missing prerequisite must be invalid');
  assert.equal(editResult.status, 'INVALID');
  const missingViolation = editResult.violations.find(v => v.code === 'MISSING_PREREQUISITE');
  assert(missingViolation, 'Must record MISSING_PREREQUISITE violation');
  assert.equal(missingViolation.bookId, 'BOK001');

  // Verify that BOK001 was NOT silently re-added
  const itemIds = editResult.bundle.items.map(b => b.id);
  assert(!itemIds.includes('BOK001'), 'Must not silently re-add deleted prerequisite BOK001');

  // Conversely, generation mode with autoResolve: true does complete closure
  const genResult = evaluateBundle(profileDto, ['BOK002'], catalog, { autoResolve: true });
  assert.equal(genResult.valid, true);
  assert.deepEqual(genResult.bundle.orderedBookIds, ['BOK001', 'BOK002']);
});
