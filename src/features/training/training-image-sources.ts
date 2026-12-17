import type { TrainingProgramImage } from './training-program-image';

export const trainingImageSources: Record<TrainingProgramImage['key'], number> = {
  handling: require('../../../assets/images/puppy-training.jpg'),
  environment: require('../../../assets/images/training-hero-shiba-park.jpg'),
  alone: require('../../../assets/images/dog-resting.jpg'),
  generic: require('../../../assets/images/training-recommendation-puppy-black-tan-park.jpg'),
};
