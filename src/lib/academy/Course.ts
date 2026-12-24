import { LESSONS as FIRST, MODULE_TITLE, canComplete, type Lesson } from './Module01';
import { MODULE as TWO } from './Module02';
import { MODULE as THREE } from './Module03';
import { MODULE as FOUR } from './Module04';
import { MODULE as FIVE } from './Module05';
import { MODULE as SIX } from './Module06';
import { MODULE as SEVEN } from './Module07';
import { MODULE as EIGHT } from './Module08';
import { activityPassed, type CourseLesson, type Module } from './lessonFactory';
export const MODULES:Module[]=[{number:1,title:MODULE_TITLE,lessons:FIRST},TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT];
export const LESSONS:CourseLesson[]=MODULES.flatMap(m=>m.lessons);
export const moduleForLesson=(l:Lesson)=>MODULES.find(m=>m.lessons.some(x=>x.id===l.id))!;
export const PROJECT_FIELDS=[
  ['method','Chart method and limitations','State personal or fictional chart, tropical zodiac, house system and time certainty. Omit identifying data.'],
  ['placements','Placement observations','Record the reliable Big Three and at least three planet/sign/degree observations; include reliable houses only.'],
  ['theme','Symbolic synthesis','Describe one recurring theme and explain which observations support it. Include an alternative interpretation.'],
  ['aspects','Three measured aspects','List three pairs, their longitudes, shortest separation, aspect and orb. Document the orb allowance.'],
  ['transit','Dated or fictional transit example','Identify the moving and natal body, positions, date or fictional status, angle and a tentative reflection.'],
  ['ethics','Ethical review and reflection','State limitations, avoid predictions and include at least two open-ended questions.']
] as const;
export type Project=Partial<Record<typeof PROJECT_FIELDS[number][0],string>>;
export const RUBRIC=[
  'I separated observed positions from symbolic interpretation and stated uncertainty.',
  'I verified each of the three aspects using angular separation and a stated orb.',
  'I included a theme, a transit example and two open-ended reflection questions.',
  'I respected consent, privacy and the limits of astrology; I made no deterministic claims.'
];
export const projectReady=(project:Project,reviewed:boolean[])=>PROJECT_FIELDS.every(([key])=>(project[key]||'').trim().length>=30)&&RUBRIC.every((_,i)=>reviewed[i]===true);
export function courseCanComplete(lesson:CourseLesson,answers:Record<number,number>,note:string,chartReady:boolean,activityAnswers:Record<number,number>,project:Project,reviewed:boolean[]){
  return canComplete(lesson,answers,note,chartReady)&&activityPassed(lesson.activity,activityAnswers)&&(!lesson.project||projectReady(project,reviewed));
}
export const courseComplete=(completed:string[])=>LESSONS.every(l=>completed.includes(l.id));
export const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const ELEMENTS=['Fire','Earth','Air','Water'];
const MODALITIES=['Cardinal','Fixed','Mutable'];
const RULERS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
export function signDetails(index:number){return {sign:SIGNS[index],element:ELEMENTS[index%4],modality:MODALITIES[index%3],polarity:index%2===0?'Outward':'Receptive',ruler:RULERS[index]};}
export const HOUSES=['Self and approach','Resources and values','Everyday learning and exchange','Home and foundations','Creativity and play','Daily routines and service','One-to-one relationships','Shared resources and transition','Broader learning and beliefs','Public role and contribution','Community and shared aims','Retreat and inner life'];
export const PLANETS=[['Sun','Conscious identity and expression'],['Moon','Habit and emotional needs'],['Mercury','Communication and thought'],['Venus','Appreciation and values'],['Mars','Action and assertion'],['Jupiter','Expansion and meaning'],['Saturn','Structure and responsibility'],['Uranus','Change and innovation'],['Neptune','Imagination and ideals'],['Pluto','Transformation and power']];
