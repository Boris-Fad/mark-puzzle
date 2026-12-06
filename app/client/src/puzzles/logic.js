const RED = '#E24B4B';
const BLUE = '#4C9BE8';
const YELLOW = '#F5C518';
const GREEN = '#3EAE6A';
const PURPLE = '#7C5CD6';
const ORANGE = '#F08A24';

function oddPics(n, level, items, answer, ru, en, ruHint, enHint) {
  return {
    id: `logic-odd-${n}`,
    level,
    kind: 'odd',
    items: items.map((picture) => ({ id: picture, picture })),
    answer,
    speak: { ru, en },
    hint: { ru: ruHint, en: enHint },
  };
}

function oddShapes(n, level, items, answer, ru, en, ruHint, enHint) {
  return {
    id: `logic-odd-${n}`,
    level,
    kind: 'odd',
    items,
    answer,
    speak: { ru, en },
    hint: { ru: ruHint, en: enHint },
  };
}

function seq(n, level, sequence, choices, answer, ru, en, ruHint, enHint) {
  return {
    id: `logic-seq-${n}`,
    level,
    kind: 'sequence',
    sequence,
    choices,
    answer,
    speak: { ru, en },
    hint: { ru: ruHint, en: enHint },
  };
}

const shape = (id, type, color, extra = {}) => ({ id, shape: type, color, ...extra });

function who(n, level, choices, answer, ru, en, ruHint, enHint) {
  return {
    id: `logic-who-${n}`,
    level,
    kind: 'who',
    choices: choices.map((picture) => ({ id: picture, picture })),
    answer,
    speak: { ru, en },
    hint: { ru: ruHint, en: enHint },
  };
}

function shadow(n, level, picture, choices, ruHint, enHint) {
  return {
    id: `logic-shadow-${n}`,
    level,
    kind: 'shadow',
    picture,
    choices,
    answer: picture,
    speak: {
      ru: 'Чья это тень? Найди такую же фигуру.',
      en: 'Whose shadow is this? Find the matching shape.',
    },
    hint: { ru: ruHint, en: enHint },
  };
}

function maze(n, level, grid) {
  return {
    id: `logic-maze-${n}`,
    level,
    kind: 'maze',
    grid,
    speak: {
      ru: 'Проведи Коробка к звёздочке. Веди пальцем по дорожке.',
      en: 'Take Boxy to the star. Drag your finger along the path.',
    },
    hint: {
      ru: 'Смотри, дорожка подсветится на один шажок.',
      en: 'Look, the path will glow for one step.',
    },
  };
}

