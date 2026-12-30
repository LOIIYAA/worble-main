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
    { id: 'garden-sky', src: '/assets/worlds/garden/background/garden-sky.png', label: 'Sky', x: 720, y: 450, width: 1440, height: 900, zIndex: 1 },
    { id: 'garden-sun', src: '/assets/worlds/garden/background/garden-sun.png', label: 'Sun', x: 1180, y: 165, width: 240, height: 240, zIndex: 2 },
    { id: 'garden-cloud-1', src: '/assets/worlds/garden/background/garden-cloud.png', label: 'Cloud', x: 320, y: 165, width: 320, height: 145, zIndex: 3 },
    { id: 'garden-cloud-2', src: '/assets/worlds/garden/background/garden-cloud.png', label: 'Cloud', x: 860, y: 195, width: 230, height: 105, zIndex: 3 },
    { id: 'garden-mountains', src: '/assets/worlds/garden/background/garden-mountains.png', label: 'Hills', x: 720, y: 430, width: 1440, height: 340, zIndex: 4 },
    { id: 'garden-ground-back', src: '/assets/worlds/garden/background/garden-ground-back.png', label: 'Back Meadow', x: 720, y: 560, width: 1440, height: 290, zIndex: 5 },
    { id: 'garden-ground-front', src: '/assets/worlds/garden/background/garden-ground-front.png', label: 'Front Lawn', x: 720, y: 725, width: 1440, height: 360, zIndex: 6 },
    { id: 'garden-pond', src: '/assets/worlds/garden/background/garden-pond.png', label: 'Garden Pond', x: 960, y: 715, width: 470, height: 210, zIndex: 7 },
    { id: 'garden-grass-mid', src: '/assets/worlds/garden/background/garden-grass-mid.png', label: 'Mid Grass', x: 720, y: 615, width: 1440, height: 120, zIndex: 8 },
    { id: 'garden-grass-detail', src: '/assets/worlds/garden/background/garden-grass-detail.png', label: 'Grass Tufts', x: 720, y: 825, width: 1440, height: 130, zIndex: 9 },
  ],
  playroom: [
    { id: 'playroom-wall', src: '/assets/worlds/playroom/background/playroom-wall.png', label: 'Wall', x: 720, y: 310, width: 1440, height: 620, zIndex: 1 },
    { id: 'playroom-floor', src: '/assets/worlds/playroom/background/playroom-floor.png', label: 'Floor', x: 720, y: 750, width: 1440, height: 300, zIndex: 2 },
    { id: 'playroom-window', src: '/assets/worlds/playroom/background/playroom-window.png', label: 'Window', x: 720, y: 265, width: 420, height: 310, zIndex: 3 },
    { id: 'playroom-bunting', src: '/assets/worlds/playroom/background/playroom-bunting.png', label: 'Bunting', x: 720, y: 88, width: 1360, height: 140, zIndex: 4 },
    { id: 'playroom-wall-decoration', src: '/assets/worlds/playroom/background/playroom-wall-decoration.png', label: 'Wall Art', x: 250, y: 255, width: 250, height: 210, zIndex: 4 },
    { id: 'playroom-shelf', src: '/assets/worlds/playroom/background/playroom-shelf.png', label: 'Shelf', x: 1170, y: 310, width: 320, height: 170, zIndex: 5 },
    { id: 'playroom-cabinet', src: '/assets/worlds/playroom/background/playroom-cabinet.png', label: 'Cabinet', x: 1185, y: 550, width: 300, height: 230, zIndex: 5 },
    { id: 'playroom-carpet', src: '/assets/worlds/playroom/background/playroom-carpet.png', label: 'Carpet', x: 720, y: 740, width: 860, height: 210, zIndex: 6 },
  ],
  kitchen: [
    { id: 'kitchen-wall', src: '/assets/worlds/kitchen/background/kitchen-wall.png', label: 'Wall', x: 720, y: 320, width: 1440, height: 640, zIndex: 1 },
    { id: 'kitchen-floor', src: '/assets/worlds/kitchen/background/kitchen-floor.png', label: 'Floor', x: 720, y: 760, width: 1440, height: 280, zIndex: 2 },
    { id: 'kitchen-window', src: '/assets/worlds/kitchen/background/kitchen-window.png', label: 'Window', x: 720, y: 250, width: 360, height: 260, zIndex: 3 },
    { id: 'kitchen-clock', src: '/assets/worlds/kitchen/background/kitchen-clock.png', label: 'Wall Clock', x: 430, y: 165, width: 110, height: 110, zIndex: 4 },
    { id: 'kitchen-shelf', src: '/assets/worlds/kitchen/background/kitchen-shelf.png', label: 'Shelf', x: 1090, y: 230, width: 300, height: 120, zIndex: 4 },
    { id: 'kitchen-hood', src: '/assets/worlds/kitchen/background/kitchen-hood.png', label: 'Hood', x: 350, y: 285, width: 220, height: 150, zIndex: 5 },
    { id: 'kitchen-stove', src: '/assets/worlds/kitchen/background/kitchen-stove.png', label: 'Stove', x: 350, y: 545, width: 270, height: 230, zIndex: 6 },
    { id: 'kitchen-cabinet', src: '/assets/worlds/kitchen/background/kitchen-cabinet.png', label: 'Cabinet', x: 960, y: 545, width: 340, height: 230, zIndex: 6 },
    { id: 'kitchen-sink', src: '/assets/worlds/kitchen/background/kitchen-sink.png', label: 'Sink', x: 710, y: 530, width: 290, height: 215, zIndex: 7 },
    { id: 'kitchen-rug', src: '/assets/worlds/kitchen/background/kitchen-rug.png', label: 'Kitchen Rug', x: 720, y: 785, width: 580, height: 140, zIndex: 7 },
    { id: 'kitchen-table', src: '/assets/worlds/kitchen/background/kitchen-table.png', label: 'Table', x: 720, y: 715, width: 560, height: 210, zIndex: 8 },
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
    exploreObj('garden', 'fence', 720, 495, 520, 210, 12),
    exploreObj('garden', 'tree', 245, 425, 360, 410, 15),
    exploreObj('garden', 'bush', 1245, 535, 250, 195, 16),
    exploreObj('garden', 'bird', 355, 275, 130, 125, 20),
    exploreObj('garden', 'bench', 605, 585, 280, 195, 22),
    exploreObj('garden', 'butterfly', 895, 330, 140, 130, 25, -8),
    exploreObj('garden', 'rock', 1185, 695, 180, 135, 26),
    exploreObj('garden', 'duck', 945, 705, 175, 165, 28),
    exploreObj('garden', 'mushroom', 215, 725, 165, 155, 30),
    exploreObj('garden', 'flower', 465, 735, 170, 170, 32),
  ],
  playroom: [
    exploreObj('playroom', 'clock', 395, 185, 125, 125, 12),
    exploreObj('playroom', 'blackboard', 235, 455, 285, 265, 14),
    exploreObj('playroom', 'books', 1175, 265, 165, 145, 16),
    exploreObj('playroom', 'teddy-bear-2', 1185, 445, 155, 160, 18),
    exploreObj('playroom', 'table', 730, 565, 330, 215, 20),
    exploreObj('playroom', 'doll', 630, 465, 135, 155, 22),
    exploreObj('playroom', 'alphabet-blocks', 845, 490, 145, 125, 23),
    exploreObj('playroom', 'dinosaur', 465, 605, 185, 175, 24),
    exploreObj('playroom', 'teddy-bear-1', 1020, 615, 175, 185, 25),
    exploreObj('playroom', 'ball', 240, 725, 145, 145, 26),
    exploreObj('playroom', 'blocks', 440, 765, 165, 135, 27),
    exploreObj('playroom', 'train', 715, 755, 225, 145, 28),
    exploreObj('playroom', 'toy-car', 975, 775, 175, 125, 29),
    exploreObj('playroom', 'truck', 1225, 735, 205, 155, 30),
  ],
  kitchen: [
    exploreObj('kitchen', 'fridge', 1265, 455, 255, 445, 14),
    exploreObj('kitchen', 'pot', 330, 445, 150, 135, 18),
    exploreObj('kitchen', 'milk', 1015, 425, 125, 155, 19),
    exploreObj('kitchen', 'fruits', 865, 435, 160, 135, 20),
    exploreObj('kitchen', 'vegetables', 195, 675, 185, 155, 22),
    exploreObj('kitchen', 'plate', 565, 625, 155, 115, 24),
    exploreObj('kitchen', 'pancake', 565, 595, 140, 115, 25),
    exploreObj('kitchen', 'bowl', 735, 625, 155, 120, 26),
    exploreObj('kitchen', 'cup', 895, 615, 125, 125, 27),
    exploreObj('kitchen', 'cake', 725, 745, 185, 160, 28),
    exploreObj('kitchen', 'apple', 435, 745, 125, 125, 29),
    exploreObj('kitchen', 'banana', 985, 755, 155, 125, 30),
  ],
};

export const DEFAULT_CREATE_OBJECT_SIZE = 185;
