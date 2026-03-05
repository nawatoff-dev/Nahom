import { ChecklistSection } from './types';

export const INITIAL_CHECKLIST: ChecklistSection[] = [
  {
    id: 'core-checklist',
    title: 'Core Rules',
    type: 'Core',
    items: [
      { id: 'core-1', label: 'A+ Setup Verification', checked: false },
      { id: 'core-2', label: 'Psychology Check', checked: false },
    ]
  },
  {
    id: 'a-plus',
    title: 'A+ Setup',
    risk: '2%',
    type: 'A+',
    items: [
      { id: 'key-level', label: 'Key level', checked: false },
      { id: 'key-window', label: 'Key window', checked: false },
      { id: 'clear-structure', label: 'Clear structure', checked: false },
      { id: 'htf-alignment', label: 'Higher timeframe alignment', checked: false },
      { id: 'bos', label: 'Break of structure', checked: false },
      { id: 'poi-inducement', label: 'Clear point of interest or order block inducement in general liquidity', checked: false },
      { id: 'wait-poi', label: 'Wait for POI before entry', checked: false },
      { id: 'second-poi', label: 'Second POI confirmation for entry', checked: false },
    ]
  }
];
