'use client';
import {useState} from 'react';
import {SIGNS,signDetails,HOUSES,PLANETS} from '@/lib/academy/Course';
import {findAspect,separation} from '@/lib/academy/lessonFactory';
const ctrl='form-dark-control block w-full rounded-lg border p-2 mt-2';
function SignPicker({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void}){
  return <label className="block text-sm">{label}<select className={ctrl} value={value} onChange={e=>onChange(e.target.value)}><option value="">Select a sign</option>{SIGNS.map(s=><option key={s}>{s}</option>)}</select></label>;
}
function ZodiacWheel(){
  const [selected,setSelected]=useState(0);
  const d=signDetails(selected);
  return <div className="space-y-3">
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2" aria-label="Zodiac explorer">{SIGNS.map((s,i)=><button type="button" key={s} aria-pressed={selected===i} onClick={()=>setSelected(i)} className={'rounded-lg p-2 text-sm border '+(selected===i?'border-gold bg-gold/10 text-gold':'border-white/15 text-gray-200')}>{s}</button>)}</div>
    <div className="rounded-lg border border-gold/20 p-4" aria-live="polite"><p className="text-gold text-lg">{d.sign} · {selected*30}°–{selected*30+30}°</p><p>{d.modality} {d.element.toLowerCase()} · {d.polarity.toLowerCase()} · traditional ruler: {d.ruler}</p></div>
  </div>;
}
function BigThree(){
  const [sun,setSun]=useState(''),[moon,setMoon]=useState(''),[asc,setAsc]=useState(''),[time,setTime]=useState('known');
  const details=(s:string)=>s?signDetails(SIGNS.indexOf(s)):null;
  return <div className="space-y-3"><label className="text-sm">Birth-time certainty<select className={ctrl} value={time} onChange={e=>{setTime(e.target.value);setAsc('');}}><option value="known">Known</option><option value="unknown">Unknown</option></select></label>
    <div className="grid sm:grid-cols-3 gap-3"><SignPicker label="Sun sign" value={sun} onChange={setSun}/><SignPicker label="Moon sign (if reliable)" value={moon} onChange={setMoon}/>{time==='known'&&<SignPicker label="Ascendant" value={asc} onChange={setAsc}/>}</div>
    <div role="status" className="space-y-2">{([['Sun',sun,'Conscious expression'],['Moon',moon,'Comfort and habits'],['Ascendant',time==='known'?asc:'','Initial approach']] as const).map(([name,s,meaning])=>{const d=details(s);return d?<p key={name}><strong className="text-gold">{name}:</strong> {d.modality} {d.element.toLowerCase()} · {meaning}</p>:null;})}{time==='unknown'&&<p className="text-amber-200">Leave the Ascendant out; use the Moon only if its sign is reliable for the possible time range.</p>}</div>
  </div>;
}
function PlanetHouse({houseOnly=false}:{houseOnly?:boolean}){
  const [planet,setPlanet]=useState(2),[sign,setSign]=useState('Virgo'),[house,setHouse]=useState('3'),[known,setKnown]=useState(true);
  const d=signDetails(SIGNS.indexOf(sign||'Virgo'));
  return <div className="space-y-3"><div className="grid sm:grid-cols-3 gap-3">{!houseOnly&&<label className="text-sm">Planet<select className={ctrl} value={planet} onChange={e=>setPlanet(Number(e.target.value))}>{PLANETS.map(([p],i)=><option key={p} value={i}>{p}</option>)}</select></label>}{!houseOnly&&<SignPicker label="Sign" value={sign} onChange={setSign}/>}<label className="text-sm">House<select className={ctrl} disabled={!known} value={house} onChange={e=>setHouse(e.target.value)}>{HOUSES.map((_,i)=><option value={i+1} key={i}>{i+1}</option>)}</select></label></div>
    <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={known} onChange={e=>setKnown(e.target.checked)}/> Reliable birth time (or fictional example)</label>
    <div aria-live="polite" className="rounded-lg border border-gold/20 p-4 space-y-2">{!houseOnly&&<><p><strong className="text-gold">{PLANETS[planet][0]}</strong> — {PLANETS[planet][1]}</p>{sign&&<p>{sign} · {d.modality} {d.element.toLowerCase()}</p>}</>}{known?<p><strong className="text-gold">House {house}</strong> — {HOUSES[Number(house)-1]}</p>:<p className="text-amber-200">No reliable house context is available.</p>}<p className="text-sm text-gray-300">Create an open question using the selected symbolic context.</p></div>
  </div>;
}
function AspectCalculator(){
  const [a,setA]=useState('359'),[b,setB]=useState('2'),[orb,setOrb]=useState('5');
  const valid=[a,b,orb].every(v=>v.trim()!==''&&Number.isFinite(Number(v)))&&Number(a)>=0&&Number(a)<360&&Number(b)>=0&&Number(b)<360&&Number(orb)>=0&&Number(orb)<=15;
  const r=valid?findAspect(Number(a),Number(b),Number(orb)):null;
  const dist=valid?separation(Number(a),Number(b)):0;
  return <div className="space-y-3"><div className="grid sm:grid-cols-3 gap-3"><label className="text-sm">Position A (0–359.99°)<input className={ctrl} type="number" min="0" max="359.99" step="0.01" value={a} onChange={e=>setA(e.target.value)}/></label><label className="text-sm">Position B (0–359.99°)<input className={ctrl} type="number" min="0" max="359.99" step="0.01" value={b} onChange={e=>setB(e.target.value)}/></label><label className="text-sm">Allowed orb (0–15°)<input className={ctrl} type="number" min="0" max="15" step="0.1" value={orb} onChange={e=>setOrb(e.target.value)}/></label></div>
    <div aria-live="polite" className="rounded-lg border border-gold/20 p-4">{valid?<><p className="text-gold">Shortest separation: {dist.toFixed(2)}°</p><p>{r?r.name+' · '+r.orb.toFixed(2)+'° from exact':'No major aspect within this orb.'}</p></>:<p className="text-amber-200">Enter two valid longitudes and an orb from 0 to 15 degrees.</p>}</div>
    {valid&&<svg aria-label="Angular separation on a circle" role="img" viewBox="0 0 220 220" className="w-full max-w-[220px] mx-auto"><circle cx="110" cy="110" r="88" stroke="#8f7848" fill="#101326" strokeWidth="2"/>{Array.from({length:12},(_,i)=><line key={i} x1={110+78*Math.cos(i*Math.PI/6)} y1={110-78*Math.sin(i*Math.PI/6)} x2={110+88*Math.cos(i*Math.PI/6)} y2={110-88*Math.sin(i*Math.PI/6)} stroke="#8f7848"/>)}{[Number(a),Number(b)].map((v,i)=>{const x=110+88*Math.cos(v*Math.PI/180),y=110-88*Math.sin(v*Math.PI/180);return <g key={i}><line x1="110" y1="110" x2={x} y2={y} stroke={i?'#b6a5fa':'#eac778'} strokeWidth="3"/><circle cx={x} cy={y} r="5" fill={i?'#b6a5fa':'#eac778'}/></g>;})}<text x="110" y="114" textAnchor="middle" fill="#fff" fontSize="13">{dist.toFixed(1)}°</text></svg>}
  </div>;
}
function TransitLog(){
  const [date,setDate]=useState(''),[moving,setMoving]=useState('Saturn'),[natal,setNatal]=useState('Sun');
  return <div className="space-y-4"><a href="/transits" target="_blank" rel="noopener noreferrer" className="text-gold underline">Explore CSG transits ↗</a><div className="grid sm:grid-cols-3 gap-3"><label className="text-sm">Observation date<input type="date" value={date} className={ctrl} onChange={e=>setDate(e.target.value)}/></label><label className="text-sm">Transiting planet<select className={ctrl} value={moving} onChange={e=>setMoving(e.target.value)}>{PLANETS.map(([p])=><option key={p}>{p}</option>)}</select></label><label className="text-sm">Natal placement<select className={ctrl} value={natal} onChange={e=>setNatal(e.target.value)}>{PLANETS.map(([p])=><option key={p}>{p}</option>)}</select></label></div><p className="text-sm text-gray-300">{date||'Choose a date'} · transiting {moving} / natal {natal}. Enter verified longitudes below, then copy the observation into your journal. Default values are fictional examples.</p><AspectCalculator/></div>;
}
export default function PracticeTools({moduleNumber}:{moduleNumber:number}){
 const title=({2:'Interactive zodiac explorer',3:'Build your Big Three',4:'Planet, sign and house explorer',5:'House explorer',6:'Aspect angle calculator',7:'Transit observation workspace',8:'Placement synthesis explorer'} as Record<number,string>)[moduleNumber];
 if(!title)return null;
 return <div className="mt-5 p-4 rounded-2xl border border-gold/20 bg-cosmic-950/70 space-y-3"><h4 className="text-lg text-gold">{title}</h4>{moduleNumber===2?<ZodiacWheel/>:moduleNumber===3?<BigThree/>:moduleNumber===5?<PlanetHouse houseOnly/>:moduleNumber===6?<AspectCalculator/>:moduleNumber===7?<TransitLog/>:<PlanetHouse/>}</div>;
}
