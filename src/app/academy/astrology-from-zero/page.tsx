import type { Metadata } from 'next';
import CourseView from './CourseView';
export const metadata: Metadata = {
  title:'Astrology from Zero | Cosmic Spirit Guide',
  description:'Learn Western tropical astrology step by step, beginning with your first birth chart.',
  robots: { index: false, follow: true }
};
export default function CoursePage() { return <CourseView />; }
