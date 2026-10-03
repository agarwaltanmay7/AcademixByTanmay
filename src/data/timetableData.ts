/**
 * =======================================================================
 * ACADEMIX — OFFICIAL WEEKLY LECTURE TIMETABLE
 * =======================================================================
 * SVKM's NMIMS - School of Business Management, Hyderabad Campus
 * MBA (First Year), Trimester II, AY 2026-27
 * Week: 5 - 11 October 2026
 * =======================================================================
 */

import { ClassSession } from '../types';

export const TIMETABLE_VERSION = 'week-05-11-oct-2026';

export const WEEKLY_TIMETABLE: ClassSession[] = [
  // ===================================================================
  // DIVISION A (Week: 5 - 11 October 2026) — Total Academic Classes: 12
  // ===================================================================
  // Monday 05 Oct 2026
  {
    id: 'cls-a-mon-1',
    division: 'A',
    day: 'Monday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MA',
    fullSubjectName: 'Managerial Accounting (MA)',
    subjectCode: 'MA',
    faculty: 'Dr Shadman Zafar',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-a-mon-2',
    division: 'A',
    day: 'Monday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Pradeep',
    classroom: 'L03, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-a-mon-3',
    division: 'A',
    day: 'Monday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Sasmita Misra',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-a-mon-4',
    division: 'A',
    day: 'Monday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Showkat Ahmad',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Tuesday 06 Oct 2026
  {
    id: 'cls-a-tue-1',
    division: 'A',
    day: 'Tuesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MM-II',
    fullSubjectName: 'Marketing Management II (MM-II)',
    subjectCode: 'MM-II',
    faculty: 'Dr Srividya Raghavan',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-a-tue-2',
    division: 'A',
    day: 'Tuesday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Pradeep',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Wednesday 07 Oct 2026
  {
    id: 'cls-a-wed-1',
    division: 'A',
    day: 'Wednesday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Sasmita Misra',
    classroom: 'L02, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-a-wed-2',
    division: 'A',
    day: 'Wednesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-a-wed-3',
    division: 'A',
    day: 'Wednesday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Showkat Ahmad',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Thursday 08 Oct 2026
  {
    id: 'cls-a-thu-1',
    division: 'A',
    day: 'Thursday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-a-thu-2',
    division: 'A',
    day: 'Thursday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Friday 09 Oct 2026
  {
    id: 'cls-a-fri-1',
    division: 'A',
    day: 'Friday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-a-fri-2',
    division: 'A',
    day: 'Friday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Saturday 10 Oct 2026
  {
    id: 'cls-a-sat-1',
    division: 'A',
    day: 'Saturday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'STD',
    fullSubjectName: 'Strategic Management & Design (STD)',
    subjectCode: 'STD',
    faculty: 'Prof Neelima',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-a-sat-2',
    division: 'A',
    day: 'Saturday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'ICLA',
    fullSubjectName: 'Indian Culture & Leadership Approach (ICLA)',
    subjectCode: 'ICLA',
    faculty: 'Prof Krishna',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-a-sat-3',
    division: 'A',
    day: 'Saturday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'MM-II',
    fullSubjectName: 'Marketing Management II (MM-II)',
    subjectCode: 'MM-II',
    faculty: 'Dr Srividya Raghavan',
    classroom: 'L01, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },

  // Sunday 11 Oct 2026
  {
    id: 'cls-a-sun-1',
    division: 'A',
    day: 'Sunday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'VRC',
    fullSubjectName: 'Verbal Reasoning & Communication (VRC)',
    subjectCode: 'VRC',
    faculty: 'Prof Narsimhulu',
    classroom: 'L01, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // ===================================================================
  // DIVISION B (Week: 5 - 11 October 2026) — Total Academic Classes: 13
  // ===================================================================
  // Monday 05 Oct 2026
  {
    id: 'cls-b-mon-1',
    division: 'B',
    day: 'Monday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Sasmita Misra',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-b-mon-2',
    division: 'B',
    day: 'Monday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MA',
    fullSubjectName: 'Managerial Accounting (MA)',
    subjectCode: 'MA',
    faculty: 'Dr Shadman Zafar',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-b-mon-3',
    division: 'B',
    day: 'Monday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Showkat Ahmad',
    classroom: 'L02, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-b-mon-4',
    division: 'B',
    day: 'Monday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'MM-II',
    fullSubjectName: 'Marketing Management II (MM-II)',
    subjectCode: 'MM-II',
    faculty: 'Dr Suman N',
    classroom: 'L02, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },

  // Tuesday 06 Oct 2026
  {
    id: 'cls-b-tue-1',
    division: 'B',
    day: 'Tuesday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Pradeep',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-b-tue-2',
    division: 'B',
    day: 'Tuesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MM-II',
    fullSubjectName: 'Marketing Management II (MM-II)',
    subjectCode: 'MM-II',
    faculty: 'Dr Suman N',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-b-tue-3',
    division: 'B',
    day: 'Tuesday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Showkat Ahmad',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-b-tue-4',
    division: 'B',
    day: 'Tuesday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Sasmita Misra',
    classroom: 'L02, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },

  // Wednesday 07 Oct 2026
  {
    id: 'cls-b-wed-1',
    division: 'B',
    day: 'Wednesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-b-wed-2',
    division: 'B',
    day: 'Wednesday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'MA',
    fullSubjectName: 'Managerial Accounting (MA)',
    subjectCode: 'MA',
    faculty: 'Dr Shadman Zafar',
    classroom: 'L02, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-b-wed-3',
    division: 'B',
    day: 'Wednesday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Pradeep',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Thursday 08 Oct 2026
  {
    id: 'cls-b-thu-1',
    division: 'B',
    day: 'Thursday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-b-thu-2',
    division: 'B',
    day: 'Thursday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Friday 09 Oct 2026
  {
    id: 'cls-b-fri-1',
    division: 'B',
    day: 'Friday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-b-fri-2',
    division: 'B',
    day: 'Friday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Saturday 10 Oct 2026
  {
    id: 'cls-b-sat-1',
    division: 'B',
    day: 'Saturday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'ICLA',
    fullSubjectName: 'Indian Culture & Leadership Approach (ICLA)',
    subjectCode: 'ICLA',
    faculty: 'Prof Krishna',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-b-sat-2',
    division: 'B',
    day: 'Saturday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'STD',
    fullSubjectName: 'Strategic Management & Design (STD)',
    subjectCode: 'STD',
    faculty: 'Prof Neelima',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Sunday 11 Oct 2026
  {
    id: 'cls-b-sun-1',
    division: 'B',
    day: 'Sunday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'VRC',
    fullSubjectName: 'Verbal Reasoning & Communication (VRC)',
    subjectCode: 'VRC',
    faculty: 'Prof Narsimhulu',
    classroom: 'L02, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // ===================================================================
  // DIVISION C (Week: 5 - 11 October 2026) — Total Academic Classes: 12
  // ===================================================================
  // Monday 05 Oct 2026
  {
    id: 'cls-c-mon-1',
    division: 'C',
    day: 'Monday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Pradeep',
    classroom: 'L03, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-c-mon-2',
    division: 'C',
    day: 'Monday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'ICLA',
    fullSubjectName: 'Indian Culture & Leadership Approach (ICLA)',
    subjectCode: 'ICLA',
    faculty: 'Dr Dileep Kumar',
    classroom: 'L03, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-c-mon-3',
    division: 'C',
    day: 'Monday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Umakanta Nayak',
    classroom: 'L03, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Tuesday 06 Oct 2026
  {
    id: 'cls-c-tue-1',
    division: 'C',
    day: 'Tuesday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MA',
    fullSubjectName: 'Managerial Accounting (MA)',
    subjectCode: 'MA',
    faculty: 'Dr Shadman Zafar',
    classroom: 'L03, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-c-tue-2',
    division: 'C',
    day: 'Tuesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Showkat Ahmad',
    classroom: 'L03, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-c-tue-3',
    division: 'C',
    day: 'Tuesday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Pradeep',
    classroom: 'L03, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Wednesday 07 Oct 2026
  {
    id: 'cls-c-wed-1',
    division: 'C',
    day: 'Wednesday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Umakanta Nayak',
    classroom: 'L03, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-c-wed-2',
    division: 'C',
    day: 'Wednesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-c-wed-3',
    division: 'C',
    day: 'Wednesday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Showkat Ahmad',
    classroom: 'L03, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Thursday 08 Oct 2026
  {
    id: 'cls-c-thu-1',
    division: 'C',
    day: 'Thursday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-c-thu-2',
    division: 'C',
    day: 'Thursday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Friday 09 Oct 2026
  {
    id: 'cls-c-fri-1',
    division: 'C',
    day: 'Friday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-c-fri-2',
    division: 'C',
    day: 'Friday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Saturday 10 Oct 2026
  {
    id: 'cls-c-sat-1',
    division: 'C',
    day: 'Saturday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MM-I',
    fullSubjectName: 'Marketing Management I (MM-I)',
    subjectCode: 'MM-I',
    faculty: 'Prof Tanmay',
    classroom: 'L03, 3rd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-c-sat-2',
    division: 'C',
    day: 'Saturday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'STD',
    fullSubjectName: 'Strategic Management & Design (STD)',
    subjectCode: 'STD',
    faculty: 'Prof Neelima',
    classroom: 'L03, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-c-sat-3',
    division: 'C',
    day: 'Saturday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'MM-I',
    fullSubjectName: 'Marketing Management I (MM-I)',
    subjectCode: 'MM-I',
    faculty: 'Prof Tanmay',
    classroom: 'L03, 3rd floor',
    sessionType: 'Core Lecture'
  },

  // Sunday 11 Oct 2026
  {
    id: 'cls-c-sun-1',
    division: 'C',
    day: 'Sunday',
    startTime: '18:00',
    endTime: '19:30',
    subject: 'VRC',
    fullSubjectName: 'Verbal Reasoning & Communication (VRC)',
    subjectCode: 'VRC',
    faculty: 'Prof Narsimhulu',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // ===================================================================
  // DIVISION D (Week: 5 - 11 October 2026) — Total Academic Classes: 12
  // ===================================================================
  // Monday 05 Oct 2026
  {
    id: 'cls-d-mon-1',
    division: 'D',
    day: 'Monday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Kamran',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-d-mon-2',
    division: 'D',
    day: 'Monday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'ICLA',
    fullSubjectName: 'Indian Culture & Leadership Approach (ICLA)',
    subjectCode: 'ICLA',
    faculty: 'Dr Dileep Kumar',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-d-mon-3',
    division: 'D',
    day: 'Monday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Umakanta Nayak',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Tuesday 06 Oct 2026
  {
    id: 'cls-d-tue-1',
    division: 'D',
    day: 'Tuesday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Kamran',
    classroom: 'L04, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-d-tue-2',
    division: 'D',
    day: 'Tuesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MA',
    fullSubjectName: 'Managerial Accounting (MA)',
    subjectCode: 'MA',
    faculty: 'Dr Shadman Zafar',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-d-tue-3',
    division: 'D',
    day: 'Tuesday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Umakanta Nayak',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-d-tue-4',
    division: 'D',
    day: 'Tuesday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Showkat Ahmad',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Wednesday 07 Oct 2026
  {
    id: 'cls-d-wed-1',
    division: 'D',
    day: 'Wednesday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Showkat Ahmad',
    classroom: 'L02, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-d-wed-2',
    division: 'D',
    day: 'Wednesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Thursday 08 Oct 2026
  {
    id: 'cls-d-thu-1',
    division: 'D',
    day: 'Thursday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-d-thu-2',
    division: 'D',
    day: 'Thursday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Friday 09 Oct 2026
  {
    id: 'cls-d-fri-1',
    division: 'D',
    day: 'Friday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-d-fri-2',
    division: 'D',
    day: 'Friday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Saturday 10 Oct 2026
  {
    id: 'cls-d-sat-1',
    division: 'D',
    day: 'Saturday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MM-I',
    fullSubjectName: 'Marketing Management I (MM-I)',
    subjectCode: 'MM-I',
    faculty: 'Prof Tanmay',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-d-sat-2',
    division: 'D',
    day: 'Saturday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'STD',
    fullSubjectName: 'Strategic Management & Design (STD)',
    subjectCode: 'STD',
    faculty: 'Prof Neelima',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-d-sat-3',
    division: 'D',
    day: 'Saturday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'MM-I',
    fullSubjectName: 'Marketing Management I (MM-I)',
    subjectCode: 'MM-I',
    faculty: 'Prof Tanmay',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Sunday 11 Oct 2026
  {
    id: 'cls-d-sun-1',
    division: 'D',
    day: 'Sunday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'VRC',
    fullSubjectName: 'Verbal Reasoning & Communication (VRC)',
    subjectCode: 'VRC',
    faculty: 'Prof Narsimhulu',
    classroom: 'L04, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // ===================================================================
  // DIVISION E (Week: 5 - 11 October 2026) — Total Academic Classes: 11
  // ===================================================================
  // Monday 05 Oct 2026
  {
    id: 'cls-e-mon-1',
    division: 'E',
    day: 'Monday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MOBD',
    fullSubjectName: 'Managing Organizational Behaviour & Dynamics (MOBD)',
    subjectCode: 'MOBD',
    faculty: 'Dr Kamran',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-e-mon-2',
    division: 'E',
    day: 'Monday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Narender Vunyale',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-e-mon-3',
    division: 'E',
    day: 'Monday',
    startTime: '15:30',
    endTime: '17:00',
    subject: 'STD',
    fullSubjectName: 'Strategic Management & Design (STD)',
    subjectCode: 'STD',
    faculty: 'Prof Kamran',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Tuesday 06 Oct 2026
  {
    id: 'cls-e-tue-1',
    division: 'E',
    day: 'Tuesday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Umakanta Nayak',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-e-tue-2',
    division: 'E',
    day: 'Tuesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'ICLA',
    fullSubjectName: 'Indian Culture & Leadership Approach (ICLA)',
    subjectCode: 'ICLA',
    faculty: 'Dr Dileep Kumar',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-e-tue-3',
    division: 'E',
    day: 'Tuesday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'MADM',
    fullSubjectName: 'Management Accounting for Decision Making (MADM)',
    subjectCode: 'MADM',
    faculty: 'Dr Narender Vunyale',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Wednesday 07 Oct 2026
  {
    id: 'cls-e-wed-1',
    division: 'E',
    day: 'Wednesday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MA',
    fullSubjectName: 'Managerial Accounting (MA)',
    subjectCode: 'MA',
    faculty: 'Dr Shadman Zafar',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  },
  {
    id: 'cls-e-wed-2',
    division: 'E',
    day: 'Wednesday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-e-wed-3',
    division: 'E',
    day: 'Wednesday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'OB-II',
    fullSubjectName: 'Organizational Behaviour II (OB-II)',
    subjectCode: 'OB-II',
    faculty: 'Dr Umakanta Nayak',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  },

  // Thursday 08 Oct 2026
  {
    id: 'cls-e-thu-1',
    division: 'E',
    day: 'Thursday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-e-thu-2',
    division: 'E',
    day: 'Thursday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Friday 09 Oct 2026
  {
    id: 'cls-e-fri-1',
    division: 'E',
    day: 'Friday',
    startTime: '09:30',
    endTime: '12:45',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Morning Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },
  {
    id: 'cls-e-fri-2',
    division: 'E',
    day: 'Friday',
    startTime: '13:45',
    endTime: '17:00',
    subject: 'Placement Activity',
    fullSubjectName: 'Placement Activity (Afternoon Session)',
    subjectCode: 'PLACE',
    faculty: 'Placement Committee',
    classroom: 'Placement Cell / Campus',
    sessionType: 'Placement Activity',
    isPlacementActivity: true
  },

  // Saturday 10 Oct 2026: No classes for Division E
  // (Left empty so UI cleanly displays "No lectures scheduled")

  // Sunday 11 Oct 2026
  {
    id: 'cls-e-sun-1',
    division: 'E',
    day: 'Sunday',
    startTime: '09:30',
    endTime: '11:00',
    subject: 'MM-II',
    fullSubjectName: 'Marketing Management II (MM-II)',
    subjectCode: 'MM-II',
    faculty: 'Prof Charan',
    classroom: 'L05, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-e-sun-2',
    division: 'E',
    day: 'Sunday',
    startTime: '11:15',
    endTime: '12:45',
    subject: 'MM-II',
    fullSubjectName: 'Marketing Management II (MM-II)',
    subjectCode: 'MM-II',
    faculty: 'Prof Charan',
    classroom: 'L05, 2nd floor',
    sessionType: 'Rescheduled Class',
    isRescheduled: true
  },
  {
    id: 'cls-e-sun-3',
    division: 'E',
    day: 'Sunday',
    startTime: '13:45',
    endTime: '15:15',
    subject: 'VRC',
    fullSubjectName: 'Verbal Reasoning & Communication (VRC)',
    subjectCode: 'VRC',
    faculty: 'Prof Narsimhulu',
    classroom: 'L05, 2nd floor',
    sessionType: 'Core Lecture'
  }
];
