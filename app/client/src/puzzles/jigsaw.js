const piece = (id, shape, color, x, y, w, h, extra = {}) => ({ id, shape, color, x, y, w, h, ...extra });

function jig(id, level, scene, rows, cols, ru, en) {
  return {
    id,
    level,
    mode: 'jigsaw',
    scene,
    rows,
    cols,
    speak: { ru, en },
    hint: {
      ru: 'Посмотри на маленькую картинку. Один кусочек я положу сам.',
      en: 'Look at the little picture. I will place one piece for you.',
    },
  };
}

function tan(id, level, title, pieces, ru, en) {
  return {
    id,
    level,
    mode: 'tangram',
    title,
    pieces,
    speak: { ru, en },
    hint: {
      ru: 'Клади фигуру на бледный контур.',
      en: 'Drop each shape onto its pale outline.',
    },
  };
}

export const SCENE_NAMES = ['house', 'boat', 'cat', 'rocket', 'tree', 'car', 'fish', 'castle', 'train', 'hills'];
export const TANGRAM_SHAPES = ['tri-up', 'tri-down', 'tri-left', 'tri-right', 'rect', 'circle', 'para', 'trap', 'semi', 'hull'];

export const jigsawPuzzles = [
  jig('jig-house-4', 1, 'house', 2, 2, 'Собери домик. Перетащи кусочки пальцем.', 'Build the house. Drag the pieces with your finger.'),
  jig('jig-boat-4', 1, 'boat', 2, 2, 'Собери лодку.', 'Build the boat.'),
  jig('jig-cat-4', 1, 'cat', 2, 2, 'Собери мордочку кота.', 'Put the cat face together.'),
  jig('jig-tree-4', 1, 'tree', 2, 2, 'Собери дерево.', 'Build the tree.'),

  jig('jig-rocket-6', 2, 'rocket', 2, 3, 'Собери ракету. Кусочков больше.', 'Build the rocket. There are more pieces.'),
  jig('jig-car-6', 2, 'car', 2, 3, 'Собери машину.', 'Build the car.'),
  jig('jig-fish-6', 2, 'fish', 2, 3, 'Собери рыбку.', 'Build the fish.'),
  jig('jig-house-6', 2, 'house', 2, 3, 'Собери домик из шести кусочков.', 'Build the house from six pieces.'),
  jig('jig-boat-6', 2, 'boat', 2, 3, 'Собери лодку из шести кусочков.', 'Build the boat from six pieces.'),

  jig('jig-castle-9', 3, 'castle', 3, 3, 'Собери замок. Девять кусочков.', 'Build the castle. Nine pieces.'),
  jig('jig-train-9', 3, 'train', 3, 3, 'Собери поезд.', 'Build the train.'),
  jig('jig-cat-9', 3, 'cat', 3, 3, 'Собери кота из девяти кусочков.', 'Build the cat from nine pieces.'),
  jig('jig-fish-9', 3, 'fish', 3, 3, 'Собери рыбку помельче.', 'Build the fish from smaller pieces.'),
  jig('jig-rocket-9', 3, 'rocket', 3, 3, 'Собери ракету из девяти кусочков.', 'Build the rocket from nine pieces.'),

  jig('jig-hills-12', 4, 'hills', 3, 4, 'Собери пейзаж. Кусочков много, не спеши.', 'Build the landscape. Lots of pieces, no rush.'),
  jig('jig-train-12', 4, 'train', 3, 4, 'Собери длинный поезд.', 'Build the long train.'),
  jig('jig-castle-12', 4, 'castle', 3, 4, 'Собери большой замок.', 'Build the big castle.'),
  jig('jig-car-12', 4, 'car', 3, 4, 'Собери машину из двенадцати кусочков.', 'Build the car from twelve pieces.'),

  tan('tan-house', 1, 'house', [
    piece('roof', 'tri-up', '#E24B4B', 0.22, 0.08, 0.56, 0.34),
    piece('wall', 'rect', '#F5C518', 0.30, 0.42, 0.40, 0.40),
    piece('door', 'rect', '#7C5CD6', 0.43, 0.60, 0.14, 0.22),
  ], 'Собери домик из трёх фигур.', 'Build a house from three shapes.'),
  tan('tan-tree', 1, 'tree', [
    piece('crown', 'circle', '#3EAE6A', 0.28, 0.06, 0.44, 0.44),
    piece('trunk', 'rect', '#C4844A', 0.42, 0.48, 0.16, 0.36),
    piece('apple', 'circle', '#E24B4B', 0.34, 0.22, 0.14, 0.14),
  ], 'Собери дерево: крона, ствол и яблоко.', 'Build a tree: crown, trunk, and an apple.'),
  tan('tan-boat', 1, 'boat', [
    piece('hull', 'hull', '#C4844A', 0.12, 0.58, 0.76, 0.26),
    piece('mast', 'rect', '#8A5A34', 0.46, 0.18, 0.06, 0.42),
    piece('sail', 'tri-right', '#F7F7F2', 0.52, 0.18, 0.30, 0.36),
  ], 'Собери лодку.', 'Build a boat.'),
  tan('tan-rocket', 1, 'rocket', [
    piece('nose', 'tri-up', '#E24B4B', 0.34, 0.04, 0.32, 0.28),
    piece('body', 'rect', '#F4F7FB', 0.38, 0.30, 0.24, 0.40),
    piece('flame', 'tri-down', '#F5C518', 0.40, 0.70, 0.20, 0.22),
  ], 'Собери ракету.', 'Build a rocket.'),

  tan('tan-cat', 2, 'cat', [
    piece('head', 'circle', '#F08A24', 0.28, 0.22, 0.44, 0.44),
    piece('ear1', 'tri-up', '#F08A24', 0.22, 0.06, 0.22, 0.22),
    piece('ear2', 'tri-up', '#F08A24', 0.56, 0.06, 0.22, 0.22),
    piece('nose', 'circle', '#E36A8A', 0.44, 0.40, 0.12, 0.12),
  ], 'Собери кота из круга, ушек и носика.', 'Build a cat from a circle, ears, and a nose.'),
  tan('tan-car', 2, 'car', [
    piece('body', 'trap', '#E24B4B', 0.16, 0.40, 0.68, 0.28),
    piece('cabin', 'trap', '#F08A24', 0.30, 0.18, 0.40, 0.24),
    piece('wheel1', 'circle', '#3B2A1A', 0.22, 0.62, 0.18, 0.18),
    piece('wheel2', 'circle', '#3B2A1A', 0.60, 0.62, 0.18, 0.18),
  ], 'Собери машину.', 'Build a car.'),
  tan('tan-flower', 2, 'flower', [
    piece('petals', 'circle', '#F4A0B5', 0.30, 0.08, 0.40, 0.40),
    piece('center', 'circle', '#F5C518', 0.42, 0.20, 0.16, 0.16),
    piece('stem', 'rect', '#3EAE6A', 0.46, 0.46, 0.08, 0.36),
    piece('pot', 'trap', '#C4844A', 0.34, 0.78, 0.32, 0.16),
  ], 'Собери цветок в горшке.', 'Build a flower in a pot.'),
  tan('tan-person', 2, 'person', [
    piece('head', 'circle', '#F6C6A0', 0.36, 0.06, 0.28, 0.28),
    piece('body', 'rect', '#4C9BE8', 0.32, 0.34, 0.36, 0.32),
    piece('legs', 'rect', '#2C3A68', 0.36, 0.66, 0.28, 0.24),
    piece('hat', 'rect', '#E24B4B', 0.34, 0.02, 0.32, 0.08),
  ], 'Собери человечка.', 'Build a little person.'),

  tan('tan-house2', 3, 'house', [
    piece('roof', 'tri-up', '#E24B4B', 0.18, 0.06, 0.64, 0.32),
    piece('wall', 'rect', '#F5C518', 0.26, 0.36, 0.48, 0.46),
    piece('door', 'rect', '#7C5CD6', 0.42, 0.56, 0.16, 0.26),
    piece('window', 'circle', '#7EC8E8', 0.32, 0.46, 0.14, 0.14),
    piece('chimney', 'rect', '#8A5A34', 0.62, 0.08, 0.10, 0.20, { spin: true, startRot: 90 }),
  ], 'Собери домик с окошком. Дымоход можно повернуть.', 'Build a house with a window. You can turn the chimney.'),
  tan('tan-boat2', 3, 'boat', [
    piece('hull', 'hull', '#4C9BE8', 0.08, 0.58, 0.84, 0.24),
    piece('mast', 'rect', '#8A5A34', 0.46, 0.16, 0.06, 0.44),
    piece('sail', 'tri-right', '#fff', 0.52, 0.16, 0.32, 0.38),
    piece('flag', 'tri-up', '#E24B4B', 0.42, 0.04, 0.16, 0.14),
    piece('wave', 'semi', '#7EC8E8', 0.16, 0.80, 0.68, 0.14, { spin: true, startRot: 180 }),
  ], 'Собери лодку с флагом.', 'Build a boat with a flag.'),
  tan('tan-fish', 3, 'fish', [
    piece('body', 'circle', '#F08A24', 0.18, 0.28, 0.52, 0.40),
    piece('tail', 'tri-left', '#E24B4B', 0.02, 0.32, 0.22, 0.32),
    piece('fin', 'tri-up', '#E2A81B', 0.34, 0.12, 0.22, 0.18),
    piece('eye', 'circle', '#fff', 0.52, 0.36, 0.12, 0.12),
    piece('bubble', 'circle', '#BEE4FF', 0.74, 0.16, 0.12, 0.12, { spin: true, startRot: 90 }),
  ], 'Собери рыбку.', 'Build a fish.'),
  tan('tan-castle', 3, 'castle', [
    piece('wall', 'rect', '#C9B59A', 0.22, 0.36, 0.56, 0.48),
    piece('tower1', 'rect', '#A89880', 0.14, 0.18, 0.18, 0.66),
    piece('tower2', 'rect', '#A89880', 0.68, 0.18, 0.18, 0.66),
    piece('door', 'semi', '#5C3B22', 0.42, 0.62, 0.16, 0.22),
    piece('flag', 'tri-right', '#E24B4B', 0.72, 0.04, 0.16, 0.14, { spin: true, startRot: 90 }),
  ], 'Собери замок.', 'Build a castle.'),

  tan('tan-rocket2', 4, 'rocket', [
    piece('nose', 'tri-up', '#E24B4B', 0.36, 0.02, 0.28, 0.22),
    piece('body', 'rect', '#F7F7F2', 0.40, 0.24, 0.20, 0.40),
    piece('window', 'circle', '#7EC8E8', 0.44, 0.34, 0.12, 0.12),
    piece('fin1', 'tri-left', '#F08A24', 0.22, 0.48, 0.18, 0.20),
    piece('fin2', 'tri-right', '#F08A24', 0.60, 0.48, 0.18, 0.20),
    piece('flame', 'tri-down', '#F5C518', 0.42, 0.64, 0.16, 0.22, { spin: true, startRot: 180 }),
  ], 'Собери ракету. Огонёк можно повернуть.', 'Build a rocket. You can turn the flame.'),
  tan('tan-train', 4, 'train', [
    piece('engine', 'rect', '#E24B4B', 0.10, 0.40, 0.46, 0.28),
    piece('cabin', 'rect', '#4C9BE8', 0.40, 0.22, 0.28, 0.28),
    piece('chimney', 'rect', '#3B2A1A', 0.16, 0.22, 0.10, 0.20),
    piece('wheel1', 'circle', '#2C2416', 0.16, 0.64, 0.16, 0.16),
    piece('wheel2', 'circle', '#2C2416', 0.40, 0.64, 0.16, 0.16),
    piece('smoke', 'circle', '#E7EEF5', 0.10, 0.08, 0.18, 0.16, { spin: true, startRot: 90 }),
  ], 'Собери паровоз.', 'Build a little train.'),
  tan('tan-bird', 4, 'bird', [
    piece('body', 'circle', '#F5C518', 0.28, 0.36, 0.40, 0.32),
    piece('head', 'circle', '#F5C518', 0.58, 0.22, 0.24, 0.24),
    piece('beak', 'tri-right', '#F08A24', 0.78, 0.28, 0.16, 0.12),
    piece('wing', 'tri-down', '#E2A81B', 0.30, 0.42, 0.28, 0.22),
    piece('tail', 'tri-left', '#E24B4B', 0.06, 0.40, 0.24, 0.20),
    piece('eye', 'circle', '#fff', 0.68, 0.26, 0.10, 0.10, { spin: true, startRot: 90 }),
  ], 'Собери птичку.', 'Build a bird.'),
  tan('tan-hero', 4, 'hero', [
    piece('head', 'circle', '#F6C6A0', 0.38, 0.04, 0.24, 0.24),
    piece('body', 'rect', '#7C5CD6', 0.34, 0.28, 0.32, 0.28),
    piece('cape', 'tri-down', '#E24B4B', 0.18, 0.30, 0.22, 0.40),
    piece('leg1', 'rect', '#2C3A68', 0.36, 0.56, 0.10, 0.28),
    piece('leg2', 'rect', '#2C3A68', 0.52, 0.56, 0.10, 0.28),
    piece('star', 'tri-up', '#F5C518', 0.44, 0.34, 0.12, 0.12, { spin: true, startRot: 180 }),
  ], 'Собери героя в плаще.', 'Build a hero in a cape.'),
];
