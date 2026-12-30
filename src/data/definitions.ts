import type { DetailType, WorldId, WorldMetadata } from '../contracts/game';

export interface VocabDefinitionEntry {
  definition: string;
  tiles: string[];
  detailType: DetailType;
  pendingConfirmation?: boolean;
}

export const WORLD_METADATA: Record<WorldId, WorldMetadata> = {
  garden: {
    id: 'garden',
    name: 'Garden',
    tagline: 'Sunny skies, gentle wings, and growing things',
    description: 'Discover birds, flowers, ducks, and trees around a peaceful garden pond.',
    thumbnail: '/assets/worlds/garden/garden-thumbnail.png',
    music: '/assets/audio/music/garden-theme.mp3',
    welcomeAudio: '/assets/audio/narration/opening/welcome-garden.ogg',
    ambientColor: '#CDEAF7',
    accentColor: '#85C56C',
    accentTextColor: '#254C1D',
    surfaceTint: '#EAF5E4',
    objectCount: 10,
  },
  playroom: {
    id: 'playroom',
    name: 'Playroom',
    tagline: 'Toys, blocks, stories, and cozy corners',
    description: 'Explore playful trains, teddy bears, books, and building blocks on the soft carpet.',
    thumbnail: '/assets/worlds/playroom/playroom-thumbnail.png',
    music: '/assets/audio/music/playroom-theme.mp3',
    welcomeAudio: '/assets/audio/narration/opening/welcome-playroom.ogg',
    ambientColor: '#F5E7CE',
    accentColor: '#69C2EF',
    accentTextColor: '#124663',
    surfaceTint: '#E0F4FC',
    objectCount: 14,
  },
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen',
    tagline: 'Warm treats, crisp fruit, and everyday helpers',
    description: 'Spot apples, bowls, pancakes, and the big fridge in a bright family kitchen.',
    thumbnail: '/assets/worlds/kitchen/kitchen-thumbnail.png',
    music: '/assets/audio/music/kitchen-theme.mp3',
    welcomeAudio: '/assets/audio/narration/opening/welcome-kitchen.ogg',
    ambientColor: '#FBEBD1',
    accentColor: '#FF8B83',
    accentTextColor: '#6B1F19',
    surfaceTint: '#FFE4E1',
    objectCount: 12,
  },
};

export const WORLD_ORDER: WorldId[] = ['garden', 'playroom', 'kitchen'];

/**
 * Short, child-friendly English definitions and UI tiles for all 34 unique vocabulary IDs.
 * Banana and Table are marked detailType: 'unknown' pending listening confirmation of their
 * recorded detail audio files (using neutral whole-word tiles and "Listen slowly" control).
 */
