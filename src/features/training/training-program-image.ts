import type { KnowledgeImageFocus } from '../knowledge/knowledge-image-layout';

type TrainingImageKey = 'handling' | 'environment' | 'alone' | 'generic';
export type TrainingProgramImage = { key: TrainingImageKey; focus: KnowledgeImageFocus };

const images: Record<TrainingImageKey, TrainingProgramImage> = {
  handling: { key: 'handling', focus: { x: 0.65, y: 0.48, zoom: 1, aspectRatio: 3 / 2 } },
  environment: { key: 'environment', focus: { x: 0.51, y: 0.46, zoom: 1, aspectRatio: 2 / 3 } },
  alone: { key: 'alone', focus: { x: 0.65, y: 0.53, zoom: 1, aspectRatio: 3 / 2 } },
  generic: { key: 'generic', focus: { x: 0.5, y: 0.35, zoom: 1, aspectRatio: 4 / 3 } },
};

const programImages: readonly { identity: string; versionId: string; key: TrainingImageKey }[] = [
  { identity: '61000000-0000-4000-8000-000000000009:1', versionId: '62000000-0000-4000-8000-000000000009', key: 'handling' },
  { identity: '61000000-0000-4000-8000-000000000010:1', versionId: '62000000-0000-4000-8000-000000000010', key: 'environment' },
  { identity: '61000000-0000-4000-8000-000000000011:1', versionId: '62000000-0000-4000-8000-000000000011', key: 'alone' },
  { identity: '15711f2f-19e5-51f2-909a-69b300b4ad0f:1', versionId: 'e3176338-849e-54ee-bd9c-ed0a8aa75f64', key: 'generic' },
];

export function trainingProgramImage(program: { content_id: string; version: number }): TrainingProgramImage {
  const identity = `${program.content_id}:${program.version}`;
  return images[programImages.find((entry) => entry.identity === identity)?.key ?? 'generic'];
}

export function trainingImageForVersion(versionId?: string): TrainingProgramImage {
  return images[programImages.find((entry) => entry.versionId === versionId)?.key ?? 'generic'];
}
