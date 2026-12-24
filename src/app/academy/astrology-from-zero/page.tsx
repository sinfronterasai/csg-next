import type { Metadata } from 'next';
import CourseView from './CourseView';
export const metadata: Metadata = {
  title:'Astrology from Zero | Cosmic Spirit Guide',
  description:'Learn Western tropical astrology in 8 modules and 40 interactive lessons, from your first birth chart to a responsible symbolic reading.',
  robots: { index: false, follow: true }
};
export default function CoursePage() { return <CourseView />; }
