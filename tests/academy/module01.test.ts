import { LESSONS, COURSE_MODULES, canComplete, scoreQuiz } from '../../src/lib/academy/Module01';

describe('Astrology from Zero Module 1',()=>{
  test('course outline and lesson structure',()=>{
    expect(COURSE_MODULES).toHaveLength(8);
    expect(COURSE_MODULES.reduce((sum,m)=>sum+m[1],0)).toBe(40);
    expect(LESSONS).toHaveLength(4);
    expect(new Set(LESSONS.map(l=>l.id)).size).toBe(4);
    for(const l of LESSONS){
      expect(l.intro.length).toBeGreaterThanOrEqual(4);
      expect(l.sections.length).toBeGreaterThanOrEqual(4);
      expect(l.visual.length).toBeGreaterThanOrEqual(3);
      expect(l.chartPrompt).toBeTruthy();
      expect(l.practice).toBeTruthy();
      expect(l.takeaway).toBeTruthy();
      expect(l.questions.length).toBeGreaterThanOrEqual(3);
      expect(l.questions.length).toBeLessThanOrEqual(5);
      for(const q of l.questions){
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(q.explanation).toBeTruthy();
      }
    }
  });
  test.each(LESSONS)('$title requires correct answers and journal',(l)=>{
    const answers=Object.fromEntries(l.questions.map((q,i)=>[i,q.answer]));
    expect(scoreQuiz(l.questions,answers)).toBe(l.questions.length);
    expect(canComplete(l,answers,'Reflection',true)).toBe(true);
    expect(canComplete(l,answers,'  ',true)).toBe(false);
    expect(canComplete(l,{},'Reflection',true)).toBe(false);
  });
  test('personal chart exercise is mandatory in final lesson',()=>{
    const l=LESSONS[3];
    const answers=Object.fromEntries(l.questions.map((q,i)=>[i,q.answer]));
    expect(canComplete(l,answers,'Reflection',false)).toBe(false);
  });
});