export const VOCAB_DEFINITIONS: Record<string, VocabDefinitionEntry> = {
  // Garden (10)
  bench: {
    definition: 'A long seat where people sit and rest in the garden.',
    tiles: ['B', 'E', 'N', 'C', 'H'],
    detailType: 'spelling',
  },
  bird: {
    definition: 'A small animal with feathers and wings that can sing and fly.',
    tiles: ['B', 'I', 'R', 'D'],
    detailType: 'spelling',
  },
  bush: {
    definition: 'A leafy green plant that grows close to the ground.',
    tiles: ['B', 'U', 'S', 'H'],
    detailType: 'spelling',
  },
  butterfly: {
    definition: 'A gentle insect with bright, colorful wings that flutters past flowers.',
    tiles: ['BUT', 'TER', 'FLY'],
    detailType: 'syllables',
  },
  duck: {
    definition: 'A friendly water bird that paddles on the pond and says quack.',
    tiles: ['D', 'U', 'C', 'K'],
    detailType: 'spelling',
  },
  fence: {
    definition: 'A low wooden wall that goes around the edge of a garden.',
    tiles: ['F', 'E', 'N', 'C', 'E'],
    detailType: 'spelling',
  },
  flower: {
    definition: 'A pretty blooming plant with soft petals and a sunny center.',
    tiles: ['FLOW', 'ER'],
    detailType: 'syllables',
  },
  mushroom: {
    definition: 'A little woodland plant with a round spotted cap and a short stem.',
    tiles: ['MUSH', 'ROOM'],
    detailType: 'syllables',
  },
  rock: {
    definition: 'A smooth, hard stone resting on the grass or beside the pond.',
    tiles: ['R', 'O', 'C', 'K'],
    detailType: 'spelling',
  },
  tree: {
    definition: 'A tall plant with a sturdy trunk, branches, and lots of green leaves.',
    tiles: ['T', 'R', 'E', 'E'],
    detailType: 'spelling',
  },

  // Playroom (12 unique vocabulary IDs across 14 objects)
  ball: {
    definition: 'A round toy that you can roll, bounce, and catch with friends.',
    tiles: ['B', 'A', 'L', 'L'],
    detailType: 'spelling',
  },
  blackboard: {
    definition: 'A dark smooth board where you can draw pictures and letters with chalk.',
    tiles: ['BLACK', 'BOARD'],
    detailType: 'syllables',
  },
  blocks: {
    definition: 'Colorful square and letter toys you can stack into tall towers.',
    tiles: ['B', 'L', 'O', 'C', 'K', 'S'],
    detailType: 'spelling',
  },
  books: {
    definition: 'Bound pages filled with pictures and stories to read together.',
    tiles: ['B', 'O', 'O', 'K', 'S'],
    detailType: 'spelling',
  },
  clock: {
    definition: 'A round helper on the wall that shows what time it is.',
    tiles: ['C', 'L', 'O', 'C', 'K'],
    detailType: 'spelling',
  },
  dinosaur: {
    definition: 'A playful pretend reptile from long, long ago with a big tail.',
    tiles: ['DI', 'NO', 'SAUR'],
    detailType: 'syllables',
  },
  doll: {
    definition: 'A small pretend friend toy to hold, dress, and care for.',
    tiles: ['D', 'O', 'L', 'L'],
    detailType: 'spelling',
  },
  table: {
    definition: 'A flat piece of furniture on legs for drawing, puzzles, and snacks.',
    tiles: ['TABLE'],
    detailType: 'unknown',
    pendingConfirmation: true,
  },
  'teddy-bear': {
    definition: 'A soft, cuddly stuffed bear made for warm hugs and story time.',
    tiles: ['TED', 'DY', 'BEAR'],
    detailType: 'syllables',
  },
  'toy-car': {
    definition: 'A little pretend car on wheels that zooms across the floor.',
    tiles: ['TOY', 'CAR'],
    detailType: 'syllables',
  },
  train: {
    definition: 'A toy engine pulling cars along a track that goes choo-choo.',
    tiles: ['T', 'R', 'A', 'I', 'N'],
    detailType: 'spelling',
  },
  truck: {
    definition: 'A sturdy toy vehicle with big wheels for carrying blocks and sand.',
    tiles: ['T', 'R', 'U', 'C', 'K'],
    detailType: 'spelling',
  },

  // Kitchen (12)
  apple: {
    definition: 'A crisp, sweet fruit that makes a happy crunch when you take a bite.',
    tiles: ['AP', 'PLE'],
    detailType: 'syllables',
  },
  banana: {
    definition: 'A soft, yellow curved fruit you peel before eating.',
    tiles: ['BANANA'],
    detailType: 'unknown',
    pendingConfirmation: true,
  },
  bowl: {
    definition: 'A deep round dish for cereal, soup, fruit, or snacks.',
    tiles: ['B', 'O', 'W', 'L'],
    detailType: 'spelling',
  },
  cake: {
    definition: 'A sweet baked treat often topped with frosting for celebrations.',
    tiles: ['C', 'A', 'K', 'E'],
    detailType: 'spelling',
  },
  cup: {
    definition: 'A small container with a handle for sipping water, milk, or juice.',
    tiles: ['C', 'U', 'P'],
    detailType: 'spelling',
  },
  fridge: {
    definition: 'A tall cold cupboard that keeps milk, fruit, and meals fresh.',
    tiles: ['F', 'R', 'I', 'D', 'G', 'E'],
    detailType: 'spelling',
  },
  fruits: {
    definition: 'Sweet and juicy foods like berries, oranges, and apples that grow on plants.',
    tiles: ['F', 'R', 'U', 'I', 'T', 'S'],
    detailType: 'spelling',
  },
  milk: {
    definition: 'A cool white drink poured into a cup or over breakfast cereal.',
    tiles: ['M', 'I', 'L', 'K'],
    detailType: 'spelling',
  },
  pancake: {
    definition: 'A warm, fluffy round breakfast cake cooked on a pan.',
    tiles: ['PAN', 'CAKE'],
    detailType: 'syllables',
  },
  plate: {
    definition: 'A flat round dish used to serve food at the kitchen table.',
    tiles: ['P', 'L', 'A', 'T', 'E'],
    detailType: 'spelling',
  },
  pot: {
    definition: 'A deep metal pan with a lid used to cook warm soup and noodles.',
    tiles: ['P', 'O', 'T'],
    detailType: 'spelling',
  },
  vegetables: {
    definition: 'Colorful crunchy foods like carrots, peas, and broccoli from the garden.',
    tiles: ['VEG', 'E', 'TA', 'BLES'],
    detailType: 'syllables',
  },
};
