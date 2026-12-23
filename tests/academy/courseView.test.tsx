import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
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
    expect(screen.getByText('Module 1 preview · 1 of 4 lessons complete')).toBeTruthy();
  });
});
