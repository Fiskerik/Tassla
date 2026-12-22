import type { TrainingProgramImage } from './training-program-image';

export const trainingImageSources: Record<TrainingProgramImage['key'], number> = {
  handling: require('../../../assets/images/puppy-training.jpg'),
  environment: require('../../../assets/images/training-hero-shiba-park.jpg'),
  alone: require('../../../assets/images/dog-resting.jpg'),
  name: require('../../../assets/images/training-next-step-puppy-corgi-home.jpg'),
  lead: require('../../../assets/images/library-walk.jpg'),
  rest: require('../../../assets/images/puppy-resting-carousel.jpg'),
  social: require('../../../assets/images/knowledge-card-puppy-cocker-coast.jpg'),
  touch: require('../../../assets/images/library-home-training.jpg'),
  nose: require('../../../assets/images/knowledge-featured-puppy-lagotto-forest.jpg'),
  carry: require('../../../assets/images/dog-welcome.jpg'),
  brush: require('../../../assets/images/knowledge-card-puppy-sheltie-window.jpg'),
  trail: require('../../../assets/images/library-walk.jpg'),
  generic: require('../../../assets/images/training-recommendation-puppy-black-tan-park.jpg'),
};
