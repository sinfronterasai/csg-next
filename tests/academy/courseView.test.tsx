import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import CourseView, { parseProgress } from '../../src/app/academy/astrology-from-zero/CourseView';
import { LESSONS } from '../../src/lib/academy/Module01';
describe('course browser interactions',()=>{
  beforeEach(()=>{localStorage.clear();Object.defineProperty(window,'scrollTo',{value:jest.fn(),writable:true});});
  test('invalid progress is reset and unknown lesson ids are removed',()=>{
    expect(parseProgress('invalid').completed).toEqual([]);
    expect(parseProgress(JSON.stringify({completed:['fake',LESSONS[0].id],active:99}))).toEqual({completed:[LESSONS[0].id],notes:{},active:0});
  });
  test('quiz feedback, completion gate, resume and navigation',()=>{
    const {unmount}=render(<CourseView/>);
    const complete=screen.getByRole('button',{name:'Mark lesson complete'}) as HTMLButtonElement;
    expect(complete.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Your reflection'),{target:{value:'My own decisions remain mine.'}});
    LESSONS[0].questions.forEach(q=>fireEvent.click(screen.getByLabelText(q.options[q.answer])));
    expect(complete.disabled).toBe(false);
    fireEvent.click(complete);
    expect(screen.getByRole('button',{name:'Lesson completed ✓'})).toBeTruthy();
    fireEvent.click(screen.getByRole('button',{name:'Next lesson'}));
    expect(screen.getByRole('heading',{name:LESSONS[1].title})).toBeTruthy();
    unmount();
    render(<CourseView/>);
    expect(screen.getByRole('heading',{name:LESSONS[1].title})).toBeTruthy();
    expect(screen.getByText('1 of 40 lessons complete')).toBeTruthy();
  });
});

describe('full course learner interactions',()=>{
  beforeEach(()=>{localStorage.clear();Object.defineProperty(window,'scrollTo',{value:jest.fn(),writable:true});});
  test('module 2 classification activity gates lesson completion',async()=>{
    const {LESSONS:ALL}=await import('../../src/lib/academy/Course');
    const l=ALL.find(x=>x.id==='zodiac-elements-modalities-polarities')!;
    localStorage.setItem('csg-astrology-from-zero-v1',JSON.stringify({completed:[],notes:{},active:ALL.indexOf(l)}));
    render(<CourseView/>);
    expect(screen.getByRole('heading',{name:l.title})).toBeTruthy();
    fireEvent.click(screen.getByRole('button',{name:'Scorpio'}));
    expect(screen.getByText(/Fixed water · receptive/)).toBeTruthy();
    const complete=screen.getByRole('button',{name:'Mark lesson complete'}) as HTMLButtonElement;
    fireEvent.change(screen.getByLabelText('Your reflection'),{target:{value:'I recorded the element and modality.'}});
    l.questions.forEach(q=>fireEvent.click(screen.getByLabelText(q.options[q.answer])));
    expect(complete.disabled).toBe(true);
    l.activity!.tasks.forEach((q,i)=>fireEvent.click(within(screen.getByRole('group',{name:(i+1)+'. '+q.prompt})).getByLabelText(q.options[q.answer])));
    expect(complete.disabled).toBe(false);
    fireEvent.click(complete);
    expect(screen.getByText('1 of 40 lessons complete')).toBeTruthy();
  });
  test('transit companion is linked to the transit lesson',async()=>{
    const {LESSONS:ALL}=await import('../../src/lib/academy/Course');
    const l=ALL.find(x=>x.id==='understanding-planetary-transits')!;
    localStorage.setItem('csg-astrology-from-zero-v1',JSON.stringify({completed:[],notes:{},active:ALL.indexOf(l)}));
    render(<CourseView/>);
    const video=screen.getByLabelText('Planetary transits full lesson companion') as HTMLVideoElement;
    expect(video.getAttribute('src')).toBe('/academy/astrology-from-zero/transits-lesson-companion.mp4');
    expect(screen.getByRole('link',{name:'Explore CSG transits ↗'}).getAttribute('href')).toBe('/transits');
  });
  test('completion certificate is shown only for all completed lessons',async()=>{
    const {LESSONS:ALL}=await import('../../src/lib/academy/Course');
    localStorage.setItem('csg-astrology-from-zero-v1',JSON.stringify({completed:ALL.map(l=>l.id),notes:{},active:39}));
    render(<CourseView/>);
    expect(screen.getByRole('button',{name:'Download certificate of completion'})).toBeTruthy();
  });
});
