import fs from 'node:fs';
import path from 'node:path';
import {LESSONS,MODULES,courseCanComplete,courseComplete,PROJECT_FIELDS,RUBRIC,projectReady,signDetails,moduleForLesson} from '../../src/lib/academy/Course';
import {findAspect,separation} from '../../src/lib/academy/lessonFactory';
const expected=[4,6,4,6,6,5,4,5];
describe('complete Astrology from Zero course',()=>{
 test('all 40 lessons in eight verified modules have the standard structure and video asset',()=>{
  expect(MODULES.map(m=>m.lessons.length)).toEqual(expected);
  expect(LESSONS).toHaveLength(40);
  expect(new Set(LESSONS.map(l=>l.id)).size).toBe(40);
  for(const m of MODULES){
   expect(m.lessons.some(l=>l.activity||l.id==='first-birth-chart')).toBe(true);
   for(const l of m.lessons){
    expect(moduleForLesson(l)).toBe(m);
    expect(l.intro.length).toBeGreaterThanOrEqual(4);
    expect(l.sections.length).toBeGreaterThanOrEqual(4);
    expect(l.visual.length).toBeGreaterThanOrEqual(3);
    expect(l.chartPrompt&&l.practice&&l.takeaway).toBeTruthy();
    expect(l.questions.length).toBeGreaterThanOrEqual(3);
    expect(l.questions.length).toBeLessThanOrEqual(5);
    for(const q of [...l.questions,...(l.activity?.tasks||[])]){
     expect(new Set(q.options).size).toBe(q.options.length);
     expect(q.options[q.answer]).toBeTruthy();
     expect(q.explanation).toBeTruthy();
    }
    expect(fs.statSync(path.join(process.cwd(),'public','academy','astrology-from-zero',l.id+'.mp4')).size).toBeGreaterThan(1000);
   }
  }
  expect(fs.statSync(path.join(process.cwd(),'public','academy','astrology-from-zero','transits-lesson-companion.mp4')).size).toBeGreaterThan(1000000);
 });
 test('each lesson requires the knowledge check, journal and relevant activity; final project additionally requires rubric',()=>{
  const project=Object.fromEntries(PROJECT_FIELDS.map(([id])=>[id,'A documented and reviewed example observation for this exercise.']));
  const reviewed=RUBRIC.map(()=>true);
  expect(projectReady(project,reviewed)).toBe(true);
  expect(projectReady({},reviewed)).toBe(false);
  expect(projectReady(project,[])).toBe(false);
  for(const l of LESSONS){
   const answers=Object.fromEntries(l.questions.map((q,i)=>[i,q.answer]));
   const activity=Object.fromEntries((l.activity?.tasks||[]).map((q,i)=>[i,q.answer]));
   expect(courseCanComplete(l,answers,'reflection',true,activity,project,reviewed)).toBe(true);
   expect(courseCanComplete(l,{},'reflection',true,activity,project,reviewed)).toBe(false);
   expect(courseCanComplete(l,answers,' ',true,activity,project,reviewed)).toBe(false);
   if(l.activity)expect(courseCanComplete(l,answers,'reflection',true,{},project,reviewed)).toBe(false);
   if(l.project)expect(courseCanComplete(l,answers,'reflection',true,activity,{},reviewed)).toBe(false);
  }
  expect(courseComplete(LESSONS.slice(0,-1).map(l=>l.id))).toBe(false);
  expect(courseComplete(LESSONS.map(l=>l.id))).toBe(true);
 });
 test('zodiac classifications and angular separation are consistent',()=>{
  expect(signDetails(0)).toMatchObject({sign:'Aries',element:'Fire',modality:'Cardinal',polarity:'Outward',ruler:'Mars'});
  expect(signDetails(7)).toMatchObject({sign:'Scorpio',element:'Water',modality:'Fixed',polarity:'Receptive',ruler:'Mars'});
  expect(separation(359,2)).toBe(3);
  expect(separation(350,10)).toBe(20);
  expect(findAspect(0,65,5)?.name).toBe('Sextile');
  expect(findAspect(0,65.01,5)).toBeNull();
  expect(findAspect(0,90,0)?.name).toBe('Square');
  expect(findAspect(NaN,90)).toBeNull();
 });
});
