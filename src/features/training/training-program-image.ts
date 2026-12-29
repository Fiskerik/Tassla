import type { KnowledgeImageFocus } from '../knowledge/knowledge-image-layout';

type TrainingImageKey = 'handling' | 'environment' | 'alone' | 'generic' | 'name' | 'lead' | 'rest' | 'social' | 'touch' | 'nose' | 'carry' | 'brush' | 'trail';
export type TrainingProgramImage = { key: TrainingImageKey; focus: KnowledgeImageFocus };

const images: Record<TrainingImageKey, TrainingProgramImage> = {
  handling: { key: 'handling', focus: { x: 0.65, y: 0.48, zoom: 1, aspectRatio: 3 / 2 } },
  environment: { key: 'environment', focus: { x: 0.51, y: 0.46, zoom: 1, aspectRatio: 2 / 3 } },
  alone: { key: 'alone', focus: { x: 0.65, y: 0.53, zoom: 1, aspectRatio: 3 / 2 } },
  name: { key: 'name', focus: { x: 0.5, y: 0.32, zoom: 1, aspectRatio: 1 } },
  lead: { key: 'lead', focus: { x: 0.5, y: 0.45, zoom: 1, aspectRatio: 3 / 2 } },
  rest: { key: 'rest', focus: { x: 0.5, y: 0.45, zoom: 1, aspectRatio: 3 / 2 } },
  social: { key: 'social', focus: { x: 0.5, y: 0.28, zoom: 1, aspectRatio: 3 / 2 } },
  touch: { key: 'touch', focus: { x: 0.5, y: 0.45, zoom: 1, aspectRatio: 3 / 2 } },
  nose: { key: 'nose', focus: { x: 0.5, y: 0.45, zoom: 1, aspectRatio: 3 / 2 } },
  carry: { key: 'carry', focus: { x: 0.5, y: 0.45, zoom: 1, aspectRatio: 3 / 2 } },
  brush: { key: 'brush', focus: { x: 0.5, y: 0.285, zoom: 1, aspectRatio: 3 / 2 } },
  trail: { key: 'trail', focus: { x: 0.5, y: 0.45, zoom: 1, aspectRatio: 3 / 2 } },
  generic: { key: 'generic', focus: { x: 0.5, y: 0.35, zoom: 1, aspectRatio: 4 / 3 } },
};

const programImages: readonly { identity: string; versionId: string; key: TrainingImageKey }[] = [
  { identity: '61000000-0000-4000-8000-000000000009:1', versionId: '62000000-0000-4000-8000-000000000009', key: 'handling' },
  { identity: '61000000-0000-4000-8000-000000000010:1', versionId: '62000000-0000-4000-8000-000000000010', key: 'environment' },
  { identity: '61000000-0000-4000-8000-000000000011:1', versionId: '62000000-0000-4000-8000-000000000011', key: 'alone' },
  { identity: '71000000-0000-4000-8000-000000000001:1', versionId: '72000000-0000-4000-8000-000000000001', key: 'name' },
  { identity: '71000000-0000-4000-8000-000000000002:1', versionId: '72000000-0000-4000-8000-000000000002', key: 'lead' },
  { identity: '71000000-0000-4000-8000-000000000003:1', versionId: '72000000-0000-4000-8000-000000000003', key: 'rest' },
  { identity: '71000000-0000-4000-8000-000000000004:1', versionId: '72000000-0000-4000-8000-000000000004', key: 'social' },
  { identity: '71000000-0000-4000-8000-000000000005:1', versionId: '72000000-0000-4000-8000-000000000005', key: 'touch' },
  { identity: '71000000-0000-4000-8000-000000000006:1', versionId: '72000000-0000-4000-8000-000000000006', key: 'nose' },
  { identity: '71000000-0000-4000-8000-000000000007:1', versionId: '72000000-0000-4000-8000-000000000007', key: 'carry' },
  { identity: '71000000-0000-4000-8000-000000000008:1', versionId: '72000000-0000-4000-8000-000000000008', key: 'brush' },
  { identity: '71000000-0000-4000-8000-000000000009:1', versionId: '72000000-0000-4000-8000-000000000009', key: 'trail' },
  { identity: '15711f2f-19e5-51f2-909a-69b300b4ad0f:1', versionId: 'e3176338-849e-54ee-bd9c-ed0a8aa75f64', key: 'generic' },
];

export function trainingProgramImage(program: { content_id: string; version: number }): TrainingProgramImage {
  const identity = `${program.content_id}:${program.version}`;
  return images[programImages.find((entry) => entry.identity === identity)?.key ?? 'generic'];
}

export function trainingImageForVersion(versionId?: string): TrainingProgramImage {
  return images[programImages.find((entry) => entry.versionId === versionId)?.key ?? 'generic'];
}
