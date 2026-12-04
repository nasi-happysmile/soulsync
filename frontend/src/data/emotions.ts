import { EmotionBubbleDef, MoodQuadrant } from '../types/soulsync';

export interface QuadrantMeta {
  id: MoodQuadrant;
  title: string;
  subtitle: string;
  colorName: string;
  sphereClass: string;
  chipClass: string;
  textClass: string;
  description: string;
}

export const MOOD_QUADRANTS: QuadrantMeta[] = [
  {
    id: 'red',
    title: 'High Energy',
    subtitle: 'Unpleasant',
    colorName: 'Rose',
    sphereClass: 'quad-coral',
    chipClass: 'neo-coral',
    textClass: 'text-on-error-container',
    description: 'Anxious, overwhelmed, frustrated, or restless',
  },
  {
    id: 'yellow',
    title: 'High Energy',
    subtitle: 'Pleasant',
    colorName: 'Yellow',
    sphereClass: 'quad-golden',
    chipClass: 'neo-golden',
    textClass: 'text-on-tertiary-container',
    description: 'Excited, grateful, curious, or energized',
  },
  {
    id: 'blue',
    title: 'Low Energy',
    subtitle: 'Unpleasant',
    colorName: 'Blue',
    sphereClass: 'quad-sky',
    chipClass: 'neo-sky',
    textClass: 'text-sky',
    description: 'Drained, exhausted, lonely, or disconnected',
  },
  {
    id: 'green',
    title: 'Low Energy',
    subtitle: 'Pleasant',
    colorName: 'Green',
    sphereClass: 'quad-mint',
    chipClass: 'neo-mint',
    textClass: 'text-mint',
    description: 'Calm, peaceful, content, or at ease',
  },
];

export const EMOTION_BUBBLES: EmotionBubbleDef[] = [
  // Yellow — High Energy Pleasant (Top Right)
  { id: 'excited', label: 'Excited', quadrant: 'yellow', category: 'Positive', x: 515, y: 26, size: 94 },
  { id: 'energized', label: 'Energized', quadrant: 'yellow', category: 'Positive', x: 632, y: 22, size: 100 },
  { id: 'curious', label: 'Curious', quadrant: 'yellow', category: 'Positive', x: 758, y: 30, size: 94 },
  { id: 'grateful', label: 'Grateful', quadrant: 'yellow', category: 'Positive', x: 856, y: 42, size: 88 },
  { id: 'hopeful', label: 'Hopeful', quadrant: 'yellow', category: 'Positive', x: 552, y: 136, size: 90 },
  { id: 'focused', label: 'Focused', quadrant: 'yellow', category: 'Positive', x: 668, y: 136, size: 92 },
  { id: 'cheerful', label: 'Cheerful', quadrant: 'yellow', category: 'Positive', x: 786, y: 140, size: 90 },

  // Green — Low Energy Pleasant (Bottom Right)
  { id: 'calm', label: 'Calm', quadrant: 'green', category: 'Positive', x: 508, y: 278, size: 104 },
  { id: 'peaceful', label: 'Peaceful', quadrant: 'green', category: 'Positive', x: 634, y: 276, size: 96 },
  { id: 'content', label: 'Content', quadrant: 'green', category: 'Positive', x: 754, y: 282, size: 94 },
  { id: 'relaxed', label: 'Relaxed', quadrant: 'green', category: 'Positive', x: 852, y: 294, size: 86 },
  { id: 'at-ease', label: 'At Ease', quadrant: 'green', category: 'Positive', x: 554, y: 396, size: 96 },
  { id: 'appreciated', label: 'Appreciated', quadrant: 'green', category: 'Positive', x: 676, y: 392, size: 104 },
  { id: 'thoughtful', label: 'Thoughtful', quadrant: 'green', category: 'Mixed', x: 800, y: 396, size: 96 },

  // Rose / Red — High Energy Unpleasant (Top Left)
  { id: 'anxious', label: 'Anxious', quadrant: 'red', category: 'Stress-Related', x: 34, y: 28, size: 92 },
  { id: 'pressured', label: 'Pressured', quadrant: 'red', category: 'Stress-Related', x: 146, y: 26, size: 94 },
  { id: 'overwhelmed', label: 'Overwhelmed', quadrant: 'red', category: 'Stress-Related', x: 262, y: 22, size: 108 },
  { id: 'restless', label: 'Restless', quadrant: 'red', category: 'Stress-Related', x: 386, y: 34, size: 88 },
  { id: 'frustrated', label: 'Frustrated', quadrant: 'red', category: 'Difficult', x: 86, y: 140, size: 98 },
  { id: 'irritated', label: 'Irritated', quadrant: 'red', category: 'Difficult', x: 212, y: 142, size: 90 },
  { id: 'uncertain', label: 'Uncertain', quadrant: 'red', category: 'Mixed', x: 330, y: 138, size: 92 },

  // Blue — Low Energy Unpleasant (Bottom Left)
  { id: 'drained', label: 'Drained', quadrant: 'blue', category: 'Low-Energy', x: 38, y: 284, size: 90 },
  { id: 'exhausted', label: 'Exhausted', quadrant: 'blue', category: 'Low-Energy', x: 148, y: 280, size: 96 },
  { id: 'unmotivated', label: 'Unmotivated', quadrant: 'blue', category: 'Low-Energy', x: 266, y: 276, size: 104 },
  { id: 'numb', label: 'Numb', quadrant: 'blue', category: 'Low-Energy', x: 390, y: 288, size: 82 },
  { id: 'lonely', label: 'Lonely', quadrant: 'blue', category: 'Difficult', x: 84, y: 396, size: 88 },
  { id: 'disappointed', label: 'Disappointed', quadrant: 'blue', category: 'Difficult', x: 194, y: 392, size: 104 },
  { id: 'bittersweet', label: 'Bittersweet', quadrant: 'blue', category: 'Mixed', x: 320, y: 396, size: 96 },
];

export const EMOTIONAL_TRIGGERS: string[] = [
  'Walk Outside',
  'Work / Academic Pressure',
  'Sleep Quality',
  'Friends & Relationships',
  'Family Situations',
  'Financial Concerns',
  'Personal Expectations',
  'Physical Health',
  'Social Media Exposure',
  'Unexpected Events',
  'Music & Hobbies',
  'No Specific Reason',
  'Prefer Not to Say',
];

export const REFLECTION_PROMPTS: string[] = [
  'What made you smile today?',
  'What was the most challenging part of your day?',
  'Did you do something today that made you proud?',
  'What is one thing you would like to improve tomorrow?',
  'What are you grateful for today?',
];

export const WELLNESS_GOAL_OPTIONS: string[] = [
  'Better Sleep',
  'Emotional Clarity',
  'Daily Hydration',
  'Screen Balance',
  'Consistent Movement',
  'Mindful Breaks',
];

export function getEmotionQuadrant(label: string): MoodQuadrant {
  const found = EMOTION_BUBBLES.find(
    (b) => b.label.toLowerCase() === label.toLowerCase()
  );
  return found?.quadrant ?? 'green';
}
