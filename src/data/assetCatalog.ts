import type { AssetDefinition, WobyPose, WorldId } from '../contracts/game';
import { VOCAB_DEFINITIONS } from './definitions';

export const BRAND_ASSETS = {
  appIcon: '/assets/brand/logos/worble-app-icon.png',
  favicon: '/assets/brand/logos/worble-favicon.png',
  logo: '/assets/brand/logos/worble-logo.png',
  wordmark: '/assets/brand/logos/worble-wordmark.png',
} as const;

export const MASCOT_ASSETS: Record<WobyPose, string> = {
  default: '/assets/brand/mascot/woby-default.png',
  curious: '/assets/brand/mascot/woby-curious.png',
  happy: '/assets/brand/mascot/woby-happy.png',
  painter: '/assets/brand/mascot/woby-painter.png',
  resting: '/assets/brand/mascot/woby-resting.png',
};

export const NARRATION_AUDIO = {
  opening: {
    welcome: '/assets/audio/narration/opening/welcome.ogg',
    wobyIntro: '/assets/audio/narration/opening/woby-introduction.ogg',
    chooseMode: '/assets/audio/narration/opening/choose-mode.ogg',
    chooseWorld: '/assets/audio/narration/opening/choose-world.ogg',
    welcomeGarden: '/assets/audio/narration/opening/welcome-garden.ogg',
    welcomePlayroom: '/assets/audio/narration/opening/welcome-playroom.ogg',
    welcomeKitchen: '/assets/audio/narration/opening/welcome-kitchen.ogg',
  },
  explore: {
    intro: '/assets/audio/narration/explore/explore-intro.ogg',
    tapObject: '/assets/audio/narration/explore/tap-object.ogg',
    learnMore: '/assets/audio/narration/explore/learn-more.ogg',
    listenRepeat: '/assets/audio/narration/explore/listen-repeat.ogg',
    spellingIntro: '/assets/audio/narration/explore/spelling-intro.ogg',
    syllablesIntro: '/assets/audio/narration/explore/syllables-intro.ogg',
  },
  create: {
    intro: '/assets/audio/narration/create/create-intro.ogg',
    chooseObject: '/assets/audio/narration/create/choose-object.ogg',
    placeObject: '/assets/audio/narration/create/place-object.ogg',
    drawingIntro: '/assets/audio/narration/create/drawing-intro.ogg',
    drawingEncourage: '/assets/audio/narration/create/drawing-encourage.ogg',
    drawingAdded: '/assets/audio/narration/create/drawing-added.ogg',
    saveSuccess: '/assets/audio/narration/create/save-success.ogg',
    exportSuccess: '/assets/audio/narration/create/export-success.ogg',
  },
  puzzle: {
    start: '/assets/audio/narration/puzzle/puzzle-start.ogg',
    encourage: '/assets/audio/narration/puzzle/puzzle-encourage.ogg',
    snap: '/assets/audio/narration/puzzle/puzzle-snap.ogg',
    success: '/assets/audio/narration/puzzle/puzzle-success.ogg',
    skip: '/assets/audio/narration/puzzle/puzzle-skip.ogg',
    replay: '/assets/audio/narration/puzzle/puzzle-replay.ogg',
    assetUnlocked: '/assets/audio/narration/puzzle/asset-unlocked.ogg',
  },
  feedback: [
    '/assets/audio/narration/feedback/feedback-01.ogg',
    '/assets/audio/narration/feedback/feedback-02.ogg',
    '/assets/audio/narration/feedback/feedback-03.ogg',
    '/assets/audio/narration/feedback/feedback-04.ogg',
    '/assets/audio/narration/feedback/feedback-05.ogg',
    '/assets/audio/narration/feedback/feedback-06.ogg',
    '/assets/audio/narration/feedback/feedback-07.ogg',
    '/assets/audio/narration/feedback/feedback-08.ogg',
  ],
} as const;

export const MUSIC_AUDIO: Record<WorldId, string> = {
  garden: '/assets/audio/music/garden-theme.mp3',
  playroom: '/assets/audio/music/playroom-theme.mp3',
  kitchen: '/assets/audio/music/kitchen-theme.mp3',
};

