import assert from 'node:assert/strict';
import test from 'node:test';
import { journeyWeekDetail } from '../src/features/home/journey-week-detail.ts';
import { reportSections, shareText, reportTrainingGoal } from '../src/features/home/weekly-report.ts';

const today = '2027-01-02';
const now = Date.parse(today+'T14:00:00');
const days = ['2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26','2026-12-27',
  '2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01',today];
const events = days.flatMap((date,i)=>['food','sleep','walk',...(i>=7?['walk']:[])].map((type,n)=>({
  id: 'secret-id-'+i+'-'+n, dogId: 'owner-dog', type, occurredAt: date+'T08:00:00', origin:'local-test',note:'private note',
})));
const row = {dog_id:'owner-dog',journey_id:'journey',program_version_id:'v',step_id:'one'};
const training = {
  journeys:[{id:'journey', dog_id:'owner-dog',program_version_id:'v', active_step_id:'one', state:'active'}],
  sessions:[{...row,id:'s',performed_at:today+'T10:00:00',feedback:'private answer'}],
  milestones:[{...row,id:'m',confirmed_at:today+'T11:00:00'}],
};
const programs = [{id:'v',title:'Koppel',steps:[{id:'one',title:'Ett steg tillsammans'}],currentAgeBreedMatch:true}];
const history = {dogId:'owner-dog',events,training,hasMore:false,loadedThrough:null};
const report = (changes={},previous=false)=>journeyWeekDetail('owner-dog',today,{...history,...changes},programs,now,previous);

test('current week includes today but compares only matching finished days, even over New Year',()=>{
  const week=report();
  assert.equal(week.start,'2026-12-28');
  assert.equal(week.logCount,24);
  assert.equal(week.loggedDays,6);
  assert.equal(week.period,'28 dec 2026 – 2 jan 2027');
  assert.deepEqual(week.changes.map(c=>[c.type,c.current,c.previous]),[['walk',10,5],['food',5,5],['sleep',5,5]]);
  assert.equal(week.comparison.period,'Mån–fre');
  assert.equal(week.training.label,'Ett steg tillsammans');
  const previous=report({},true);
  assert.equal(previous.end,'2026-12-27');
  assert.equal(previous.logCount,21);
  assert.equal(previous.training,null);
  assert.deepEqual(previous.changes,[]);
});

test('missing days, partial pages or missing history never claim a change or an artificial zero',()=>{
  assert.deepEqual(report({events:events.slice(3)}).changes,[]);
  assert.deepEqual(report({hasMore:true,loadedThrough:'2026-12-24T11:00:00'}).changes,[]);
  assert.equal(report({hasMore:true,loadedThrough:'2026-12-28T01:00:00'}).logCount,null);
  assert.deepEqual(reportSections(report({events:null,training:null})),[]);
  assert.equal(report({training:null}).sessions,null);
  assert.equal(report({events:[]}).logCount,0);
  assert.equal(report({events:events.filter(e=>e.type!=='sleep'||e.occurredAt.slice(0,10)<'2026-12-28')}).changes.length,2);
});

test('account scope, foreign journeys, examples, duplicates and future rows stay out of the report',()=>{
  assert.deepEqual(reportSections(report({dogId:'different'})),[]);
  const extra = (...overrides)=>overrides.map((override,i)=>({...events.at(-1),id:'extra'+i,...override}));
  const week=report({events:[...events,events.at(-1),...extra({dogId:'other'},{origin:'example'},{occurredAt:today+'T16:00:00'})],
    training:{...training,sessions:[...training.sessions,training.sessions[0],{...training.sessions[0],id:'b',journey_id:'foreign'}]}});
  assert.equal(week.logCount,24);
  assert.equal(week.sessions,1);
  assert.equal(week.milestones,1);
});

test('sharing is opt-in per section, with the dog name independently optional',()=>{
  const week=report();
  const parts=reportSections(week,{title:'Nästa övning',reason:'private feedback',guidance:'private instruction'});
  assert.equal(shareText(week.period,parts,[],'Luna'),'');
  assert.equal(shareText(week.period,parts,['unknown']),'');
  const goal=shareText(week.period,parts,['goal']);
  assert.match(goal,/Nästa övning/);
  assert.doesNotMatch(goal,/Luna|loggning|Koppel|delmål|privat|Måltider/);
  const all=shareText(week.period,parts,parts.map(p=>p.key),'Luna');
  assert.match(all,/Luna/);
  assert.match(all,/Ett steg tillsammans/);
  assert.match(all,/Promenader · 10 \(5 fler\)/);
  assert.doesNotMatch(all,/secret-id|owner-dog|private|T08|journey/);
});

test('the first active exercise is available without a saved session, excluding blocked or mismatched programs',()=>{
  const summary={journey:training.journeys[0],activeStepTitle:'Ett steg tillsammans',programTitle:'Koppel',followUp:null};
  const goal=(overrides={})=>reportTrainingGoal({dogId:'owner-dog', history:{...training,sessions:[],milestones:[]},
    programs,summary,blocked:new Set(),suggestion:null,...overrides});
  assert.equal(goal().stepId,'one');
  for(const changes of [{history:training},{dogId:'different'},{history:null},{blocked:new Set(['v'])},{programs:[]},
    {programs:[{...programs[0],currentAgeBreedMatch:false}]},{summary:{...summary,journey:{...summary.journey,state:'paused'}}}])
    assert.equal(goal(changes),null);
});
