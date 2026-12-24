'use client';

import { useEffect, useState } from 'react';
import { scoreQuiz, type Lesson, type Question } from '@/lib/academy/Module01';
import { LESSONS, MODULES, moduleForLesson, courseCanComplete, courseComplete, PROJECT_FIELDS, RUBRIC, type Project } from '@/lib/academy/Course';
import { activityPassed, type CourseLesson } from '@/lib/academy/lessonFactory';
import PracticeTools from './PracticeTools';

const STORAGE = 'csg-astrology-from-zero-v1';
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const panel = 'glass-panel rounded-2xl p-5 sm:p-7 border border-gold/20';
const button = 'rounded-xl px-4 py-3 border border-gold/40 text-gold hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-40 disabled:cursor-not-allowed';
const primary = 'rounded-xl px-5 py-3 bg-gold text-cosmic-950 font-semibold hover:bg-gold-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:opacity-40 disabled:cursor-not-allowed';
type Progress = { completed:string[]; notes:Record<string,string>; active:number; project?:Project; reviewed?:boolean[] };
const empty: Progress = { completed:[], notes:{}, active:0 };
export function parseProgress(value: string|null): Progress {
  try {
    const p = JSON.parse(value || 'null');
    if (!p || !Array.isArray(p.completed)) return empty;
    const completed = LESSONS.map(l=>l.id).filter(id=>p.completed.includes(id));
    const notes:Record<string,string> = {};
    LESSONS.forEach(l=> { if (typeof p.notes?.[l.id] === 'string') notes[l.id]=p.notes[l.id].slice(0,5000); });
    const project:Project={};
    PROJECT_FIELDS.forEach(([id])=>{if(typeof p.project?.[id]==='string')project[id]=p.project[id].slice(0,5000);});
    const reviewed=Array.isArray(p.reviewed)?RUBRIC.map((_,i)=>p.reviewed[i]===true):undefined;
    return {completed,notes,active:Number.isInteger(p.active)&&p.active>=0&&p.active<LESSONS.length?p.active:0,...(Object.keys(project).length?{project}:{}),...(reviewed?{reviewed}:{})};
  } catch { return empty; }
}
function downloadText(name:string,text:string) {
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function downloadReference(lesson:Lesson) {
  const text = ['ASTROLOGY FROM ZERO',moduleForLesson(lesson).title,lesson.title,lesson.objective,'',...lesson.sections.flatMap(s=>[s.heading,s.body,'']),'Visual guide',...lesson.visual.map(v=>v.label+': '+v.detail),'Your chart',lesson.chartPrompt,'Takeaway',lesson.takeaway,...(lesson.sources||[]).map(s=>s.title+' — '+s.url)].join('\n');
  downloadText(lesson.id+'-reference.txt',text);
}
type Preview = { sun?:{signLabel?:string}; moon?:{signLabel?:string}; ascendant?:{signLabel?:string}; birth?:{unknownTime?:boolean} };
function ChartExplorer({onReady}:{onReady:(ready:boolean)=>void}) {
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const [sun,setSun]=useState('');
  const [moon,setMoon]=useState('');
  const [known,setKnown]=useState('');
  const [opened,setOpened]=useState(false);
  const [verified,setVerified]=useState(false);
  useEffect(()=>{onReady((opened||verified)&&Boolean(sun)&&Boolean(moon)&&Boolean(known));},[opened,verified,sun,moon,known,onReady]);
  async function refresh() {
    setBusy(true);setStatus('');setVerified(false);
    try {
      const res=await fetch('/api/birth-chart',{cache:'no-store'});
      if(res.status===401){setStatus('Sign in to load a saved chart, or record your placements manually.');return;}
      if(!res.ok) throw Error('unavailable');
      const result=await res.json();
      if(!result.hasChart||!result.chart){setStatus('No saved chart found. Generate one first.');return;}
      const c:Preview=result.chart;
      const s=c.sun?.signLabel||'',m=c.moon?.signLabel||'';
      if(!SIGNS.includes(s)||!SIGNS.includes(m)||typeof c.birth?.unknownTime!=='boolean') throw Error('incomplete');
      setSun(s);setMoon(m);setKnown(c.birth.unknownTime?'unknown':'known');setVerified(true);
      setStatus(c.birth.unknownTime?'Saved chart loaded. Moon sign may be time-sensitive; do not rely on the Ascendant or houses.':'Saved chart loaded. Compare these placements with your chart wheel.');
    } catch {setStatus('Saved chart unavailable. You can still use the chart tool and record the results manually.');}
    finally{setBusy(false);}
  }
  return <div className="mt-5 rounded-2xl bg-cosmic-950/70 border border-gold/20 p-4 space-y-4">
    <h3 className="text-xl text-gold">Personal chart explorer</h3>
    <p className="text-sm text-gray-300">Generate or view your own chart in a new tab, then come back to record your placements. No birth details are stored by the course.</p>
    <div className="flex flex-wrap gap-3">
      <a href="/birth-chart" target="_blank" rel="noopener noreferrer" className={primary} onClick={()=>setOpened(true)}>Open birth chart tool ↗</a>
      <button type="button" className={button} disabled={busy} onClick={refresh}>{busy?'Loading…':'Load saved chart'}</button>
    </div>
    <p role="status" className="text-sm text-gray-300">{status}</p>
    <div className="grid sm:grid-cols-3 gap-3">
      <label className="text-sm">Sun sign<select value={sun} onChange={e=>{setSun(e.target.value);setVerified(false);}} className="block w-full rounded-lg p-2 mt-2"><option value="">Select</option>{SIGNS.map(s=><option key={s}>{s}</option>)}</select></label>
      <label className="text-sm">Moon sign (as reported)<select value={moon} onChange={e=>{setMoon(e.target.value);setVerified(false);}} className="block w-full rounded-lg p-2 mt-2"><option value="">Select</option>{SIGNS.map(s=><option key={s}>{s}</option>)}</select></label>
      <label className="text-sm">Birth time<select value={known} onChange={e=>{setKnown(e.target.value);setVerified(false);}} className="block w-full rounded-lg p-2 mt-2"><option value="">Select</option><option value="known">Known</option><option value="unknown">Unknown</option></select></label>
    </div>
    {known==='unknown'&&<p className="text-sm text-gold">Treat Moon sign with caution if it changes signs that day. Do not use houses or the Ascendant as reliable placements.</p>}
    {(opened||verified)&&sun&&moon&&known&&<p className="text-sm text-green-300" role="status">Chart exercise recorded for this session.</p>}
  </div>;
}
function Questions({questions,answers,onChange,prefix}:{questions:Question[];answers:Record<number,number>;onChange:(i:number,j:number)=>void;prefix:string}){
  return <div className="space-y-6">{questions.map((q,i)=><fieldset key={q.prompt}><legend className="font-semibold mb-3">{i+1}. {q.prompt}</legend><div className="space-y-2">{q.options.map((option,j)=><label key={option} className={'flex items-start gap-3 cursor-pointer rounded-xl border p-3 '+(answers[i]===j?'border-gold bg-gold/10':'border-white/15 hover:border-gold/40')}><input type="radio" className="mt-1 accent-gold" name={prefix+'-'+i} checked={answers[i]===j} onChange={()=>onChange(i,j)}/><span>{option}</span></label>)}</div>{answers[i]!==undefined&&<p role="status" className={'mt-3 text-sm '+(answers[i]===q.answer?'text-green-300':'text-amber-200')}>{answers[i]===q.answer?'Correct! ':'Not quite. '}{q.explanation}</p>}</fieldset>)}</div>;
}
function ProjectView({project,reviewed,onProject,onReviewed}:{project:Project;reviewed:boolean[];onProject:(p:Project)=>void;onReviewed:(r:boolean[])=>void}){
  return <section className={panel+' space-y-5'}><h3 className="text-xl text-gold">Final birth-chart project</h3><p className="text-gray-300">Write your reading in the fields below. Each field requires at least 30 characters; the rubric is a self-assessment, not an automated evaluation of interpretation.</p>
    {PROJECT_FIELDS.map(([id,label,hint])=><label key={id} className="block">{label}<span className="block text-sm text-gray-400 mt-1">{hint}</span><textarea className="form-dark-control block w-full mt-2 border rounded-xl p-3" rows={4} maxLength={5000} value={project[id]||''} onChange={e=>onProject({...project,[id]:e.target.value})}/></label>)}
    <h4 className="font-semibold text-gold">Self-review rubric</h4>{RUBRIC.map((r,i)=><label key={r} className="flex gap-3 items-start p-3 border border-white/15 rounded-xl"><input type="checkbox" className="mt-1 accent-gold" checked={reviewed[i]===true} onChange={e=>onReviewed(RUBRIC.map((_,j)=>j===i?e.target.checked:reviewed[j]===true))}/><span>{r}</span></label>)}
    <button className={button} type="button" onClick={()=>downloadText('astrology-from-zero-final-project.txt',PROJECT_FIELDS.map(([id,label])=>label+'\n'+(project[id]||'')+'\n').join('\n')+'\nSelf-review\n'+RUBRIC.map((r,i)=>(reviewed[i]?'[x] ':'[ ] ')+r).join('\n'))}>Download project notes</button>
  </section>;
}
function LessonView({lesson,initialNote,done,onNote,onComplete,project,reviewed,onProject,onReviewed}:{lesson:CourseLesson;initialNote:string;done:boolean;onNote:(note:string)=>void;onComplete:()=>void;project:Project;reviewed:boolean[];onProject:(project:Project)=>void;onReviewed:(reviewed:boolean[])=>void}) {
  const [answers,setAnswers]=useState<Record<number,number>>({});
  const [activityAnswers,setActivityAnswers]=useState<Record<number,number>>({});
  const [note,setNote]=useState(initialNote);
  const [chartReady,setChartReady]=useState(false);
  const module=moduleForLesson(lesson);
  const correct=scoreQuiz(lesson.questions,answers);
  const complete=courseCanComplete(lesson,answers,note,chartReady,activityAnswers,project,reviewed);
  return <article className="min-w-0 space-y-6">
    <header><p className="text-gold text-sm">{module.title} · Lesson {module.lessons.indexOf(lesson)+1} of {module.lessons.length}</p><h2 className="text-3xl sm:text-4xl mt-2 text-white">{lesson.title}</h2><p className="text-gray-300 mt-3 leading-relaxed">{lesson.objective}</p></header>
    <section className={panel}><h3 className="text-xl text-gold mb-4">Lesson introduction</h3>
      <video controls playsInline preload="metadata" className="w-full rounded-xl bg-cosmic-950 aspect-video" src={'/academy/astrology-from-zero/'+lesson.id+'.mp4'} aria-label={lesson.title+' introduction'} />
      <details className="mt-4 text-gray-300"><summary className="cursor-pointer text-gold">Read introduction transcript</summary><ol className="list-decimal pl-5 mt-3 space-y-2">{lesson.intro.map(x=><li key={x}>{x}</li>)}</ol></details>
    </section>
    {lesson.id==='understanding-planetary-transits'&&<section className={panel}><h3 className="text-xl text-gold mb-3">Lesson companion: planetary transits</h3><p className="text-sm text-gray-300 mb-4">6 min 6 sec · narrated with on-screen captions. Covers transit versus natal aspects, relative planetary speeds, retrogrades, orbs and worked examples. Timing estimates and interpretive conventions are illustrative.</p><video controls playsInline preload="metadata" className="w-full rounded-xl bg-cosmic-950 aspect-video" src="/academy/astrology-from-zero/transits-lesson-companion.mp4" aria-label="Planetary transits full lesson companion"/><p className="text-sm text-gray-300 mt-3">For a written alternative, the core lesson below explains the same central concepts.</p></section>}
    <section className={panel}><h3 className="text-xl text-gold mb-5">Core lesson</h3><div className="space-y-5">{lesson.sections.map(s=><div key={s.heading}><h4 className="font-semibold text-white mb-2">{s.heading}</h4><p className="leading-7 text-gray-300">{s.body}</p></div>)}</div>{lesson.sources&&<div className="mt-5 text-sm"><h4 className="font-semibold text-white">Further reading</h4>{lesson.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="block mt-2 text-gold underline">{s.title}</a>)}</div>}</section>
    <section className={panel}><h3 className="text-xl text-gold mb-4">Visual guide</h3><div className="grid sm:grid-cols-2 gap-3">{lesson.visual.map(v=><div key={v.label} className="rounded-xl border border-gold/20 bg-cosmic-950/60 p-4"><span className="text-gold font-serif text-lg">{v.label}</span><p className="text-sm text-gray-300 mt-1">{v.detail}</p></div>)}</div></section>
    <section className={panel}><h3 className="text-xl text-gold mb-3">Your chart</h3><p className="text-gray-300 leading-7">{lesson.chartPrompt}</p>{lesson.id==='first-birth-chart'?<ChartExplorer onReady={setChartReady}/>:<a href="/birth-chart" target="_blank" rel="noopener noreferrer" className="inline-block mt-4 text-gold underline">Open your birth chart ↗</a>}{module.number===7&&<a href="/transits" target="_blank" rel="noopener noreferrer" className="block mt-3 text-gold underline">Explore CSG transits ↗</a>}</section>
    <section className={panel}><h3 className="text-xl text-gold mb-3">Interactive practice &amp; journal</h3><p className="text-gray-300 leading-7">{lesson.practice}</p>{lesson.activity&&<PracticeTools moduleNumber={module.number}/>}<label className="block mt-4" htmlFor="lesson-note">Your reflection</label><textarea id="lesson-note" value={note} maxLength={5000} rows={5} onChange={e=>{setNote(e.target.value);onNote(e.target.value);}} className="form-dark-control w-full mt-2 border rounded-xl p-3" placeholder="Write your observations here…" /><p className="text-xs text-gray-400 mt-2">Notes and completion are saved in this browser only. Avoid entering personal birth details or sensitive information.</p></section>
    {lesson.activity&&<section className={panel}><h3 className="text-xl text-gold mb-3">{lesson.activity.title}</h3><p className="text-gray-300 mb-5">{lesson.activity.directions}</p><p aria-live="polite" className="text-sm text-gold mb-4">{activityPassed(lesson.activity,activityAnswers)?'Activity passed ✓':'Complete every activity question correctly.'}</p><Questions questions={lesson.activity.tasks} answers={activityAnswers} onChange={(i,j)=>setActivityAnswers(a=>({...a,[i]:j}))} prefix="activity"/></section>}
    <section className={panel}><h3 className="text-xl text-gold mb-3">Knowledge check</h3><p className="text-gray-300 mb-5" aria-live="polite">{correct} of {lesson.questions.length} correct · retry as often as you need</p><Questions questions={lesson.questions} answers={answers} onChange={(i,j)=>setAnswers(a=>({...a,[i]:j}))} prefix="quiz"/></section>
    {lesson.project&&<ProjectView project={project} reviewed={reviewed} onProject={onProject} onReviewed={onReviewed}/>}
    <section className={panel}><h3 className="text-xl text-gold mb-3">Summary &amp; reference</h3><p className="text-gray-300 leading-7">{lesson.takeaway}</p><div className="mt-5 flex flex-wrap gap-3"><button type="button" className={button} onClick={()=>downloadReference(lesson)}>Download lesson reference</button><button type="button" disabled={!complete||done} className={primary} onClick={onComplete}>{done?'Lesson completed ✓':'Mark lesson complete'}</button></div>{!done&&!complete&&<p className="text-sm text-gray-400 mt-3">Complete the journal, answer all questions correctly{lesson.id==='first-birth-chart'?' and record your chart exercise':''}{lesson.activity?' and pass the module activity':''}{lesson.project?' and finish the project and self-review':''} to finish.</p>}</section>
  </article>;
}
export default function CourseView(){
  const [progress,setProgress]=useState<Progress>(empty);
  const [hydrated,setHydrated]=useState(false);
  const [storageAvailable,setStorageAvailable]=useState(true);
  useEffect(()=>{try{setProgress(parseProgress(localStorage.getItem(STORAGE)));}catch{setStorageAvailable(false);}setHydrated(true);},[]);
  useEffect(()=>{if(hydrated){try{localStorage.setItem(STORAGE,JSON.stringify(progress));}catch{setStorageAvailable(false);}}},[progress,hydrated]);
  const current=LESSONS[progress.active];
  const currentModule=moduleForLesson(current);
  const [certificateName,setCertificateName]=useState('');
  function navigate(index:number){setProgress(p=>({...p,active:index}));window.scrollTo({top:0,behavior:'smooth'});}
  return <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-24">
    <div className="mb-9"><a className="text-gold text-sm hover:underline" href="/">Cosmic Spirit Guide</a><h1 className="text-4xl sm:text-6xl text-white mt-3">Astrology from Zero</h1><p className="text-gray-300 mt-3">Western tropical astrology · Beginner course · 8 modules / 40 lessons</p><p className="text-sm text-gold mt-2">{progress.completed.length} of {LESSONS.length} lessons complete</p><progress className="w-full max-w-sm mt-3 accent-gold" aria-label="Course progress" value={progress.completed.length} max={LESSONS.length}/>{!storageAvailable&&<p role="status" className="text-amber-200 text-sm">Browser storage is unavailable; progress is session-only.</p>}</div>
    <div className="grid lg:grid-cols-[300px_minmax(0,1fr)] gap-8 items-start">
      <aside className="space-y-4 lg:sticky lg:top-28"><nav aria-label="Course lessons" className={panel+' space-y-4 lg:max-h-[72vh] lg:overflow-y-auto'}><h2 className="text-lg text-gold">Course modules</h2>{MODULES.map(m=><details key={m.number} open={m.number===currentModule.number?true:undefined} className="border-b border-white/10 pb-3"><summary className="text-sm cursor-pointer font-semibold text-gold">Module {m.number}: {m.title} <span className="block text-xs text-gray-400 mt-1">{m.lessons.filter(l=>progress.completed.includes(l.id)).length}/{m.lessons.length} complete</span></summary><div className="space-y-1 mt-2">{m.lessons.map((l,i)=><button type="button" key={l.id} aria-current={current.id===l.id?'step':undefined} onClick={()=>navigate(LESSONS.indexOf(l))} className={'w-full text-left p-3 rounded-xl border text-sm '+(current.id===l.id?'border-gold bg-gold/10 text-gold':'border-transparent hover:bg-white/5 text-gray-200')}>{progress.completed.includes(l.id)?'✓ ': (i+1)+'. '}{l.title}</button>)}</div></details>)}</nav></aside>
      <div className="min-w-0">
        {hydrated ? <LessonView key={current.id} lesson={current} initialNote={progress.notes[current.id]||''} done={progress.completed.includes(current.id)} onNote={note=>setProgress(p=>({...p,notes:{...p.notes,[current.id]:note}}))} onComplete={()=>setProgress(p=>({...p,completed:[...new Set([...p.completed,current.id])]}))} project={progress.project||{}} reviewed={progress.reviewed||[]} onProject={project=>setProgress(p=>({...p,project}))} onReviewed={reviewed=>setProgress(p=>({...p,reviewed}))}/> : <p role="status" className="text-gray-300">Loading lesson…</p>}
        <div className="flex justify-between mt-6 gap-3"><button type="button" className={button} disabled={progress.active===0} onClick={()=>navigate(progress.active-1)}>Previous lesson</button><button type="button" className={primary} disabled={progress.active===LESSONS.length-1||!progress.completed.includes(current.id)} onClick={()=>navigate(progress.active+1)}>Next lesson</button></div>
        {currentModule.lessons.every(l=>progress.completed.includes(l.id))&&<div className={panel+' mt-6'} role="status"><h3 className="text-xl text-gold">Module {currentModule.number} complete!</h3><p className="mt-2 text-gray-300">All {currentModule.lessons.length} lessons in this module are complete.</p></div>}
        {courseComplete(progress.completed)&&<section className={panel+' mt-6 space-y-4'}><h3 className="text-2xl text-gold">Astrology from Zero complete!</h3><p className="text-gray-300">All 40 lessons and the final self-assessed project are complete. Download your course completion acknowledgement. This is not a professional license or externally accredited certification.</p><label className="block">Name for your certificate (optional)<input className="form-dark-control block w-full rounded-xl border p-3 mt-2" value={certificateName} maxLength={100} onChange={e=>setCertificateName(e.target.value)}/></label><button type="button" className={primary} onClick={()=>downloadText('astrology-from-zero-certificate.txt',['COSMIC SPIRIT GUIDE','ASTROLOGY FROM ZERO','Certificate of Course Completion',certificateName.trim()||'Course participant','Completed 8 modules and 40 lessons, including the self-assessed final chart reading.','Generated '+new Date().toLocaleDateString(),'Browser-local completion acknowledgement; not accredited or professionally qualifying.'].join('\n'))}>Download certificate of completion</button></section>}
      </div>
    </div>
  </div>;
}
