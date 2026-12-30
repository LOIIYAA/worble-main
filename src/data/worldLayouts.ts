import type { BackgroundLayerDefinition, SceneObject, WorldId } from '../contracts/game';

/**
 * Canonical 1440x900 stage layouts for all three worlds.
 * Coordinates use x/y center, width/height unrotated logical dimensions, rotation degrees, zIndex integer.
 * - Garden pond is included consistently across all devices.
 * - Kitchen fridge is an interactive catalog object, so no duplicate fixed fridge is rendered in background layers.
 * - Tree is treated as a single asset.
 */
export const WORLD_BACKGROUND_LAYERS: Record<WorldId, BackgroundLayerDefinition[]> = {




  garden: [
    // SKY & ATMOSPHERE
    { id: 'garden-sky', src: '/assets/worlds/garden/background/garden-sky.png', label: 'Sky', x: 720, y: 270, width: 1440, height: 540, zIndex: 1 },
    { id: 'garden-sun', src: '/assets/worlds/garden/background/garden-sun.png', label: 'Sun', x: 1180, y: 165, width: 200, height: 240, zIndex: 2 },
    { id: 'garden-cloud-1', src: '/assets/worlds/garden/background/garden-cloud.png', label: 'Cloud', x: 320, y: 165, width: 320, height: 160, zIndex: 3 },
    { id: 'garden-cloud-2', src: '/assets/worlds/garden/background/garden-cloud.png', label: 'Cloud', x: 860, y: 195, width: 230, height: 115, zIndex: 3 },

    // 1. GROUND BACK
    { id: 'garden-ground-back', src: '/assets/worlds/garden/background/garden-ground-back.png', label: 'Back Meadow', x: 720, y: 620, width: 2100, height: 430, zIndex: 4 },
    // 3. GRASS MID — SHIFT RIGHT
    { id: 'garden-grass-mid', src: '/assets/worlds/garden/background/garden-grass-mid.png', label: 'Mid Grass', x: 720, y: 625, width: 2000, height: 420, zIndex: 6 },
    { id: 'garden-pond', src: '/assets/worlds/garden/background/garden-pond.png', label: 'Garden Pond', x: 250, y: 825, width: 450, height: 98.4, zIndex: 8 },
    // 4. GROUND FRONT
    { id: 'garden-ground-front', src: '/assets/worlds/garden/background/garden-ground-front.png', label: 'Front Lawn', x: 720, y: 770, width: 2200, height: 470, zIndex: 7 },
  ],



  playroom: [
    { id: 'playroom-wall', src: '/assets/worlds/playroom/background/playroom-wall.png', label: 'Wall', x: 720, y: 320, width: 1500, height: 1000, zIndex: 1 },
    { id: 'playroom-floor', src: '/assets/worlds/playroom/background/playroom-floor.png', label: 'Floor', x: 720, y: 745, width: 1442, height: 500, zIndex: 2 },
    { id: 'playroom-window', src: '/assets/worlds/playroom/background/playroom-window.png', label: 'Window', x: 200, y: 265, width: 420, height: 310, zIndex: 3 },
    { id: 'playroom-wall-decoration', src: '/assets/worlds/playroom/background/playroom-wall-decoration.png', label: 'Wall Art', x: 700, y: 300, width: 500, height: 5000, zIndex: 4 },
    { id: 'playroom-shelf', src: '/assets/worlds/playroom/background/playroom-shelf.png', label: 'Shelf', x: 1200, y: 200, width: 300, height: 100, zIndex: 5 },
    { id: 'playroom-cabinet', src: '/assets/worlds/playroom/background/playroom-cabinet.png', label: 'Cabinet', x: 1200, y: 500, width: 300, height: 230, zIndex: 5 },
    { id: 'playroom-carpet', src: '/assets/worlds/playroom/background/playroom-carpet.png', label: 'Carpet', x: 720, y: 740, width: 1000, height: 450, zIndex: 6 },
  ],
  kitchen: [
    { id: 'kitchen-wall', src: '/assets/worlds/kitchen/background/kitchen-wall.png', label: 'Wall', x: 720, y: 338, width: 1440, height: 640, zIndex: 1 },
    { id: 'kitchen-floor', src: '/assets/worlds/kitchen/background/kitchen-floor.png', label: 'Floor', x: 720, y: 760, width: 1440, height: 500, zIndex: 2 },
    { id: 'kitchen-window', src: '/assets/worlds/kitchen/background/kitchen-window.png', label: 'Window', x: 480, y: 250, width: 450, height: 350, zIndex: 3 },
    { id: 'kitchen-clock', src: '/assets/worlds/kitchen/background/kitchen-clock.png', label: 'Wall Clock', x: 1200, y: 200, width: 110, height: 110, zIndex: 4 },
    { id: 'kitchen-shelf', src: '/assets/worlds/kitchen/background/kitchen-shelf.png', label: 'Shelf', x: 1090, y: 230, width: 300, height: 120, zIndex: 4 },
    { id: 'kitchen-stove', src: '/assets/worlds/kitchen/background/kitchen-stove.png', label: 'Stove', x: 1170, y: 550, width: 270, height: 230, zIndex: 9 },
    { id: 'kitchen-cabinet', src: '/assets/worlds/kitchen/background/kitchen-cabinet.png', label: 'Cabinet', x: 800, y: 555, width: 1200, height: 1000, zIndex: 6 },
    { id: 'kitchen-sink', src: '/assets/worlds/kitchen/background/kitchen-sink.png', label: 'Sink', x: 710, y: 435, width: 225, height: 200, zIndex: 7 },
    { id: 'kitchen-rug', src: '/assets/worlds/kitchen/background/kitchen-rug.png', label: 'Kitchen Rug', x: 720, y: 772, width: 580, height: 500, zIndex: 7 },
    { id: 'kitchen-table', src: '/assets/worlds/kitchen/background/kitchen-table.png', label: 'Table', x: 720, y: 780, width: 800, height: 850, zIndex: 10 },
  ],
};

