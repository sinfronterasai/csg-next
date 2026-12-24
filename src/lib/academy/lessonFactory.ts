import type { Lesson, Question } from './Module01';
export type Activity = { title:string; directions:string; tasks:Question[] };
export type CourseLesson = Lesson & { activity?:Activity; project?:boolean };
export type Module = { number:number; title:string; lessons:CourseLesson[] };
type Q = [prompt:string,correct:string,distractor1:string,distractor2:string,explanation:string];
type Entry = [heading:string,body:string];
export function questions(rows: Q[]): Question[] {
  return rows.map(([prompt,good,bad1,bad2,explanation],i)=>{
    const options=[good,bad1,bad2];
    const answer=i%3;
    [options[0],options[answer]]=[options[answer],options[0]];
    return {prompt,options,answer,explanation};
  });
}
export function activity(title:string,directions:string,tasks:Q[]):Activity {
  return {title,directions,tasks:questions(tasks)};
}
export function lesson(input:{
  id:string; title:string; objective:string; intro:[string,string,string,string]; core:Entry[];
  visual:Entry[]; chart:string; practice:string; quiz:Q[]; takeaway:string;
  activity?:Activity; project?:boolean;
}):CourseLesson {
  return {
    id:input.id,title:input.title,objective:input.objective,intro:input.intro,
    sections:input.core.map(([heading,body])=>({heading,body})),
    visual:input.visual.map(([label,detail])=>({label,detail})),
    chartPrompt:input.chart,practice:input.practice,questions:questions(input.quiz),
    takeaway:input.takeaway,activity:input.activity,project:input.project
  };
}
export function activityPassed(activity:Activity|undefined,answers:Record<number,number>):boolean {
  return !activity||activity.tasks.every((q,i)=>answers[i]===q.answer);
}
export function separation(a:number,b:number):number {
  if(!Number.isFinite(a)||!Number.isFinite(b))return NaN;
  const d=((a-b)%360+360)%360;
  return Math.min(d,360-d);
}
export function findAspect(a:number,b:number,orb=5):{name:string;angle:number;distance:number;orb:number}|null {
  const d=separation(a,b);
  if(!Number.isFinite(d)||!Number.isFinite(orb)||orb<0||orb>15)return null;
  const angles=[['Conjunction',0],['Sextile',60],['Square',90],['Trine',120],['Opposition',180]] as const;
  const nearest=angles.map(([name,angle])=>({name,angle,distance:d,orb:Math.abs(d-angle)})).sort((x,y)=>x.orb-y.orb)[0];
  return nearest.orb<=orb?nearest:null;
}
