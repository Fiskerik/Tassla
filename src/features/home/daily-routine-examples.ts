import type { DailyRoutineRepeatValues } from './daily-activity-data';
import type { DailyRoutineChecklistIcon } from './daily-routine-checklist-icons';

export type DailyRoutineExample = {
  id: 'morning' | 'walk' | 'evening';
  label: string;
  checklist: readonly { label: string; icon: DailyRoutineChecklistIcon }[];
  repeat: DailyRoutineRepeatValues;
};

const noRepeat: DailyRoutineRepeatValues = {
  repeat_unit: null,
  repeat_interval: null,
  repeat_weekdays: null,
};

export const DAILY_ROUTINE_EXAMPLES: readonly DailyRoutineExample[] = [
  {
    id: 'morning',
    label: 'Morgonrutin',
    checklist: [
      { label: 'Gå ut och rasta', icon: 'walk-outline' },
      { label: 'Servera frukost', icon: 'restaurant-outline' },
      { label: 'Fyll på vatten', icon: 'water-outline' },
    ],
    repeat: noRepeat,
  },
  {
    id: 'walk',
    label: 'Promenadrutin',
    checklist: [
      { label: 'Ta fram koppel', icon: 'walk-outline' },
      { label: 'Ta med vatten', icon: 'water-outline' },
      { label: 'Ta en lugn paus', icon: 'bed-outline' },
    ],
    repeat: noRepeat,
  },
  {
    id: 'evening',
    label: 'Kvällsrutin',
    checklist: [
      { label: 'Gå ut på kvällsrunda', icon: 'walk-outline' },
      { label: 'Fyll på vatten', icon: 'water-outline' },
      { label: 'Gör i ordning sovplatsen', icon: 'bed-outline' },
    ],
    repeat: noRepeat,
  },
];