export const logicPuzzles = [
  oddPics(1, 1, ['cat', 'dog', 'fox', 'car'], 'car',
    'Кто лишний? Найди не зверя.', 'Which one does not belong? Find the one that is not an animal.',
    'Три зверя и одна машина.', 'Three animals and one car.'),
  oddPics(2, 1, ['apple', 'tomato', 'cheese', 'ball'], 'ball',
    'Что лишнее? Найди не еду.', 'Which one does not belong? Find the one that is not food.',
    'Мяч не едят.', 'You do not eat a ball.'),
  oddPics(3, 1, ['sun', 'moon', 'star', 'car'], 'car',
    'Что лишнее на небе?', 'Which one does not belong in the sky?',
    'Машина по небу не летает.', 'A car does not fly in the sky.'),
  oddPics(4, 1, ['bee', 'butterfly', 'bird', 'chair'], 'chair',
    'Кто лишний? Найди того, кто не летает.', 'Who does not belong? Find the one that does not fly.',
    'На стуле сидят, он не летает.', 'You sit on a chair. It does not fly.'),
  oddPics(5, 2, ['car', 'train', 'locomotive', 'socks'], 'socks',
    'Что лишнее? Найди не транспорт.', 'Which one does not belong? Find the one that is not a ride.',
    'Носки не ездят.', 'Socks do not drive.'),
  oddPics(6, 2, ['fish', 'whale', 'crayfish', 'balloon'], 'balloon',
    'Кто лишний? Найди не морского жителя.', 'Who does not belong? Find the one that does not live in the sea.',
    'Шарик летает в небе.', 'A balloon floats in the sky.'),
  oddPics(7, 2, ['cat', 'dog', 'bear', 'rocket'], 'rocket',
    'Кто лишний?', 'Which one does not belong?',
    'Ракета не животное.', 'A rocket is not an animal.'),
  oddPics(8, 2, ['house', 'cottage', 'table', 'rocket'], 'rocket',
    'Что лишнее? Найди то, что не стоит в доме.', 'Which one does not belong inside or as a house?',
    'Ракета улетает.', 'The rocket flies away.'),
  oddPics(9, 3, ['cookie', 'cake', 'cheese', 'elephant'], 'elephant',
    'Что лишнее на столе?', 'Which one does not belong on the table?',
    'Слона на стол не кладут.', 'An elephant does not sit on a plate.'),
  oddPics(10, 3, ['socks', 'scarf', 'hat', 'balloon'], 'balloon',
    'Что лишнее? Найди не одежду.', 'Which one does not belong? Find the one that is not clothing.',
    'Шарик не надевают.', 'You do not wear a balloon.'),
  oddPics(11, 3, ['eye', 'nose', 'mouth', 'car'], 'car',
    'Что лишнее на лице?', 'Which one does not belong on a face?',
    'Машина не часть лица.', 'A car is not part of a face.'),
  oddPics(12, 4, ['apple', 'cookie', 'cheese', 'hat'], 'hat',
    'Что лишнее? Найди не еду.', 'Which one does not belong? Find the one that is not food.',
    'Шляпу не едят.', 'You do not eat a hat.'),

  oddShapes(13, 1, [
    shape('a', 'circle', RED), shape('b', 'circle', RED), shape('c', 'circle', RED), shape('d', 'circle', BLUE),
  ], 'd', 'Какая фигура другого цвета?', 'Which shape is a different color?',
    'Три красных и один синий.', 'Three red ones and one blue.'),
  oddShapes(14, 2, [
    shape('a', 'square', BLUE), shape('b', 'square', BLUE), shape('c', 'square', BLUE), shape('d', 'triangle', BLUE),
  ], 'd', 'Какая фигура другой формы?', 'Which shape is different?',
    'Три квадрата и один треугольник.', 'Three squares and one triangle.'),
  oddShapes(15, 3, [
    shape('a', 'star', YELLOW, { size: 'lg' }),
    shape('b', 'star', YELLOW, { size: 'lg' }),
    shape('c', 'star', YELLOW, { size: 'lg' }),
    shape('d', 'star', YELLOW, { size: 'sm' }),
  ], 'd', 'Какая звёздочка не такая?', 'Which star is different?',
    'Одна звёздочка маленькая.', 'One star is small.'),
  oddShapes(16, 2, [
    shape('a', 'circle', YELLOW), shape('b', 'circle', YELLOW), shape('c', 'circle', YELLOW), shape('d', 'circle', GREEN),
  ], 'd', 'Найди кружок другого цвета.', 'Find the circle that is a different color.',
    'Зелёный кружок один.', 'The green circle is the only one.'),
  oddShapes(17, 3, [
    shape('a', 'heart', RED), shape('b', 'heart', RED), shape('c', 'heart', RED), shape('d', 'diamond', RED),
  ], 'd', 'Какая фигура лишняя?', 'Which shape does not belong?',
    'Ромб не сердце.', 'A diamond is not a heart.'),
  oddShapes(18, 4, [
    shape('a', 'triangle', ORANGE), shape('b', 'triangle', PURPLE), shape('c', 'triangle', GREEN), shape('d', 'circle', ORANGE),
  ], 'd', 'Что лишнее по форме? Цвет не важен.', 'Which shape is different? Color does not matter.',
    'Три треугольника и один круг.', 'Three triangles and one circle.'),

  seq(1, 1, [
    { shape: 'circle', color: RED }, { shape: 'square', color: BLUE },
    { shape: 'circle', color: RED }, { shape: 'square', color: BLUE },
  ], [
    shape('a', 'circle', RED), shape('b', 'triangle', YELLOW), shape('c', 'square', BLUE),
  ], 'a', 'Что дальше? Круг, квадрат, круг, квадрат…', 'What comes next? Circle, square, circle, square…',
    'Они чередуются.', 'They take turns.'),
  seq(2, 1, [
    { shape: 'circle', color: RED }, { shape: 'circle', color: BLUE },
    { shape: 'circle', color: RED }, { shape: 'circle', color: BLUE },
  ], [
    shape('a', 'circle', YELLOW), shape('b', 'circle', RED), shape('c', 'square', BLUE),
  ], 'b', 'Какой цвет дальше? Красный, синий, красный, синий…', 'Which color comes next? Red, blue, red, blue…',
    'Дальше снова красный.', 'Red comes again.'),
  seq(3, 2, [
    { shape: 'circle', color: GREEN, size: 'sm' },
    { shape: 'circle', color: GREEN, size: 'md' },
    { shape: 'circle', color: GREEN, size: 'lg' },
  ], [
    shape('a', 'circle', GREEN, { size: 'sm' }),
    shape('b', 'circle', GREEN, { size: 'lg' }),
    shape('c', 'square', GREEN, { size: 'md' }),
  ], 'b', 'Круги растут. Какой дальше?', 'The circles grow. Which one is next?',
    'Каждый следующий больше.', 'Each one is bigger.'),
  seq(4, 2, [
    { shape: 'star', color: YELLOW, count: 1 },
    { shape: 'star', color: YELLOW, count: 2 },
    { shape: 'star', color: YELLOW, count: 3 },
  ], [
    shape('a', 'star', YELLOW, { count: 3 }),
    shape('b', 'star', YELLOW, { count: 4 }),
    shape('c', 'star', BLUE, { count: 4 }),
  ], 'b', 'Звёзд становится больше. Сколько дальше?', 'There are more stars each time. How many next?',
    'Один, два, три… дальше четыре.', 'One, two, three… then four.'),
  seq(5, 2, [
    { shape: 'triangle', color: ORANGE }, { shape: 'circle', color: BLUE }, { shape: 'square', color: GREEN },
    { shape: 'triangle', color: ORANGE }, { shape: 'circle', color: BLUE },
  ], [
    shape('a', 'square', GREEN), shape('b', 'triangle', ORANGE), shape('c', 'circle', BLUE),
  ], 'a', 'Три фигуры повторяются. Что дальше?', 'Three shapes repeat. What comes next?',
    'После круга снова квадрат.', 'After the circle comes the square again.'),
  seq(6, 3, [
    { shape: 'heart', color: RED }, { shape: 'heart', color: RED }, { shape: 'star', color: YELLOW },
    { shape: 'heart', color: RED }, { shape: 'heart', color: RED },
  ], [
    shape('a', 'heart', RED), shape('b', 'star', YELLOW), shape('c', 'circle', BLUE),
  ], 'b', 'Два сердца, потом звезда. Что дальше?', 'Two hearts, then a star. What comes next?',
    'Снова очередь звезды.', 'It is the star’s turn again.'),
  seq(7, 3, [
    { shape: 'square', color: PURPLE, size: 'lg' },
    { shape: 'square', color: PURPLE, size: 'sm' },
    { shape: 'square', color: PURPLE, size: 'lg' },
    { shape: 'square', color: PURPLE, size: 'sm' },
  ], [
    shape('a', 'square', PURPLE, { size: 'lg' }),
    shape('b', 'square', PURPLE, { size: 'sm' }),
    shape('c', 'circle', PURPLE, { size: 'lg' }),
  ], 'a', 'Большой, маленький, большой, маленький… Что дальше?', 'Big, small, big, small… What comes next?',
    'Дальше большой.', 'A big one comes next.'),
  seq(8, 3, [
    { shape: 'triangle', color: RED }, { shape: 'triangle', color: YELLOW }, { shape: 'triangle', color: GREEN },
  ], [
    shape('a', 'triangle', BLUE), shape('b', 'triangle', RED), shape('c', 'circle', BLUE),
  ], 'a', 'Цвета как радуга: красный, жёлтый, зелёный…', 'Colors like a rainbow: red, yellow, green…',
    'Дальше синий.', 'Blue comes next.'),
  seq(9, 4, [
    { shape: 'triangle', color: ORANGE },
    { shape: 'triangle', color: ORANGE, turn: 90 },
    { shape: 'triangle', color: ORANGE, turn: 180 },
    { shape: 'triangle', color: ORANGE, turn: 270 },
  ], [
    shape('a', 'triangle', ORANGE, { turn: 0 }),
    shape('b', 'square', ORANGE),
    shape('c', 'triangle', BLUE, { turn: 90 }),
  ], 'a', 'Треугольник крутится. Какой поворот дальше?', 'The triangle is turning. Which turn comes next?',
    'Он вернётся носом вверх.', 'It comes back pointing up.'),
  seq(10, 4, [
    { shape: 'circle', color: BLUE, count: 1 },
    { shape: 'square', color: RED, count: 1 },
    { shape: 'circle', color: BLUE, count: 2 },
    { shape: 'square', color: RED, count: 2 },
    { shape: 'circle', color: BLUE, count: 3 },
  ], [
    shape('a', 'square', RED, { count: 3 }),
    shape('b', 'circle', BLUE, { count: 4 }),
    shape('c', 'square', RED, { count: 1 }),
  ], 'a', 'Круги и квадраты по очереди, и их всё больше. Что дальше?', 'Circles and squares take turns, and there are more each time. What is next?',
    'После трёх кругов будут три квадрата.', 'After three circles come three squares.'),

  who(1, 1, ['boxy', 'pip'], 'pip',
    'Коробок — это коробка. Пип — жёлтая птичка. Коробок в доме. Пип на дереве. Кто на дереве?',
    'Boxy is the box. Pip is the yellow bird. Boxy is in the house. Pip is in the tree. Who is in the tree?',
    'На дереве птичка. Это Пип.', 'The bird is in the tree. That is Pip.'),
  who(2, 1, ['luna', 'drop'], 'luna',
    'Луна — фиолетовая кошка. Капля — синяя капелька. Луна под столом. Капля на стуле. Кто под столом?',
    'Luna is the purple cat. Drop is the blue drop. Luna is under the table. Drop is on the chair. Who is under the table?',
    'Под столом кошка Луна.', 'Luna the cat is under the table.'),
  who(3, 1, ['pip', 'shel'], 'pip',
    'Пип — птичка. Шел — черепаха. Пип в небе. Шел на камне. Кто в небе?',
    'Pip is the bird. Shel is the turtle. Pip is in the sky. Shel is on a rock. Who is in the sky?',
    'В небе летает Пип.', 'Pip is flying in the sky.'),
  who(4, 2, ['boxy', 'luna', 'pip'], 'luna',
    'Коробок на ковре. Луна в коробке. Пип на окне. Кто в коробке?',
    'Boxy is on the rug. Luna is in the box. Pip is at the window. Who is in the box?',
    'В коробке сидит Луна.', 'Luna is sitting in the box.'),
  who(5, 2, ['drop', 'shel', 'boxy'], 'shel',
    'Капля в ванне. Шел в саду. Коробок на кухне. Кто в саду?',
    'Drop is in the bath. Shel is in the garden. Boxy is in the kitchen. Who is in the garden?',
    'В саду черепаха Шел.', 'Shel the turtle is in the garden.'),
  who(6, 2, ['pip', 'luna', 'drop'], 'pip',
    'Пип слева, Луна справа, Капля посередине. Кто слева?',
    'Pip is on the left, Luna is on the right, Drop is in the middle. Who is on the left?',
    'Слева птичка Пип.', 'Pip the bird is on the left.'),
  who(7, 3, ['boxy', 'pip', 'luna'], 'pip',
    'Коробок не на крыше. Пип на крыше. Луна под крышей. Кто на крыше?',
    'Boxy is not on the roof. Pip is on the roof. Luna is under the roof. Who is on the roof?',
    'На крыше Пип.', 'Pip is on the roof.'),
  who(8, 3, ['boxy', 'luna', 'shel'], 'shel',
    'Коробок в доме. Луна тоже в доме. Шел на реке. Кто на реке?',
    'Boxy is in the house. Luna is in the house too. Shel is on the river. Who is on the river?',
    'На реке Шел.', 'Shel is on the river.'),
  who(9, 3, ['boxy', 'pip', 'drop'], 'boxy',
    'У Коробка мяч. У Пипа звезда. У Капли цветок. У кого мяч?',
    'Boxy has a ball. Pip has a star. Drop has a flower. Who has the ball?',
    'Мяч у Коробка.', 'Boxy has the ball.'),
  who(10, 4, ['pip', 'boxy', 'luna'], 'pip',
    'Пип выше Коробка. Коробок выше Луны. Кто выше всех?',
    'Pip is higher than Boxy. Boxy is higher than Luna. Who is the highest?',
    'Выше всех Пип.', 'Pip is the highest.'),
  who(11, 4, ['drop', 'shel', 'luna'], 'drop',
    'Капля мокрая, она в ванне. Шел сухой, он на ковре. Луна на окне. Кто мокрый?',
    'Drop is wet, in the bath. Shel is dry, on the rug. Luna is at the window. Who is wet?',
    'Мокрая Капля.', 'Drop is wet.'),
  who(12, 4, ['pip', 'boxy', 'luna'], 'pip',
    'Пип прилетел первым. Коробок пришёл вторым. Луна пришла третьей. Кто первый?',
    'Pip arrived first. Boxy arrived second. Luna arrived third. Who was first?',
    'Первым был Пип.', 'Pip was first.'),

  shadow(1, 1, 'cat', ['cat', 'fish', 'house'], 'У кота острые ушки.', 'The cat has pointy ears.'),
  shadow(2, 1, 'fish', ['fish', 'ball', 'car'], 'У рыбки хвост и плавники.', 'The fish has a tail and fins.'),
  shadow(3, 1, 'house', ['house', 'rocket', 'hat'], 'У дома крыша треугольником.', 'The house has a triangle roof.'),
  shadow(4, 2, 'elephant', ['elephant', 'bear', 'mouse'], 'Длинный хобот.', 'A long trunk.'),
  shadow(5, 2, 'duck', ['duck', 'bird', 'frog'], 'У утки широкий клюв.', 'The duck has a wide bill.'),
  shadow(6, 2, 'rocket', ['rocket', 'house', 'star'], 'Ракета узкая и с огоньком.', 'The rocket is tall, with a flame.'),
  shadow(7, 3, 'butterfly', ['butterfly', 'bee', 'bird'], 'Четыре больших крыла.', 'Four big wings.'),
  shadow(8, 3, 'car', ['car', 'train', 'hat'], 'Два колеса и окна, это машина сбоку.', 'Two wheels and windows: a car from the side.'),
  shadow(9, 4, 'fox', ['fox', 'cat', 'dog'], 'Острые ушки и белые щёки.', 'Pointy ears and white cheeks.'),
  shadow(10, 4, 'whale', ['whale', 'fish', 'boat'], 'Большой и толстый, с фонтанчиком.', 'Big and round, with a spout.'),

  maze(1, 1, ['#####', '#S  #', '# # #', '#  E#', '#####']),
  maze(2, 1, ['######', '#S   #', '### ##', '#    #', '# ####', '#   E#', '######']),
  maze(3, 2, ['#######', '#S#   #', '# # # #', '#   # #', '### # #', '#    E#', '#######']),
  maze(4, 2, ['#######', '#S   ##', '# ### #', '# #   #', '# # ###', '#    E#', '#######']),
  maze(5, 3, ['########', '#S     #', '# #### #', '# #    #', '# # ## #', '#   #  #', '### ##E#', '########']),
  maze(6, 3, ['########', '#S##   #', '#   #  #', '### # ##', '#   #  #', '# #### #', '#     E#', '########']),
  maze(7, 4, ['#########', '#S#     #', '# # ### #', '#   #   #', '### ### #', '#     # #', '# ##### #', '#      E#', '#########']),
  maze(8, 4, ['#########', '#S     ##', '# ##### #', '#     # #', '### # # #', '#   #   #', '# # ### #', '# #    E#', '#########']),
];