function exploreObj(
  worldId: WorldId,
  assetId: string,
  x: number,
  y: number,
  width: number,
  height: number,
  zIndex: number,
  rotation = 0,
): SceneObject {
  return {
    instanceId: `explore-${worldId}-${assetId}`,
    assetId,
    kind: 'catalog',
    x,
    y,
    width,
    height,
    rotation,
    zIndex,
  };
}

/**
 * Pre-populated Explore World scenes containing ALL 36 catalog objects
 * with thoughtful depth, clear spacing, and zero overlaps blocking click targets.
 */
export const EXPLORE_PRESET_OBJECTS: Record<WorldId, SceneObject[]> = {
  garden: [
    exploreObj('garden', 'fence', 1305, 625, 1000, 200, 16),
    exploreObj('garden', 'bird', 950, 800, 130, 75, 20),
    exploreObj('garden', 'flower', 700, 735, 170, 170, 32),
    exploreObj('garden', 'butterfly', 620, 660, 140, 90, 33, -8),
    exploreObj('garden', 'rock', 1185, 695, 180, 135, 26),
    exploreObj('garden', 'tree', 1000, 550, 1000, 410, 15),
    exploreObj('garden', 'mushroom', 1305, 800, 165, 85, 30),
    exploreObj('garden', 'duck', 300, 800, 140, 140, 34),
    exploreObj('garden', 'bush', 95, 650, 250, 195, 16),
    exploreObj('garden', 'bench', 450, 500, 700, 300, 22),
  ],
  playroom: [
    exploreObj('playroom', 'clock', 395, 185, 100, 125, 12),
    exploreObj('playroom', 'blackboard', 1050, 525, 170, 265, 14),
    exploreObj('playroom', 'books', 650, 570, 165, 145, 21),
    exploreObj('playroom', 'teddy-bear-2', 1200, 335, 155, 120, 18),
    exploreObj('playroom', 'table', 730, 700, 400, 700, 20),
    exploreObj('playroom', 'doll', 1320, 650, 250, 500, 22),
    exploreObj('playroom', 'alphabet-blocks', 800, 600, 145, 100, 23),
    exploreObj('playroom', 'dinosaur', 400, 650, 185, 125, 24),
    exploreObj('playroom', 'teddy-bear-1', 1020, 615, 175, 185, 25),
    exploreObj('playroom', 'ball', 145, 600, 145, 175, 26),
    exploreObj('playroom', 'blocks', 440, 765, 165, 135, 27),
    exploreObj('playroom', 'train', 715, 800, 225, 200, 28),
    exploreObj('playroom', 'toy-car', 975, 775, 175, 125, 29),
    exploreObj('playroom', 'truck', 170, 735, 205, 155, 30),
  ],
  kitchen: [
    exploreObj('kitchen', 'fridge', 100, 455, 880, 450, 14),
    exploreObj('kitchen', 'pot', 1295, 435, 100, 115, 18),
    exploreObj('kitchen', 'milk', 315, 415, 115, 135, 19),
    exploreObj('kitchen', 'fruits', 900, 430, 160, 135, 20),
    exploreObj('kitchen', 'vegetables', 800, 660, 185, 155, 22),
    exploreObj('kitchen', 'plate', 640, 700, 155, 155, 25),
    exploreObj('kitchen', 'pancake', 645, 688, 140, 115, 25),
    exploreObj('kitchen', 'bowl', 820, 750, 155, 120, 26),
    exploreObj('kitchen', 'cup', 955, 690, 125, 125, 27),
    exploreObj('kitchen', 'cake', 455, 705, 185, 160, 28),
    exploreObj('kitchen', 'apple', 435, 430, 105, 105, 29),
    exploreObj('kitchen', 'banana', 1020, 430, 100, 85, 30),
  ],
};

export const DEFAULT_CREATE_OBJECT_SIZE = 185;