function makeAsset(
  id: string,
  vocabularyId: string,
  worldId: WorldId,
  label: string,
  image: string,
  wordAudio: string,
  detailAudio: string,
): AssetDefinition {
  const entry = VOCAB_DEFINITIONS[vocabularyId];
  return {
    id,
    vocabularyId,
    worldId,
    label,
    image,
    audio: {
      word: wordAudio,
      detail: detailAudio,
      detailType: entry?.detailType ?? 'unknown',
    },
    definition: entry?.definition ?? `A friendly ${label.toLowerCase()} in the ${worldId}.`,
    tiles: entry?.tiles ?? [label.toUpperCase()],
  };
}

/**
 * Exact 36 objects across 3 worlds mapped verbatim from the verified Worble runtime manifest.
 * 10 Garden + 14 Playroom + 12 Kitchen = 36 objects (34 unique vocabulary IDs).
 */
export const ASSET_CATALOG: Record<WorldId, AssetDefinition[]> = {
  garden: [
    makeAsset('bench', 'bench', 'garden', 'Bench', '/assets/worlds/garden/objects/bench.png', '/assets/audio/vocabulary/en/garden/bench-word.ogg', '/assets/audio/vocabulary/en/garden/bench-spelling.ogg'),
    makeAsset('bird', 'bird', 'garden', 'Bird', '/assets/worlds/garden/objects/bird.png', '/assets/audio/vocabulary/en/garden/bird-word.ogg', '/assets/audio/vocabulary/en/garden/bird-spelling.ogg'),
    makeAsset('bush', 'bush', 'garden', 'Bush', '/assets/worlds/garden/objects/bush.png', '/assets/audio/vocabulary/en/garden/bush-word.ogg', '/assets/audio/vocabulary/en/garden/bush-spelling.ogg'),
    makeAsset('butterfly', 'butterfly', 'garden', 'Butterfly', '/assets/worlds/garden/objects/butterfly.png', '/assets/audio/vocabulary/en/garden/butterfly-word.ogg', '/assets/audio/vocabulary/en/garden/butterfly-syllables.ogg'),
    makeAsset('duck', 'duck', 'garden', 'Duck', '/assets/worlds/garden/objects/duck.png', '/assets/audio/vocabulary/en/garden/duck-word.ogg', '/assets/audio/vocabulary/en/garden/duck-spelling.ogg'),
    makeAsset('fence', 'fence', 'garden', 'Fence', '/assets/worlds/garden/objects/fence.png', '/assets/audio/vocabulary/en/garden/fence-word.ogg', '/assets/audio/vocabulary/en/garden/fence-spelling.ogg'),
    makeAsset('flower', 'flower', 'garden', 'Flower', '/assets/worlds/garden/objects/flower.png', '/assets/audio/vocabulary/en/garden/flower-word.ogg', '/assets/audio/vocabulary/en/garden/flower-syllables.ogg'),
    makeAsset('mushroom', 'mushroom', 'garden', 'Mushroom', '/assets/worlds/garden/objects/mushroom.png', '/assets/audio/vocabulary/en/garden/mushroom-word.ogg', '/assets/audio/vocabulary/en/garden/mushroom-syllables.ogg'),
    makeAsset('rock', 'rock', 'garden', 'Rock', '/assets/worlds/garden/objects/rock.png', '/assets/audio/vocabulary/en/garden/rock-word.ogg', '/assets/audio/vocabulary/en/garden/rock-spelling.ogg'),
    makeAsset('tree', 'tree', 'garden', 'Tree', '/assets/worlds/garden/objects/tree.png', '/assets/audio/vocabulary/en/garden/tree-word.ogg', '/assets/audio/vocabulary/en/garden/tree-spelling.ogg'),
  ],
  playroom: [
    makeAsset('alphabet-blocks', 'blocks', 'playroom', 'Blocks', '/assets/worlds/playroom/objects/alphabet-blocks.png', '/assets/audio/vocabulary/en/playroom/blocks-word.ogg', '/assets/audio/vocabulary/en/playroom/blocks-spelling.ogg'),
    makeAsset('ball', 'ball', 'playroom', 'Ball', '/assets/worlds/playroom/objects/ball.png', '/assets/audio/vocabulary/en/playroom/ball-word.ogg', '/assets/audio/vocabulary/en/playroom/ball-spelling.ogg'),
    makeAsset('blackboard', 'blackboard', 'playroom', 'Blackboard', '/assets/worlds/playroom/objects/blackboard.png', '/assets/audio/vocabulary/en/playroom/blackboard-word.ogg', '/assets/audio/vocabulary/en/playroom/blackboard-syllables.ogg'),
    makeAsset('blocks', 'blocks', 'playroom', 'Blocks', '/assets/worlds/playroom/objects/blocks.png', '/assets/audio/vocabulary/en/playroom/blocks-word.ogg', '/assets/audio/vocabulary/en/playroom/blocks-spelling.ogg'),
    makeAsset('books', 'books', 'playroom', 'Books', '/assets/worlds/playroom/objects/books.png', '/assets/audio/vocabulary/en/playroom/books-word.ogg', '/assets/audio/vocabulary/en/playroom/books-spelling.ogg'),
    makeAsset('clock', 'clock', 'playroom', 'Clock', '/assets/worlds/playroom/objects/clock.png', '/assets/audio/vocabulary/en/playroom/clock-word.ogg', '/assets/audio/vocabulary/en/playroom/clock-spelling.ogg'),
    makeAsset('dinosaur', 'dinosaur', 'playroom', 'Dinosaur', '/assets/worlds/playroom/objects/dinosaur.png', '/assets/audio/vocabulary/en/playroom/dinosaur-word.ogg', '/assets/audio/vocabulary/en/playroom/dinosaur-syllables.ogg'),
    makeAsset('doll', 'doll', 'playroom', 'Doll', '/assets/worlds/playroom/objects/doll.png', '/assets/audio/vocabulary/en/playroom/doll-word.ogg', '/assets/audio/vocabulary/en/playroom/doll-spelling.ogg'),
    makeAsset('table', 'table', 'playroom', 'Table', '/assets/worlds/playroom/objects/table.png', '/assets/audio/vocabulary/en/playroom/table-word.ogg', '/assets/audio/vocabulary/en/playroom/table-spelling.ogg'),
    makeAsset('teddy-bear-1', 'teddy-bear', 'playroom', 'Teddy Bear', '/assets/worlds/playroom/objects/teddy-bear-1.png', '/assets/audio/vocabulary/en/playroom/teddy-bear-word.ogg', '/assets/audio/vocabulary/en/playroom/teddy-bear-syllables.ogg'),
    makeAsset('teddy-bear-2', 'teddy-bear', 'playroom', 'Teddy Bear', '/assets/worlds/playroom/objects/teddy-bear-2.png', '/assets/audio/vocabulary/en/playroom/teddy-bear-word.ogg', '/assets/audio/vocabulary/en/playroom/teddy-bear-syllables.ogg'),
    makeAsset('toy-car', 'toy-car', 'playroom', 'Toy Car', '/assets/worlds/playroom/objects/toy-car.png', '/assets/audio/vocabulary/en/playroom/toy-car-word.ogg', '/assets/audio/vocabulary/en/playroom/toy-car-syllables.ogg'),
    makeAsset('train', 'train', 'playroom', 'Train', '/assets/worlds/playroom/objects/train.png', '/assets/audio/vocabulary/en/playroom/train-word.ogg', '/assets/audio/vocabulary/en/playroom/train-spelling.ogg'),
    makeAsset('truck', 'truck', 'playroom', 'Truck', '/assets/worlds/playroom/objects/truck.png', '/assets/audio/vocabulary/en/playroom/truck-word.ogg', '/assets/audio/vocabulary/en/playroom/truck-spelling.ogg'),
  ],
  kitchen: [
    makeAsset('apple', 'apple', 'kitchen', 'Apple', '/assets/worlds/kitchen/objects/apple.png', '/assets/audio/vocabulary/en/kitchen/apple-word.ogg', '/assets/audio/vocabulary/en/kitchen/apple-syllables.ogg'),
    makeAsset('banana', 'banana', 'kitchen', 'Banana', '/assets/worlds/kitchen/objects/banana.png', '/assets/audio/vocabulary/en/kitchen/banana-word.ogg', '/assets/audio/vocabulary/en/kitchen/banana-spelling.ogg'),
    makeAsset('bowl', 'bowl', 'kitchen', 'Bowl', '/assets/worlds/kitchen/objects/bowl.png', '/assets/audio/vocabulary/en/kitchen/bowl-word.ogg', '/assets/audio/vocabulary/en/kitchen/bowl-spelling.ogg'),
    makeAsset('cake', 'cake', 'kitchen', 'Cake', '/assets/worlds/kitchen/objects/cake.png', '/assets/audio/vocabulary/en/kitchen/cake-word.ogg', '/assets/audio/vocabulary/en/kitchen/cake-spelling.ogg'),
    makeAsset('cup', 'cup', 'kitchen', 'Cup', '/assets/worlds/kitchen/objects/cup.png', '/assets/audio/vocabulary/en/kitchen/cup-word.ogg', '/assets/audio/vocabulary/en/kitchen/cup-spelling.ogg'),
    makeAsset('fridge', 'fridge', 'kitchen', 'Fridge', '/assets/worlds/kitchen/objects/fridge.png', '/assets/audio/vocabulary/en/kitchen/fridge-word.ogg', '/assets/audio/vocabulary/en/kitchen/fridge-spelling.ogg'),
    makeAsset('fruits', 'fruits', 'kitchen', 'Fruits', '/assets/worlds/kitchen/objects/fruits.png', '/assets/audio/vocabulary/en/kitchen/fruits-word.ogg', '/assets/audio/vocabulary/en/kitchen/fruits-spelling.ogg'),
    makeAsset('milk', 'milk', 'kitchen', 'Milk', '/assets/worlds/kitchen/objects/milk.png', '/assets/audio/vocabulary/en/kitchen/milk-word.ogg', '/assets/audio/vocabulary/en/kitchen/milk-spelling.ogg'),
    makeAsset('pancake', 'pancake', 'kitchen', 'Pancake', '/assets/worlds/kitchen/objects/pancake.png', '/assets/audio/vocabulary/en/kitchen/pancake-word.ogg', '/assets/audio/vocabulary/en/kitchen/pancake-syllables.ogg'),
    makeAsset('plate', 'plate', 'kitchen', 'Plate', '/assets/worlds/kitchen/objects/plate.png', '/assets/audio/vocabulary/en/kitchen/plate-word.ogg', '/assets/audio/vocabulary/en/kitchen/plate-spelling.ogg'),
    makeAsset('pot', 'pot', 'kitchen', 'Pot', '/assets/worlds/kitchen/objects/pot.png', '/assets/audio/vocabulary/en/kitchen/pot-word.ogg', '/assets/audio/vocabulary/en/kitchen/pot-spelling.ogg'),
    makeAsset('vegetables', 'vegetables', 'kitchen', 'Vegetables', '/assets/worlds/kitchen/objects/vegetables.png', '/assets/audio/vocabulary/en/kitchen/vegetables-word.ogg', '/assets/audio/vocabulary/en/kitchen/vegetables-syllables.ogg'),
  ],
};

export function getWorldAssets(worldId: WorldId): AssetDefinition[] {
  return ASSET_CATALOG[worldId];
}

export function getAssetById(worldId: WorldId, assetId: string): AssetDefinition | undefined {
  return ASSET_CATALOG[worldId].find((a) => a.id === assetId);
}

export function getAllAssets(): AssetDefinition[] {
  return [...ASSET_CATALOG.garden, ...ASSET_CATALOG.playroom, ...ASSET_CATALOG.kitchen];
}

export function getDetailActionLabel(detailType: AssetDefinition['audio']['detailType']): string {
  if (detailType === 'spelling') return 'Spell It';
  if (detailType === 'syllables') return 'Say Slowly';
  return 'Listen slowly';
}

export function getUnlockKey(ownerId: string, worldId: WorldId, objectId: string): string {
  return `${ownerId}::${worldId}::${objectId}`;
}
