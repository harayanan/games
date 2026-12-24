// games/secretrule.js — Secret Rule: find a hidden rule by testing examples, the way scientists test ideas.
// Mode A: the iPad holds a rule about three numbers and judges every test.
// Mode B: a person is the Rule Maker and judges tests aloud; the iPad keeps the tally and the time.
(function () {
  'use strict';
  const andList = (a) => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const r = (a, b) => a + TD.rand(b - a + 1);
  const any3 = () => [r(0, 100), r(0, 100), r(0, 100)];
  const distinct3 = (lo, hi) => { const s = new Set(); while (s.size < 3) s.add(r(lo, hi)); return [...s]; };
  const up3 = () => distinct3(0, 100).sort((x, y) => x - y);
  const ev = (n) => n % 2 === 0;
  const sample = (test, mk) => { for (let i = 0; i < 20000; i++) { const t = (mk || any3)(); if (test(...t)) return t; } return null; };
  const three = (f) => [f(), f(), f()];

  // Each rule: test(a,b,c) judges a set; gen() makes a random set that fits; ex = example sets shown at the start.
  const RULES = [
    // ---------- easy ----------
    { id: 'even', lv: 'easy', text: 'All three numbers are even.', test: (a, b, c) => ev(a) && ev(b) && ev(c), gen: () => three(() => 2 * r(0, 50)), ex: [[4, 8, 2], [10, 6, 30], [2, 4, 6]] },
    { id: 'odd', lv: 'easy', text: 'All three numbers are odd.', test: (a, b, c) => !ev(a) && !ev(b) && !ev(c), gen: () => three(() => 2 * r(0, 49) + 1), ex: [[3, 7, 1], [5, 9, 11], [1, 3, 5]] },
    { id: 'up', lv: 'easy', text: 'Each number is bigger than the one before.', test: (a, b, c) => a < b && b < c, gen: up3, ex: [[2, 4, 6], [1, 5, 20]] },
    { id: 'down', lv: 'easy', text: 'Each number is smaller than the one before.', test: (a, b, c) => a > b && b > c, gen: () => up3().reverse(), ex: [[9, 5, 2], [30, 20, 10]] },
    { id: 'same', lv: 'easy', text: 'All three numbers are the same.', test: (a, b, c) => a === b && b === c, gen: () => { const v = r(0, 100); return [v, v, v]; }, ex: [[7, 7, 7], [3, 3, 3]] },
    { id: 'under20', lv: 'easy', text: 'All three numbers are less than 20.', test: (a, b, c) => a < 20 && b < 20 && c < 20, gen: () => three(() => r(0, 19)), ex: [[3, 12, 8], [15, 1, 9]] },
    { id: 'has5', lv: 'easy', text: 'At least one of the numbers is 5.', test: (a, b, c) => a === 5 || b === 5 || c === 5, gen: () => { const t = any3(); t[r(0, 2)] = 5; return t; }, ex: [[5, 8, 2], [1, 5, 9]] },
    { id: 'diff', lv: 'easy', text: 'All three numbers are different.', test: (a, b, c) => a !== b && b !== c && a !== c, gen: () => distinct3(0, 100), ex: [[3, 8, 1], [12, 40, 7]] },
    { id: 'sum10', lv: 'easy', text: 'The three numbers add up to 10.', test: (a, b, c) => a + b + c === 10, gen: () => { const a = r(0, 10), b = r(0, 10 - a); return TD.shuffle([a, b, 10 - a - b]); }, ex: [[2, 3, 5], [1, 1, 8], [4, 4, 2]] },
    { id: 'tens', lv: 'easy', text: 'All three numbers end in 0.', test: (a, b, c) => a % 10 === 0 && b % 10 === 0 && c % 10 === 0, gen: () => three(() => 10 * r(0, 10)), ex: [[10, 30, 20], [50, 40, 90]] },
    { id: 'over50', lv: 'easy', text: 'All three numbers are bigger than 50.', test: (a, b, c) => a > 50 && b > 50 && c > 50, gen: () => three(() => r(51, 100)), ex: [[60, 75, 52], [99, 80, 61]] },
    { id: 'firstbig', lv: 'easy', text: 'The first number is the biggest.', test: (a, b, c) => a > b && a > c, gen: () => { const a = r(2, 100); return [a, r(0, a - 1), r(0, a - 1)]; }, ex: [[9, 3, 5], [50, 10, 40]] },
    { id: 'firstunder10', lv: 'easy', text: 'The first number is less than 10.', test: (a) => a < 10, gen: () => [r(0, 9), r(0, 100), r(0, 100)], ex: [[3, 50, 80], [7, 7, 7]] },
    { id: 'oneevenplus', lv: 'easy', text: 'At least one of the numbers is even.', test: (a, b, c) => ev(a) || ev(b) || ev(c), gen: () => { const t = any3(); t[r(0, 2)] = 2 * r(0, 50); return t; }, ex: [[3, 4, 5], [2, 9, 7]] },
    { id: 'sumunder20', lv: 'easy', text: 'The three numbers add up to less than 20.', test: (a, b, c) => a + b + c < 20, gen: () => three(() => r(0, 6)), ex: [[2, 3, 4], [10, 1, 5]] },
    // ---------- medium ----------
    { id: 'midbig', lv: 'medium', text: 'The middle number is the biggest.', test: (a, b, c) => b > a && b > c, gen: () => { const b = r(2, 100); return [r(0, b - 1), b, r(0, b - 1)]; }, ex: [[3, 9, 2], [10, 40, 20]] },
    { id: 'midsmall', lv: 'medium', text: 'The middle number is the smallest.', test: (a, b, c) => b < a && b < c, gen: () => { const b = r(0, 98); return [r(b + 1, 100), b, r(b + 1, 100)]; }, ex: [[8, 1, 6], [30, 10, 25]] },
    { id: 'addup', lv: 'medium', text: 'The first two numbers add up to the third.', test: (a, b, c) => a + b === c, gen: () => { const a = r(0, 50), b = r(0, 50); return [a, b, a + b]; }, ex: [[2, 3, 5], [10, 4, 14]] },
    { id: 'step', lv: 'medium', text: 'The numbers go up by the same step each time.', test: (a, b, c) => a < b && b - a === c - b, gen: () => { const a = r(0, 90), s = r(1, Math.floor((100 - a) / 2)); return [a, a + s, a + 2 * s]; }, ex: [[2, 4, 6], [5, 10, 15], [1, 4, 7]] },
    { id: 'above50', lv: 'medium', text: 'At least one number is bigger than 50.', test: (a, b, c) => a > 50 || b > 50 || c > 50, gen: () => { const t = any3(); t[r(0, 2)] = r(51, 100); return t; }, ex: [[3, 60, 8], [70, 2, 1]] },
    { id: 'lastdigit', lv: 'medium', text: 'All three numbers end in the same digit.', test: (a, b, c) => a % 10 === b % 10 && b % 10 === c % 10, gen: () => { const d = r(0, 9); return three(() => 10 * r(0, 9) + d); }, ex: [[3, 13, 23], [7, 27, 57]] },
    { id: 'twosame', lv: 'medium', text: 'Exactly two of the numbers are the same.', test: (a, b, c) => (a === b) + (b === c) + (a === c) === 1, gen: () => { const v = r(0, 100); let w = r(0, 100); while (w === v) w = r(0, 100); return TD.shuffle([v, v, w]); }, ex: [[4, 4, 9], [12, 3, 12]] },
    { id: 'sumeven', lv: 'medium', text: 'The three numbers add up to an even number.', test: (a, b, c) => ev(a + b + c), gen: null, ex: [[2, 4, 6], [3, 5, 8]] },
    { id: 'firstlast', lv: 'medium', text: 'The first and last numbers are the same.', test: (a, b, c) => a === c, gen: () => { const a = r(0, 100); return [a, r(0, 100), a]; }, ex: [[5, 9, 5], [20, 3, 20]] },
    { id: 'single', lv: 'medium', text: 'All three numbers are less than 10.', test: (a, b, c) => a < 10 && b < 10 && c < 10, gen: () => three(() => r(0, 9)), ex: [[2, 7, 4], [9, 1, 5]] },
    { id: 'lastbig', lv: 'medium', text: 'The last number is the biggest.', test: (a, b, c) => c > a && c > b, gen: () => { const c = r(2, 100); return [r(0, c - 1), r(0, c - 1), c]; }, ex: [[2, 4, 6], [5, 1, 9]] },
    { id: 'times3', lv: 'medium', text: 'All three numbers are in the 3 times table (0 counts too).', test: (a, b, c) => a % 3 === 0 && b % 3 === 0 && c % 3 === 0, gen: () => three(() => 3 * r(0, 33)), ex: [[3, 6, 9], [12, 30, 21]] },
    { id: 'over100', lv: 'medium', text: 'The three numbers add up to more than 100.', test: (a, b, c) => a + b + c > 100, gen: null, ex: [[50, 40, 30], [90, 5, 10]] },
    { id: 'firstsmall', lv: 'medium', text: 'The first number is the smallest.', test: (a, b, c) => a < b && a < c, gen: () => { const a = r(0, 98); return [a, r(a + 1, 100), r(a + 1, 100)]; }, ex: [[1, 5, 3], [10, 40, 20]] },
    { id: 'twoeven', lv: 'medium', text: 'Exactly two of the numbers are even.', test: (a, b, c) => ev(a) + ev(b) + ev(c) === 2, gen: null, ex: [[2, 4, 7], [3, 8, 10]] },
    { id: 'teens', lv: 'medium', text: 'All three numbers are from 10 to 20 (10 and 20 count too).', test: (a, b, c) => [a, b, c].every((x) => x >= 10 && x <= 20), gen: () => three(() => r(10, 20)), ex: [[12, 15, 19], [10, 20, 11]] },
    // ---------- hard ----------
    { id: 'double', lv: 'hard', text: 'Each number is double the one before.', test: (a, b, c) => b === 2 * a && c === 2 * b, gen: () => { const a = r(1, 25); return [a, 2 * a, 4 * a]; }, ex: [[2, 4, 8], [3, 6, 12], [5, 10, 20]] },
    { id: 'second2x', lv: 'hard', text: 'The second number is double the first. The third can be anything.', test: (a, b) => b === 2 * a, gen: () => { const a = r(0, 50); return [a, 2 * a, r(0, 100)]; }, ex: [[2, 4, 6], [5, 10, 1]] },
    { id: 'close', lv: 'hard', text: 'The biggest and the smallest number are less than 10 apart.', test: (a, b, c) => Math.max(a, b, c) - Math.min(a, b, c) < 10, gen: () => { const lo = r(0, 91); return three(() => r(lo, lo + 9)); }, ex: [[2, 4, 6], [30, 35, 31]] },
    { id: 'oneeven', lv: 'hard', text: 'Exactly one of the numbers is even.', test: (a, b, c) => ev(a) + ev(b) + ev(c) === 1, gen: null, ex: [[2, 5, 7], [3, 9, 10]] },
    { id: 'alt', lv: 'hard', text: 'The numbers switch between odd and even.', test: (a, b, c) => ev(a) !== ev(b) && ev(b) !== ev(c), gen: null, ex: [[3, 4, 7], [2, 9, 4], [1, 2, 3]] },
    { id: 'sumend0', lv: 'hard', text: 'The three numbers add up to a number that ends in 0.', test: (a, b, c) => (a + b + c) % 10 === 0, gen: null, ex: [[2, 3, 5], [20, 15, 5]] },
    { id: 'has5x', lv: 'hard', text: 'At least one number is in the 5 times table (0 counts too).', test: (a, b, c) => a % 5 === 0 || b % 5 === 0 || c % 5 === 0, gen: () => { const t = any3(); t[r(0, 2)] = 5 * r(0, 20); return t; }, ex: [[5, 8, 2], [3, 20, 7]] },
    { id: 'notup', lv: 'hard', text: 'Anything except numbers that go up.', test: (a, b, c) => !(a < b && b < c), gen: null, ex: [[6, 4, 2], [5, 5, 5]] },
    { id: 'lastmore', lv: 'hard', text: 'The last number is bigger than the first.', test: (a, b, c) => c > a, gen: null, ex: [[2, 4, 6], [3, 1, 9]] },
    { id: 'between', lv: 'hard', text: 'The middle number is between the other two.', test: (a, b, c) => (a < b && b < c) || (a > b && b > c), gen: null, ex: [[2, 4, 6], [9, 5, 1]] },
    { id: 'digits', lv: 'hard', text: 'All three numbers have the same number of digits.', test: (a, b, c) => String(a).length === String(b).length && String(b).length === String(c).length, gen: () => { const two = TD.rand(2); return three(() => (two ? r(10, 99) : r(0, 9))); }, ex: [[12, 45, 99], [3, 7, 1]] },
    { id: 'halfway', lv: 'hard', text: 'The middle number is exactly half way between the first and the last.', test: (a, b, c) => a + c === 2 * b, gen: () => { const b = r(0, 100), d = r(0, Math.min(b, 100 - b)); return TD.rand(2) ? [b - d, b, b + d] : [b + d, b, b - d]; }, ex: [[2, 4, 6], [10, 7, 4], [5, 5, 5]] },
    { id: 'lastsum', lv: 'hard', text: 'The last number is bigger than the first two added together.', test: (a, b, c) => c > a + b, gen: () => { const a = r(0, 40), b = r(0, 40); return [a, b, r(a + b + 1, 100)]; }, ex: [[2, 3, 9], [10, 5, 40]] },
    { id: 'oneunder10', lv: 'hard', text: 'Exactly one of the numbers is less than 10.', test: (a, b, c) => (a < 10) + (b < 10) + (c < 10) === 1, gen: null, ex: [[5, 20, 30], [12, 3, 45]] },
    { id: 'no5', lv: 'hard', text: 'None of the numbers has the digit 5 in it.', test: (a, b, c) => !/5/.test([a, b, c].join(' ')), gen: null, ex: [[2, 4, 6], [10, 30, 99]] },
    { id: 'any', lv: 'hard', text: 'Every set fits. There is no rule at all.', test: () => true, gen: any3, ex: [[2, 4, 6]] },
  ];
  RULES.forEach((x) => { if (!x.gen) { const t = x.test; x.gen = () => sample(t); } });

  // Mode B idea cards for a human Rule Maker.
  const IDEAS = [
    // numbers
    ['num', 'Numbers with a 7 in them.', '7, 17, 70, 27', '8, 16, 50'],
    ['num', 'Numbers in the 5 times table.', '5, 10, 35', '4, 12, 21'],
    ['num', 'Numbers less than 20.', '3, 11, 19', '20, 45, 100'],
    ['num', 'Two-digit numbers where both digits are the same.', '11, 22, 77', '12, 7, 30'],
    ['num', 'Even numbers.', '2, 8, 30', '3, 15, 27'],
    ['num', 'Numbers bigger than 50.', '51, 80, 99', '7, 50, 33'],
    ['num', 'Numbers whose digits add up to 10.', '19, 28, 55, 73', '12, 30, 9'],
    ['num', 'Odd numbers less than 30.', '1, 15, 29', '31, 4, 20'],
    ['num', 'Numbers in the 3 times table.', '3, 12, 27', '4, 10, 25'],
    ['num', 'Numbers with exactly two digits.', '10, 47, 99', '7, 100, 3'],
    ['num', 'Numbers bigger than 20 and smaller than 30.', '21, 25, 29', '19, 30, 50'],
    ['num', 'Numbers that end in 9.', '9, 19, 49', '8, 90, 91'],
    ['num', 'Square numbers: a number times itself.', '1, 4, 9, 16, 25', '2, 8, 15'],
    ['num', 'Two-digit numbers whose tens digit is bigger than the ones digit.', '31, 52, 90', '13, 25, 77'],
    ['num', 'Numbers with a 1 in them.', '1, 10, 21, 41', '2, 35, 99'],
    ['num', 'The "teen" numbers.', '13, 15, 19', '12, 20, 31'],
    ['num', 'Numbers in the 4 times table.', '4, 16, 40', '6, 10, 18'],
    // words and things
    ['word', 'Words with a double letter.', 'book, apple, tree, balloon', 'cat, dog, train'],
    ['word', 'Words that start and end with the same letter.', 'appa, kayak, tent, eye', 'cat, train, moon'],
    ['word', 'Words with exactly four letters.', 'frog, lamp, door', 'cat, apple, sun'],
    ['word', 'Words that start with a vowel (a, e, i, o or u).', 'apple, egg, ink, owl', 'train, sun, bed'],
    ['word', 'Words with the letter Z in them.', 'zoo, pizza, zebra, lazy', 'cat, tree, moon'],
    ['word', 'Words whose letters are in alphabet order.', 'art, box, dirt, ant', 'cat, dog, zoo'],
    ['word', 'Words with exactly three letters.', 'cat, sun, egg', 'tree, moon, apple'],
    ['word', 'Words that end in Y.', 'happy, sky, toy', 'cat, yes, yellow'],
    ['word', 'Words with no letter E.', 'cat, sun, train', 'tree, egg, apple'],
    ['word', 'Words that rhyme with cat.', 'hat, bat, mat', 'cut, cap, dog'],
    ['word', 'Words with "an" hiding inside them.', 'ant, banana, plant', 'cat, nap, dog'],
    ['word', 'Words that start with S.', 'sun, snake, sock', 'bus, cat, ice'],
    ['word', 'Words with two vowels next to each other.', 'boat, rain, moon, tree', 'cat, lemon, sun'],
    ['word', 'Words with more than six letters.', 'elephant, giraffe, holiday', 'cat, train, mango'],
    ['word', 'Words spelled the same backwards.', 'noon, level, wow, kayak', 'note, lever, cow'],
    ['thing', 'Things you can eat.', 'rice, mango, bread', 'shoe, cloud, pencil'],
    ['thing', 'Things that are smaller than a shoe.', 'coin, pencil, ant, key', 'car, bed, giraffe'],
    ['thing', 'Things you would find in a kitchen.', 'spoon, kettle, onion', 'tiger, bicycle, tent'],
    ['thing', 'Animals with four legs.', 'dog, horse, lion', 'bird, snake, spider'],
    ['thing', 'Things that are usually red.', 'strawberry, tomato, ladybird', 'banana, grass, sky'],
    ['thing', 'Things that are alive.', 'tree, cat, mushroom', 'rock, chair, cloud'],
    ['thing', 'Things that can fly.', 'bird, plane, kite, bee', 'car, dog, chair'],
    ['thing', 'Things that are cold.', 'ice, snow, ice cream', 'soup, the sun, toast'],
    ['thing', 'Things that are round.', 'ball, orange, coin, wheel', 'book, door, pencil'],
    ['thing', 'Things you wear.', 'hat, sock, scarf', 'cup, tree, spoon'],
    ['thing', 'Things you find in the sea.', 'fish, crab, seaweed', 'cat, train, carrot'],
    ['thing', 'Things that are bigger than a car.', 'house, whale, train', 'cat, shoe, bicycle'],
    ['thing', 'Things that need electricity.', 'lamp, fridge, phone', 'book, spoon, tree'],
    ['thing', 'Animals with no legs.', 'snake, fish, worm', 'cat, ant, bird'],
    ['thing', 'Things that are soft.', 'pillow, teddy bear, wool', 'rock, spoon, brick'],
    ['thing', 'Things that come from plants.', 'apple, paper, cotton, wood', 'egg, stone, milk'],
    ['thing', 'Food that grows on trees.', 'apple, mango, coconut, dates', 'carrot, potato, rice'],
    // drawings
    ['draw', 'Drawings with no curved lines.', 'a star, a triangle, a house made of straight lines', 'a circle, a smiley face, a cloud'],
    ['draw', 'Drawings that touch the edge of the paper.', 'a line from side to side, a tree that reaches the top', 'a small circle in the middle'],
    ['draw', 'Drawings made without lifting the pencil.', 'a zigzag, a spiral, a square drawn in one go', 'a face with separate eyes, two dots'],
    ['draw', 'Drawings with a dot in them.', 'a face with dot eyes, a ladybird, the letter i', 'a square, a wavy line'],
    ['draw', 'Drawings with at least one circle.', 'a sun, a wheel, a face', 'a triangle, a zigzag'],
    ['draw', 'Drawings with something coloured in solid.', 'a black cat, a filled-in heart', 'the outline of a star'],
    ['draw', 'Drawings that are taller than they are wide.', 'a tall tree, a giraffe, a rocket', 'a car, a snake lying flat'],
    ['draw', 'Drawings on the left half of the paper.', 'anything drawn on the left side', 'anything drawn on the right side'],
    ['draw', 'Drawings made of exactly three straight lines.', 'a triangle, a letter H, a letter N', 'a square, a circle, a letter E'],
    ['draw', 'Drawings that are the same on both sides (symmetrical).', 'a heart, a face, a butterfly', 'a letter R, a hand pointing left'],
    ['draw', 'Drawings where a line crosses over itself.', 'a figure 8, a letter X, a star drawn in one go', 'a circle, a letter C, a square'],
    ['draw', 'Drawings smaller than a coin.', 'a tiny dot, a little star', 'a big circle, a tree across the page'],
    ['draw', 'Drawings with at least one corner.', 'a square, a triangle, a letter L', 'a circle, an oval, a wavy line'],
    ['draw', 'Drawings made only from circles.', 'a snowman, a bunch of grapes, a target', 'a house, a star, a smiley face'],
    ['draw', 'Drawings with something inside a shape.', 'a face, a house with a window, a target', 'a plain circle, a single line'],
    ['draw', 'Drawings with an even number of straight lines.', 'a square (4), a cross (2), a letter E (4)', 'a triangle (3), a letter H (3), one line'],
    // rules about the train and the trip: one of these is always dealt, so the Rule Maker can use what is around her
    ['train', 'Things you can see in this carriage.', 'a seat, a window, a bag', 'a camel, the sea, a bed'],
    ['train', 'Things outside the window that are moving.', 'a car, a bird, a tractor', 'a house, a rock, a station'],
    ['train', 'Things on the train made of metal.', 'the door handle, the rails, a coin', 'a seat cushion, a ticket, a bag'],
    ['train', 'Station names with more than six letters.', 'Casablanca, Marrakech, Kenitra', 'Fes, Rabat, Asilah'],
    ['train', 'Things you would pack for a train trip.', 'a book, water, a sandwich', 'a sofa, a fridge, a horse'],
    ['train', 'Things that make a sound on a train.', 'the doors, the brakes, an announcement', 'a window, a ticket, a seat'],
    ['train', 'Things outside the window that are green.', 'a field, a tree, a cactus', 'the sky, a road, a white house'],
    ['train', 'Things on the train that you can open.', 'a door, a bag, a bottle', 'a seat, the floor, a light'],
  ].map(([type, text, yes, no]) => ({ type, text, yes, no }));
  const TYPES = { num: ['🔢', 'Numbers', '#2a6f97'], word: ['🔤', 'Words', '#2a9d8f'], thing: ['🧺', 'Things', '#d07a12'], draw: ['✏️', 'Drawings', '#7b5ea7'], train: ['🚆', 'On this train', '#1f4e5f'] };
  const DEALT = ['num', 'word', 'thing', 'draw']; // three of these, plus one train card

  const clamp = (n) => Math.max(0, Math.min(100, n));
  function mutate(t) {
    const x = t.slice(), i = TD.rand(3), k = TD.rand(5);
    if (k === 0) x[i] = r(0, 100);
    else if (k === 1) x[i] = clamp(x[i] + (TD.rand(2) ? 1 : -1) * r(1, 6));
    else if (k === 2) { const j = (i + 1) % 3; [x[i], x[j]] = [x[j], x[i]]; }
    else if (k === 3) x.reverse();
    else x[i] = x[i] >= 100 ? 99 : x[i] + 1;
    return x;
  }
  const sameSet = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  // Four sets to predict: two that fit and two near misses that don't (when the rule allows a miss).
  function challenge(rule) {
    const fits = [rule.gen(), rule.gen()];
    const miss = [];
    for (let tries = 0; miss.length < 2 && tries < 600; tries++) {
      const t = mutate(tries < 400 ? rule.gen() : any3());
      if (!rule.test(...t) && !miss.some((m) => sameSet(m, t))) miss.push(t);
    }
    while (miss.length < 2) miss.push(rule.gen());
    return TD.shuffle(fits.concat(miss)).map((t) => ({ t, fit: rule.test(...t) }));
  }

  const LEVELS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']];
  const fmtSet = (t) => t.join(' · ');

  // ---------- rules manual diagram ----------
  const tileSvg = (x, y, n, w) => `<g><rect x="${x}" y="${y + 2}" width="${w}" height="30" rx="7" fill="#c9b994"/><rect x="${x}" y="${y}" width="${w}" height="30" rx="7" fill="url(#rdsr-g)" stroke="#b9a77c"/><text x="${x + w / 2}" y="${y + 21}" text-anchor="middle" font-size="15" font-weight="800" fill="#23303a">${n}</text></g>`;
  const logRow = (y, set, ok, note, col) => set.map((n, i) => tileSvg(14 + i * 40, y, n, 34)).join('') +
    `<circle cx="150" cy="${y + 15}" r="12" fill="${ok ? '#2a9d8f' : '#e4572e'}"/><text x="150" y="${y + 20}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${ok ? '✓' : '✗'}</text>` +
    `<text x="172" y="${y + 19}" font-size="12" font-weight="700" fill="${col || '#23303a'}">${note}</text>`;
  const DIAGRAM = `<svg class="rd-secretrule" style="display:block;width:100%;max-width:380px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 360 200" role="img" aria-label="Example test log: 2 4 6 fits, 6 4 2 does not, 1 2 50 fits">
    <defs><linearGradient id="rdsr-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#efe3c8"/></linearGradient></defs>
    <text x="14" y="20" font-size="12" font-weight="800" fill="#66707a">THE IPAD SHOWS</text>
    ${logRow(28, [2, 4, 6], true, 'The example. It fits.')}
    <text x="14" y="84" font-size="12" font-weight="800" fill="#66707a">YOUR TESTS</text>
    ${logRow(92, [6, 4, 2], false, 'So order matters.')}
    ${logRow(130, [1, 2, 50], true, 'Not "add 2" then.')}
    ${logRow(168, [3, 9, 70], true, 'Maybe "going up"?')}
  </svg>`;

  const COACH = [
    'What is your idea right now? Say it out loud.',
    'Before you test: what do you predict, and why?',
    'Which set would get ❌ if your idea is right? Test that one.',
    'What do all the ✅ sets have in common?',
    'Is there a ❌ set that is almost the same as a ✅ set? What is different?',
    'Could a simpler rule explain every ✅ so far?',
    'Does the order of the numbers matter? How could you find out?',
  ];

  TD.register({
    id: 'secretrule',
    title: 'Secret Rule',
    icon: '🧪',
    kind: 'table',
    players: '2–3',
    time: '20 min',
    blurb: 'Someone has a hidden rule. Test examples like a scientist until you work it out.',
    rules: `
      <h3>Goal</h3>
      <p class="goal">Find the secret <b>rule</b>: a pattern some things fit and others don't.</p>
      <h3>What you need</h3>
      <p>The iPad. Paper and a pencil help. At the start, choose who has the rule: the iPad or a person.</p>
      <h3>When the iPad has the rule</h3>
      <ol>
        <li>Look at the example. These three numbers fit the rule.</li>
        <li>Tap three numbers of your own, from 0 to 100. After a one-digit number, tap <b>Next number</b>.</li>
        <li>Say your idea. Will your numbers fit? Tap <b>I think ✅</b> or <b>I think ❌</b>.</li>
        <li>The iPad says ✅ fits or ❌ doesn't fit. 😮 means a surprise: your idea is wrong somewhere.</li>
        <li>Then the next player has a turn.</li>
      </ol>
      <h3>When a person has the rule</h3>
      <ol>
        <li>Pass the iPad to the <b>Rule Maker</b>. They pick a secret rule.</li>
        <li>Everyone else says a number or a word, or draws something. Write each test on paper.</li>
        <li>The Rule Maker says "fits" or "doesn't fit". They tap ✅ or ❌. Write ✅ or ❌ next to the test.</li>
        <li>Think you know? Say the rule out loud.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">Together: say the rule out loud, then tap <b>Show the rule</b>. Crack it in few tests. Race: get all four right in <b>Check my idea</b> to score 1 point. Person mode: the guesser scores 2, the Rule Maker 1.</p>
      ${DIAGRAM}
      <p class="small">The example is 2, 4, 6. Shakti thinks "add 2". She tests 1, 2, 50 and expects ❌. It gets ✅. A surprise. So the rule is not "add 2". Maybe it is "the numbers go up"?</p>
      <hr style="border:0;border-top:2px solid #e4dccd;margin:20px 0">
      <h3>Tips</h3>
      <ul>
        <li>Try numbers you think will get ❌. They tell you more.</li>
        <li>Surprises are good news. They show you which idea to drop.</li>
        <li>Change one number at a time.</li>
        <li>Try odd ones: 0, 100, or the same number twice.</li>
        <li>Not sure? Tap <b>Check my idea</b>. Say if four sets fit. All four right means you are probably right. It counts as one test.</li>
        <li><b>Show the rule</b> needs two taps, so a slip does not give the rule away.</li>
        <li>Tap 🧢 for a thinking question to ask out loud.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>In Race, choose a <b>Head start</b> player at the start. Their check scores with 3 of 4 right. Everyone else needs all 4. In Together, the child picks the level.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Make a rule about the players: "things Appa would like".</li>
        <li>Try "no guessing until you have three ❌". Does it help?</li>
      </ul>
      <h3>Fun fact</h3>
      <p>In 1960 a scientist, Peter Wason, showed people 2, 4, 6. Most tested only sets they expected to fit. Many said a wrong rule. His rule was just "numbers going up".</p>`,
    skills: ['logic', 'numbers', 'teamwork'],
    coach: COACH,
    debrief: [
      'Which test told you the most? Why that one?',
      'Which surprise taught you the most?',
      'Did anyone have an idea that turned out wrong? Which test showed it?',
      'Was there a rule you were sure about too early?',
      'Rule Makers: what makes a rule fair, not too easy and not impossible?',
      'Scientists try to prove their own ideas wrong. Did you do that today?',
    ],
    _rules: RULES,
    _ideas: IDEAS,
    _challenge: challenge,

    mount(root) {
      // Round 4: a guided first turn, offered once. "👀 Show me how" on the setup screen plays it again.
      // tour.start(steps, next) on the first play screen; tour.part(key, steps, next) on a later screen continues it.
      const tour = (function (id) {
        let card = null, more = null, want = false, offered = false;
        const away = (e) => { if (card && !card.contains(e.target)) drop(); };
        function drop() { if (card) card.remove(); card = null; document.removeEventListener('pointerdown', away, true); }
        function go(steps, next) {
          drop(); more = next || null;
          TD.guide(steps, { id }).then((ok) => { if (!ok) more = null; });
        }
        return {
          start(steps, next) {
            if (want) { want = false; offered = true; setTimeout(() => go(steps, next), 350); return; }
            if (offered || TD.guideSeen(id)) return;
            offered = true;
            card = TD.offerGuide(id, () => go(steps, next)) || null;
            if (card) setTimeout(() => document.addEventListener('pointerdown', away, true), 0);
          },
          part(key, steps, next) {
            if (more !== key) return;
            more = null;
            // Start only if the screen is still showing the first target (a quick tap may have moved on).
            setTimeout(() => { const t = steps[0].target; if (typeof t === 'function' ? t() : document.querySelector(t)) go(steps, next); }, 600);
          },
          button(onStart) {
            return TD.h('div', { class: 'row center mt' }, TD.h('button', { class: 'btn ghost', onclick: () => {
              want = true;
              if (onStart) onStart(); else { const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); }
            } }, '👀 Show me how'));
          },
          stop() { drop(); more = null; want = false; const s = document.querySelector('.td-guide-skip'); if (s) s.click(); },
        };
      })('secretrule');
      const { h } = TD;
      if (!document.getElementById('css-secretrule')) {
        document.head.appendChild(h('style', { id: 'css-secretrule' }, `
.game-secretrule .sr-top { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
.game-secretrule .sr-layout { display:grid; gap:14px; }
@media (min-width: 760px) { .game-secretrule .sr-layout { grid-template-columns: 1fr 1fr; align-items:start; } }
.game-secretrule .sr-clue { position:relative; border-radius:20px; padding:14px 16px 16px; color:#fff; text-align:center;
  background: radial-gradient(circle at 20% 0, rgba(255,255,255,.18), transparent 55%), linear-gradient(160deg, #2a6f97, #1f4e5f);
  box-shadow: 0 5px 0 #163a47, 0 10px 18px rgba(20,40,50,.18); animation: sr-deal .35s ease-out; }
.game-secretrule .sr-clue .lbl { font-size:.8rem; font-weight:800; letter-spacing:.08em; text-transform:uppercase; opacity:.85; }
.game-secretrule .sr-tiles { display:flex; gap:10px; justify-content:center; align-items:center; margin-top:8px; }
.game-secretrule .sr-tile { min-width:62px; height:58px; padding:0 8px; border-radius:12px; display:flex; align-items:center; justify-content:center;
  font-size:1.7rem; font-weight:800; color:var(--ink); background:linear-gradient(#fffaf0, #efe3c8); border:2px solid #b9a77c;
  box-shadow:0 4px 0 #c9b994, inset 0 2px 0 rgba(255,255,255,.8); font-variant-numeric: tabular-nums; }
.game-secretrule .sr-badge { width:44px; height:44px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:1.4rem; background:#fff; box-shadow:0 3px 0 rgba(0,0,0,.15); }
.game-secretrule .sr-entry { text-align:center; }
.game-secretrule .sr-slots { display:flex; gap:10px; justify-content:center; margin:8px 0 12px; }
.game-secretrule .sr-slot { min-width:78px; height:66px; border-radius:14px; font-size:1.9rem; font-weight:800; border:3px dashed #c9b994;
  background:#fffdf8; color:var(--ink); font-variant-numeric: tabular-nums; }
.game-secretrule .sr-slot.filled { border-style:solid; background:linear-gradient(#fffaf0, #efe3c8); box-shadow:0 4px 0 #c9b994; }
.game-secretrule .sr-slot.on { border-color: var(--rail); border-style:solid; box-shadow:0 0 0 4px rgba(31,78,95,.18); }
.game-secretrule .sr-pad { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; max-width:330px; margin:0 auto 12px; }
.game-secretrule .sr-pad .btn { min-height:54px; font-size:1.45rem; padding:6px; }
.game-secretrule .sr-pad .btn.k-sm { font-size:1rem; }
.game-secretrule .sr-result { border-radius:18px; padding:12px; display:flex; align-items:center; justify-content:center; gap:12px; font-weight:800; font-size:1.15rem; animation: sr-pop .3s ease-out; }
.game-secretrule .sr-result { flex-wrap:wrap; }
.game-secretrule .sr-result.landing { animation:none; }
.game-secretrule .sr-rtiles { display:flex; gap:6px; }
.game-secretrule .sr-rtiles .sr-tile { min-width:46px; height:42px; font-size:1.25rem; padding:0 6px; box-shadow:0 3px 0 #c9b994; }
.game-secretrule .sr-result.fit { background:#dff3ec; color:#145c41; border:2px solid #8fd1bb; }
.game-secretrule .sr-result.nofit { background:#fde3d8; color:#8a2d0e; border:2px solid #f0a98b; }
.game-secretrule .sr-tip { background:#fff8e3; border:2px dashed #d9b14a; border-radius:16px; padding:10px 14px; font-weight:700; display:flex; gap:10px; align-items:flex-start; }
.game-secretrule .sr-tip .i { font-size:1.4rem; line-height:1.2; }
.game-secretrule .sr-log { max-height: 300px; overflow-y:auto; -webkit-overflow-scrolling:touch; border:2px solid var(--line); border-radius:16px; background:var(--paper); }
.game-secretrule .sr-row { display:flex; align-items:center; gap:10px; padding:7px 12px; border-top:1px solid var(--line); font-weight:800; font-size:1.1rem; }
.game-secretrule .sr-row:first-child { border-top:0; }
.game-secretrule .sr-row.new { animation: sr-pop .35s ease-out; }
.game-secretrule .sr-row .n { flex:1; font-variant-numeric: tabular-nums; letter-spacing:.02em; }
.game-secretrule .sr-row .who { width:14px; height:14px; border-radius:50%; flex:none; }
.game-secretrule .sr-row .k { font-size:.8rem; color:var(--muted); font-weight:700; }
.game-secretrule .sr-row.yes { background:#f2fbf7; }
.game-secretrule .sr-row.no { background:#fff6f2; }
.game-secretrule .sr-actions { display:flex; gap:10px; flex-wrap:wrap; }
.game-secretrule .sr-actions .btn { flex:1; }
.game-secretrule .sr-check .sr-tiles { margin:14px 0; }
.game-secretrule .sr-predict { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.game-secretrule .sr-predict .btn { white-space:nowrap; padding-left:8px; padding-right:8px; }
.game-secretrule .sr-predict .yes { background:#dff3ec; border-color:#2a9d8f; color:#145c41; box-shadow:0 4px 0 #2a9d8f; }
.game-secretrule .sr-predict .no { background:#fde3d8; border-color:#e4572e; color:#8a2d0e; box-shadow:0 4px 0 #e4572e; }
.game-secretrule .sr-pred { font-size:.85rem; padding:2px 8px; border-radius:99px; background:rgba(255,255,255,.7); }
.game-secretrule .sr-pred.surprise { background:#23303a; color:#fff; }
.game-secretrule .sr-feedback { font-weight:800; font-size:1.15rem; margin:8px 0; }
.game-secretrule .sr-rulecard { border-radius:20px; padding:22px 18px; text-align:center; background:linear-gradient(160deg,#fff6dc,#fde7b0); border:3px solid #d9a52a;
  box-shadow:0 6px 0 #b9860f; font-size:1.45rem; font-weight:800; animation: sr-flip .45s ease-out; }
.game-secretrule .sr-rulecard .tag { display:block; font-size:.8rem; letter-spacing:.08em; text-transform:uppercase; color:#8a6400; margin-bottom:6px; }
.game-secretrule .sr-ideas { display:grid; gap:12px; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); }
.game-secretrule .sr-idea { text-align:left; border:0; border-radius:18px; padding:0; overflow:hidden; background:var(--paper); box-shadow:0 5px 0 rgba(0,0,0,.18), 0 8px 16px rgba(0,0,0,.08); animation: sr-deal .35s ease-out both; min-height:44px; }
.game-secretrule .sr-idea:nth-child(2) { animation-delay:.08s; } .game-secretrule .sr-idea:nth-child(3) { animation-delay:.16s; }
.game-secretrule .sr-idea .hd { color:#fff; padding:8px 14px; font-weight:800; font-size:.9rem; letter-spacing:.06em; text-transform:uppercase;
  background-image: repeating-linear-gradient(45deg, rgba(255,255,255,.1) 0 8px, transparent 8px 16px); }
.game-secretrule .sr-idea .bd { padding:12px 14px 14px; }
.game-secretrule .sr-idea .rule { font-size:1.2rem; font-weight:800; margin-bottom:8px; }
.game-secretrule .sr-idea .eg { font-size:.92rem; line-height:1.35; }
.game-secretrule .sr-idea .eg + .eg { margin-top:4px; }
.game-secretrule .sr-tally { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.game-secretrule .sr-tally .btn { min-height:110px; flex-direction:column; font-size:1.2rem; gap:2px; }
.game-secretrule .sr-tally .btn b { font-size:2.4rem; line-height:1; }
.game-secretrule .sr-tally .yes { background:#dff3ec; border-color:#2a9d8f; color:#145c41; box-shadow:0 4px 0 #2a9d8f; }
.game-secretrule .sr-tally .no { background:#fde3d8; border-color:#e4572e; color:#8a2d0e; box-shadow:0 4px 0 #e4572e; }
.game-secretrule .sr-strip { display:flex; flex-wrap:wrap; gap:4px; min-height:30px; justify-content:center; }
.game-secretrule .sr-strip span { font-size:1.15rem; animation: sr-pop .25s ease-out; }
.game-secretrule .sr-results li { padding:6px 0; border-top:1px solid var(--line); list-style:none; }
.game-secretrule .sr-results { padding:0; }
.game-secretrule .sr-pad .k-zero { grid-column: span 2; }
.game-secretrule .sr-pad .k-next { grid-column: 1 / -1; font-size:1.1rem; background:#e7f1f4; border-color:var(--rail); color:var(--rail-dark, #163a47); box-shadow:0 3px 0 var(--rail); }
.game-secretrule .sr-pad .k-next:disabled { opacity:.45; }
.game-secretrule .sr-say { min-height:2.6em; display:flex; align-items:center; justify-content:center; line-height:1.25; }
.game-secretrule .sr-say.hint { color:#8a4b00; font-weight:800; }
.game-secretrule .btn.armed { background:#23303a !important; color:#fff !important; border-color:#23303a !important; box-shadow:0 3px 0 #000 !important; }
.game-secretrule .sr-strip span i { font-style:normal; font-size:.72rem; font-weight:800; color:var(--muted); margin-right:1px; vertical-align:2px; }
.game-secretrule .sr-ptimer .btn.ghost { display:none; }
.game-secretrule .sr-sheet { position:fixed; inset:0; z-index:90; background:rgba(20,30,38,.35); display:flex; align-items:flex-end; justify-content:center; }
.game-secretrule .sr-sheet-in { background:var(--paper); width:min(100%, 640px); border-radius:22px 22px 0 0; padding:18px 18px calc(18px + env(safe-area-inset-bottom)); text-align:center; box-shadow:0 -6px 20px rgba(0,0,0,.18); }
.game-secretrule .sr-sheet-in h2 { margin:0 0 4px; }
@keyframes sr-deal { from { transform:translateY(-24px) rotate(-3deg); opacity:0; } to { transform:none; opacity:1; } }
@keyframes sr-pop { from { transform:scale(.9); opacity:0; } to { transform:none; opacity:1; } }
@keyframes sr-flip { from { transform:perspective(700px) rotateY(80deg); opacity:.2; } to { transform:none; opacity:1; } }
/* iPad landscape: keep the keypad and both predict buttons above the fold */
@media (min-width: 760px) and (max-height: 900px) {
  .game-secretrule .sr-pad { gap:6px; margin-bottom:6px; }
  .game-secretrule .sr-slots { margin:2px 0 6px; }
  .game-secretrule .sr-entry { padding-top:6px; padding-bottom:8px; }
  .game-secretrule .sr-log { max-height:250px; }
  .game-secretrule .sr-say { min-height:1.4em; }
  .game-secretrule .sr-clue .sr-tile { height:42px; }
  .game-secretrule .sr-slot { height:48px; }
  .game-secretrule .sr-pad .btn { min-height:44px; }
  .game-secretrule .sr-predict .btn.big { min-height:46px; }
  .game-secretrule .sr-clue { padding:6px 14px 8px; }
  .game-secretrule .sr-clue .sr-tiles { margin-top:2px; }
}
@media (prefers-reduced-motion: reduce) { .game-secretrule * { animation:none !important; transition:none !important; } }
@media (max-width: 520px) {
  .game-secretrule .sr-tile { min-width:52px; height:50px; font-size:1.4rem; }
  .game-secretrule .sr-slot { min-width:70px; height:58px; font-size:1.6rem; }
  .game-secretrule .sr-pad .btn { min-height:48px; }
  .game-secretrule .sr-log { max-height: 220px; }
  .game-secretrule .sr-clue { padding:10px 12px 12px; }
  .game-secretrule .sr-clue .sr-tiles { margin-top:4px; }
  .game-secretrule .sr-result { padding:8px; }
  .game-secretrule .sr-slots { margin:6px 0 10px; }
  /* The example stays in view as a slim strip under the header while the page scrolls to the result. */
  .game-secretrule .sr-layout.ipad { display:block; }
  .game-secretrule .sr-layout.ipad > .stack { display:contents; }
  .game-secretrule .sr-layout.ipad > .stack + .stack > :first-child { margin-top:12px; }
  .game-secretrule .sr-layout.ipad .sr-clue { position:sticky; top:calc(64px + env(safe-area-inset-top)); z-index:5; padding:5px 10px; border-radius:14px; animation:none; }
  .game-secretrule .sr-layout.ipad .sr-clue .lbl { display:none; }
  .game-secretrule .sr-layout.ipad .sr-clue .sr-tiles { margin-top:0; gap:6px; }
  .game-secretrule .sr-layout.ipad .sr-clue .sr-tile { min-width:42px; height:34px; font-size:1.15rem; box-shadow:0 2px 0 #c9b994; }
  .game-secretrule .sr-layout.ipad .sr-clue .sr-badge { width:30px; height:30px; font-size:1rem; }
  /* Person mode: a one-line clock (digits and bar), so the answer buttons stay on screen. */
  .game-secretrule .sr-ptimer { display:flex; align-items:center; gap:10px; padding:6px 12px; }
  .game-secretrule .sr-ptimer .timer-label, .game-secretrule .sr-ptimer .row { display:none; }
  .game-secretrule .sr-ptimer .timer-digits { font-size:1.7rem; margin:0; }
  .game-secretrule .sr-ptimer .timer-bar { flex:1; margin:0; }
  .game-secretrule .sr-tally .btn { min-height:92px; }
}
.rd-secretrule { display:block; width:100%; max-width:380px; height:auto; margin:10px auto; background:#fffdf8; border:2px solid #e4dccd; border-radius:14px; }
`));
      }

      let timer = null;
      const stopTimer = () => { if (timer) { timer.stop(); timer = null; } };
      let mode = TD.store.get('secretrule:mode', 'ipad');
      let level = TD.store.get('secretrule:level', 'easy');
      let style = TD.store.get('secretrule:style', 'coop');
      let rounds = TD.store.get('secretrule:rounds', 3);
      let makerTurns = TD.store.get('secretrule:makerTurns', 1);
      let head = TD.store.get('secretrule:head', -1); // Race head start: a player's seat (player.index), or -1
      const SAVE = 'secretrule:save';
      // Two taps for an action that ends a rule: the first swaps the label to `sure` for ms, the second acts.
      // Same shape as the planned shared TD.confirmTap, so it can be swapped for it later.
      const confirmTap = (btn, sure, act, ms = 3000) => {
        const label = btn.textContent;
        let armed = 0;
        const disarm = () => { clearTimeout(armed); armed = 0; btn.textContent = label; btn.classList.remove('armed'); };
        btn.addEventListener('click', (e) => {
          if (armed) { disarm(); act(e); return; }
          btn.textContent = sure; btn.classList.add('armed'); TD.beep('tick');
          armed = setTimeout(() => { if (btn.isConnected) disarm(); else armed = 0; }, ms);
        });
        return btn;
      };

      const extra = h('div', { class: 'stack' });
      const seg = (opts, cur, set) => h('div', { class: 'seg' }, opts.map(([v, label]) =>
        h('button', { class: 'seg-btn' + (cur === v ? ' on' : ''), onclick: () => { set(v); drawExtra(); } }, label)));
      function drawExtra() {
        TD.clear(extra);
        extra.appendChild(h('div', null, h('h3', null, 'Who has the rule?'),
          seg([['ipad', '📱 The iPad has a rule'], ['person', '🧑 A person has a rule']], mode, (v) => { mode = v; TD.store.set('secretrule:mode', v); })));
        if (mode === 'ipad') {
          extra.appendChild(h('div', null, h('h3', null, 'Rules'),
            seg(LEVELS, level, (v) => { level = v; TD.store.set('secretrule:level', v); })));
          extra.appendChild(h('div', null, h('h3', null, 'How to play'),
            seg([['coop', '🤝 Together'], ['race', '🏁 Race']], style, (v) => { style = v; TD.store.set('secretrule:style', v); }),
            h('p', { class: 'small muted mt' }, style === 'coop' ? 'Work as a team. Count how many tests the family needs.' : 'Take turns testing. Get all four right in Check my idea to score a point.')));
          if (style === 'race') {
            extra.appendChild(h('div', null, h('h3', null, 'Head start'),
              seg([[-1, 'Nobody']].concat(TD.names().map((n, i) => [i, n])), head, (v) => { head = v; TD.store.set('secretrule:head', v); }),
              h('p', { class: 'small muted mt' }, head >= 0 ? TD.names()[head] + ' scores with 3 of 4 right. Everyone else needs 4.' : 'Everyone needs all 4 right in Check my idea.')));
          }
          extra.appendChild(h('div', null, h('h3', null, 'Number of rules'),
            seg([[3, '3 rules'], [5, '5 rules']], rounds, (v) => { rounds = v; TD.store.set('secretrule:rounds', v); })));
        } else {
          extra.appendChild(h('div', null, h('h3', null, 'Rules each'),
            seg([[1, 'Each makes 1 rule'], [2, 'Each makes 2 rules']], makerTurns, (v) => { makerTurns = v; TD.store.set('secretrule:makerTurns', v); }),
            h('p', { class: 'small muted mt' }, 'Take turns being the Rule Maker. The iPad keeps the tally and the time.')));
        }
      }
      drawExtra();

      function setup() {
        stopTimer();
        TD.clear(root);
        TD.playerSetup(root, { id: 'secretrule', min: 2, max: 3, extra }, (ps) => (mode === 'ipad' ? startIpad(ps) : startPerson(ps)));
        root.appendChild(tour.button());
      }

      const tiles = (t, cls) => h('div', { class: 'sr-tiles' + (cls ? ' ' + cls : '') }, t.map((n) => h('div', { class: 'sr-tile' }, String(n))));
      // Round 5 motion (td-fx). Each effect shows its end state at once with reduced motion or without td-fx.
      const fxOn = () => !!(TD.fx && !TD.fx.still());
      const sfx = (n) => { if (TD.sound) TD.sound(n); };
      // A pause, instant with reduced motion.
      const pause = (ms) => (TD.fx && !TD.fx.still() && window.gsap ? new Promise((res) => window.gsap.to({}, { duration: ms / 1000, onComplete: res })) : Promise.resolve());
      // Roll the scorebar numbers that changed, with a small pop on each changed cell.
      const rollScores = (sb, before, after) => Promise.all(after.map((v, i) => {
        const c = sb && sb.querySelectorAll('.pscore')[i], b = c && c.querySelector('b');
        if (!b || before[i] === v) return null;
        if (!TD.fx) { b.textContent = String(v); return null; }
        return Promise.all([TD.fx.count(b, before[i], v), TD.fx.pop(c, { scale: 1.08 })]);
      }));
      // Light up the winners' scores, then show the end card about 0.9 s later (at once with reduced motion).
      const winOnBoard = (players, scores, best, win, show) => {
        const sb = root.querySelector('.scorebar');
        const cells = sb ? sb.querySelectorAll('.pscore') : [];
        const lit = best > 0 ? players.map((p, i) => (scores[i] === best ? cells[i] : null)).filter(Boolean) : [];
        if (lit.length && TD.fx) { TD.fx.glowLine(lit, win.length === 1 ? win[0].color : null, { sound: 'win-soft' }); if (win.length === 1) TD.fx.burst(lit[0], win[0].color); }
        const here = sb;
        (lit.length && TD.fx ? pause(900) : Promise.resolve()).then(() => { if (!here || here.isConnected) show(); });
      };
      const overButtons = (players, again) => h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: () => again(players.slice(1).concat(players[0])) }, 'Play again'),
        h('button', { class: 'btn ghost', onclick: setup }, 'Change players'));

      // ================= Mode A: the iPad has a rule =================
      // Saved after every step (SAVE key): { mode:'ipad', players, level, style, rounds, scores, round, results, R }
      // with R.rule stored as the rule's id.
      function startIpad(players, saved) {
        if (saved) { level = saved.level; style = saved.style; rounds = saved.rounds; if (saved.head != null) head = saved.head; }
        const lvName = LEVELS.find((x) => x[0] === level)[1];
        const deck = TD.deck('secretrule-' + level, RULES.filter((x) => x.lv === level));
        const G = saved
          ? { scores: saved.scores, round: saved.round, results: saved.results, R: Object.assign({}, saved.R, { rule: RULES.find((x) => x.id === saved.R.rule), fresh: false }) }
          : { scores: players.map(() => 0), round: 0, results: [], R: null };
        const save = () => TD.store.set(SAVE, { mode: 'ipad', players, level, style, rounds, head, scores: G.scores, round: G.round, results: G.results,
          R: Object.assign({}, G.R, { rule: G.R.rule.id, fresh: false }) });
        let entryEl = null;

        function newRound() {
          const rule = deck.next();
          G.R = { rule, example: TD.pick(rule.ex), log: [], tests: 0, turn: G.round % players.length,
            entry: ['', '', ''], slot: 0, check: null, revealed: false, judged: null, last: null };
          draw();
        }

        function draw() {
          const R = G.R, p = players[R.turn];
          save();
          TD.clear(root);
          if (style === 'race') { const sb = TD.scorebar(players); sb.update(G.scores, R.revealed ? -1 : R.turn); root.appendChild(sb); }
          const banner = TD.turnBanner();
          const scorer = R.revealed && R.judged != null && R.judged >= 0 && style === 'race' ? players[R.judged] : null;
          banner.set(R.revealed ? scorer : p, R.revealed ? (scorer ? scorer.name + ' cracked it' : 'The rule is out') : R.check ? p.name + ' is checking an idea' : p.name + "'s turn to test");
          root.appendChild(banner);
          root.appendChild(h('div', { class: 'sr-top' },
            h('span', { class: 'chip' }, '🔍 Rule ' + (G.round + 1) + ' of ' + rounds + ' · ' + lvName),
            h('span', { class: 'chip' }, '🧪 Tests: ' + R.tests)));
          const left = h('div', { class: 'stack' }), right = h('div', { class: 'stack' });
          left.appendChild(h('div', { class: 'sr-clue' }, h('div', { class: 'lbl' }, 'This set fits the rule'),
            h('div', { class: 'sr-tiles' }, R.example.map((n) => h('div', { class: 'sr-tile' }, String(n))), h('span', { class: 'sr-badge' }, '✅'))));
          // The last result goes at the top of the right column: on an iPad it sits beside the keypad, and on a
          // phone it lands just below the predict buttons that were tapped.
          if (R.last && !R.revealed && !R.check) {
            const surprise = R.last.pred != null && R.last.pred !== R.last.fit;
            right.appendChild(h('div', { class: 'sr-result ' + (R.last.fit ? 'fit' : 'nofit') },
              h('span', { class: 'sr-rtiles', 'aria-label': fmtSet(R.last.t) }, R.last.t.map((n) => h('span', { class: 'sr-tile' }, String(n)))),
              h('span', { class: 'sr-badge' }, R.last.fit ? '✅' : '❌'),
              h('span', null, R.last.fit ? 'fits' : "doesn't fit"),
              R.last.pred != null ? h('span', { class: 'sr-pred' + (surprise ? ' surprise' : '') }, surprise ? '😮 Surprise' : 'As you expected') : null));
          }
          if (R.revealed) left.appendChild(revealPanel());
          else if (R.check) left.appendChild(checkPanel());
          else { entryEl = entryPanel(); left.appendChild(entryEl); }
          if (!R.revealed) right.appendChild(h('div', { class: 'sr-tip' }, h('span', { class: 'i' }, '💡'), h('span', null, tip())));
          right.appendChild(logEl());
          if (!R.revealed && !R.check) {
            // Show the rule ends the rule for everyone, so it takes two taps. In Race it is the give-up: no point.
            const show = h('button', { class: 'btn sun' }, '🔓 Show the rule');
            confirmTap(show, style === 'race' ? 'Sure? Nobody scores' : 'Sure? Tap again to show it', () => {
              R.revealed = true; TD.beep('good');
              if (style === 'race') judge(-1); else draw();
            });
            right.appendChild(h('div', { class: 'sr-actions' },
              h('button', { class: 'btn ghost', onclick: startCheck }, '🔎 Check my idea'), show));
            right.appendChild(h('p', { class: 'small muted center' }, style === 'race'
              ? 'Know the rule? Say it out loud, then tap Check my idea. All four right scores a point.'
              : 'Know the rule? Say it out loud, then tap Show the rule.'));
          }
          // On a phone the example sticks under the header as a slim strip (see the CSS for .sr-layout.ipad).
          root.appendChild(h('div', { class: 'sr-layout ipad' }, left, right));
          if (R.revealed && !R.glowed) {
            // The surprises light up one by one: they are the evidence for "Which surprise taught you the most?"
            R.glowed = true;
            const sur = Array.from(root.querySelectorAll('.sr-log .sr-row.sur')).reverse();
            if (sur.length && TD.fx) TD.fx.glowLine(sur, '#d9a52a', { total: 0.3 * sur.length });
          }
          if (!R.revealed && !R.check) {
            // The guided turn asks her to type a first test herself, so she learns the Next number key.
            const eg = G.R.example.join() === '5,3,1' ? [6, 4, 2] : [5, 3, 1];
            let t0 = -1;
            tour.start([
              { target: () => root.querySelector('.sr-clue'), text: 'This set fits the secret rule. What could the rule be? Say an idea out loud.', next: true },
              { target: () => root.querySelector('.sr-entry'), text: 'To test an idea, type three numbers. Try ' + eg[0] + ', then tap Next number. Then ' + eg[1] + ', Next number, and ' + eg[2] + '.',
                until: () => { if (t0 < 0) t0 = G.R.tests; return G.R.entry.every((v) => v !== '') || G.R.tests > t0; } },
              { target: () => root.querySelector('.sr-predict'), text: 'Will your set fit the rule? Tap what you think.', until: () => G.R.tests > t0 },
              { target: () => root.querySelector('.sr-result') || root.querySelector('.sr-log'), text: 'The iPad says if it fits. A surprise means your idea needs to change.', next: true },
              { target: () => root.querySelector('.sr-actions'), text: style === 'race'
                ? 'Think you know the rule? Say it out loud, then check your idea. All four right scores a point. Your go.'
                : 'Think you know the rule? Say it out loud. Then check your idea, or show the rule. Your go.', next: true },
            ]);
          }
        }

        // Settle who scores this rule. who = player position, or -1 for nobody.
        function judge(who, right) {
          const R = G.R;
          R.judged = who;
          if (right != null) R.right = right;
          const cracked = who >= 0;
          const before = G.scores.slice();
          if (style === 'race' && cracked) G.scores[who]++;
          G.results.push({ text: R.rule.text, tests: R.tests, cracked, by: who });
          sfx(cracked ? 'chime' : 'tap');
          draw();
          const sb = root.querySelector('.scorebar');
          if (sb) { sb.update(before, -1); rollScores(sb, before, G.scores); }
        }

        const TIPS = [
          'Try a set you think will get ❌. That tells you more.',
          'Change just one number at a time to see what matters.',
          'Say your idea out loud. Then test a set that would prove it wrong.',
          'Try 0, 100, or the same number twice.',
          'A ✅ means your idea might be right. A surprise ❌ means it is wrong.',
          'Try the numbers in a different order.',
        ];
        if (saved) draw(); else newRound(); // after TIPS exists
        function tip() {
          const R = G.R, tests = R.log.filter((x) => x.kind === 'test');
          if (!tests.length) return 'Say what you think the rule is. Then predict: will your set fit? Test it.';
          const lt = tests[tests.length - 1];
          if (lt.pred != null && lt.pred !== lt.fit) return 'A surprise. Something in your idea is wrong. What is different about this set?';
          const last3 = tests.slice(-3);
          if (last3.length === 3 && last3.every((x) => x.pred === true && x.fit)) return 'You keep predicting ✅ and getting ✅. Try a set you expect to get ❌. Does it?';
          if (last3.length === 3 && last3.every((x) => x.fit)) return 'Three ✅ in a row. Try a set you think will get ❌. That tells you more.';
          if (tests.length >= 2 && !tests.some((x) => !x.fit)) return 'No ❌ yet. Try a set you think will get ❌. That tells you more.';
          return TIPS[tests.length % TIPS.length];
        }

        function logEl() {
          const R = G.R;
          const box = h('div', { class: 'sr-log', 'aria-label': 'Test log' });
          const rows = R.log.slice().reverse();
          rows.forEach((x, i) => box.appendChild(h('div', { class: 'sr-row ' + (x.fit ? 'yes' : 'no') + (i === 0 && R.fresh ? ' new' : '') + (x.pred != null && x.pred !== x.fit ? ' sur' : '') },
            h('span', { class: 'who', style: 'background:' + (x.who >= 0 ? players[x.who].color : '#ccc') }),
            h('span', { class: 'n' }, fmtSet(x.t)),
            x.kind === 'check' ? h('span', { class: 'k' }, '🔎 check') : null,
            x.pred != null && x.pred !== x.fit ? h('span', { class: 'k', title: 'Surprise: the prediction was wrong' }, '😮') : null,
            h('span', null, x.fit ? '✅' : '❌'))));
          box.appendChild(h('div', { class: 'sr-row yes' }, h('span', { class: 'who', style: 'background:#1f4e5f' }),
            h('span', { class: 'n' }, fmtSet(R.example)), h('span', { class: 'k' }, 'example'), h('span', null, '✅')));
          R.fresh = false;
          return box;
        }

        function entryPanel() {
          const R = G.R, p = players[R.turn];
          const slots = h('div', { class: 'sr-slots' }, R.entry.map((v, i) =>
            h('button', { class: 'sr-slot' + (v !== '' ? ' filled' : '') + (i === R.slot ? ' on' : ''), 'aria-label': 'Number ' + (i + 1), onclick: () => { R.slot = i; redrawEntry(); } }, v === '' ? '' : v)));
          const pad = h('div', { class: 'sr-pad' });
          [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((d) => pad.appendChild(h('button', { class: 'btn ghost', onclick: () => typeDigit(d) }, String(d))));
          pad.appendChild(h('button', { class: 'btn ghost k-zero', onclick: () => typeDigit(0) }, '0'));
          pad.appendChild(h('button', { class: 'btn ghost', 'aria-label': 'Delete', onclick: back }, '⌫'));
          // A number box never fills itself from the next digit's tap: after 5, the next tap could make 53.
          // So "Next number" is a full-width key, and the line above the boxes says when to use it.
          const cur = R.entry[R.slot];
          pad.appendChild(h('button', { class: 'btn k-next', disabled: R.slot >= 2, onclick: () => { if (R.slot < 2) { R.slot++; TD.beep('tick'); redrawEntry(); } } }, 'Next number ›'));
          const full = R.entry.every((v) => v !== '');
          const waiting = cur !== '' && R.slot < 2 && Number(cur) * 10 <= 100;
          return h('div', { class: 'card sr-entry' },
            h('div', { class: 'small sr-say' + (waiting ? ' hint' : ' muted') }, waiting
              ? 'Just ' + cur + '? Tap Next number.' + (cur === '0' ? '' : cur === '10' ? ' For 100, tap 0.' : ' For ' + cur + '3, tap 3.')
              : full ? p.name + ': tap a box to change a number.' : p.name + ': tap three numbers from 0 to 100'),
            slots, pad,
            h('div', { class: 'small', style: 'font-weight:800;margin-bottom:6px' }, full ? 'Will it fit? Tap what you think:' : 'Fill all three boxes. Then tap what you think:'),
            h('div', { class: 'sr-predict' },
              h('button', { class: 'btn big yes', disabled: !full, onclick: () => doTest(true) }, 'I think ✅'),
              h('button', { class: 'btn big no', disabled: !full, onclick: () => doTest(false) }, 'I think ❌')));
        }
        function redrawEntry() { const n = entryPanel(); entryEl.replaceWith(n); entryEl = n; }
        function typeDigit(d) {
          const R = G.R;
          let v = R.entry[R.slot];
          if (v === '0') v = '';
          let n = Number(v + d);
          if (v !== '' && n > 100) n = d; // slot was complete: start again
          R.entry[R.slot] = String(n);
          if (n * 10 > 100 && R.slot < 2) R.slot++;
          TD.beep('tick');
          redrawEntry();
        }
        function back() {
          const R = G.R;
          if (R.entry[R.slot] === '' && R.slot > 0) R.slot--;
          R.entry[R.slot] = R.entry[R.slot].slice(0, -1);
          redrawEntry();
        }
        function doTest(pred) {
          const R = G.R;
          if (!R.entry.every((v) => v !== '')) return;
          const t = R.entry.map(Number);
          const fit = !!R.rule.test(...t);
          R.tests++;
          R.log.push({ t, fit, pred, who: R.turn, kind: 'test' });
          R.last = { t, fit, pred };
          R.fresh = true;
          R.entry = ['', '', '']; R.slot = 0;
          R.turn = (R.turn + 1) % players.length;
          // The three numbers travel from the slots to the result line, then the ✅ or ❌ lands on them.
          const from = fxOn() ? Array.from(root.querySelectorAll('.sr-slot')).map((el) => TD.fx.where(el)) : null;
          draw();
          const res = root.querySelector('.sr-result');
          if (!res || !TD.fx) return;
          const ts = res.querySelectorAll('.sr-rtiles .sr-tile'), badge = res.querySelector('.sr-badge'), chip = res.querySelector('.sr-pred');
          if (from) { res.classList.add('landing'); if (badge) badge.style.visibility = 'hidden'; if (chip) chip.style.visibility = 'hidden'; }
          TD.fx.sequence([
            Array.from(ts).map((t, i) => () => (from && from[i] ? TD.fx.move(t, null, { from: from[i], duration: 0.34 }) : null)),
            () => { if (badge) badge.style.visibility = ''; return badge ? TD.fx.land(badge, { sound: fit ? 'pop' : 'nope' }) : null; },
            () => { if (chip) { chip.style.visibility = ''; return TD.fx.pop(chip, { scale: 1.15 }); } return null; },
          ]);
        }

        function startCheck() {
          const R = G.R;
          // In Race the Head start player scores with 3 of 4 right; everyone else needs all 4.
          const need = style === 'race' && head >= 0 && players[R.turn].index === head ? 3 : 4;
          R.check = { items: challenge(R.rule), i: 0, right: 0, answered: null, by: R.turn, need };
          R.tests++; // a check counts as one test
          draw();
        }
        function checkPanel() {
          const R = G.R, C = R.check, p = players[C.by];
          const wrap = h('div', { class: 'card sr-check center' });
          if (C.i >= C.items.length) {
            const need = Math.min(C.need || C.items.length, C.items.length);
            const all = C.right >= need;
            const race = style === 'race';
            wrap.appendChild(h('h2', null, (all ? '🎯 ' : '') + C.right + ' out of ' + C.items.length));
            if (all && need < C.items.length) wrap.appendChild(h('p', { class: 'small muted' }, 'Head start: ' + need + ' right is enough for ' + p.name + '.'));
            wrap.appendChild(h('p', null, all
              ? (race ? 'Your idea works. Say it out loud, then tap Show the rule to score your point.' : 'Your idea worked on every set. Say it out loud, then tap Show the rule.')
              : 'Your idea needs a change. The four sets are now in the log to help you.' + (race ? ' Your turn is over.' : '')));
            wrap.appendChild(h('div', { class: 'row center mt' },
              all ? h('button', { class: 'btn sun big', onclick: () => {
                R.check = null; R.revealed = true; TD.beep('good');
                // Race: the check is the proof, so the checker scores at once. Together: the table still says if they had it.
                if (race) judge(C.by, C.right); else draw();
              } }, race ? '🔓 Show the rule and score' : '🔓 Show the rule') : null,
              h('button', { class: 'btn ' + (all ? 'ghost' : 'primary big'), onclick: () => {
                if (!all && race) R.turn = (C.by + 1) % players.length;
                R.check = null; draw();
              } }, all ? 'Keep testing' : 'Back to testing')));
            return wrap;
          }
          const item = C.items[C.i];
          wrap.appendChild(h('div', { class: 'small muted' }, p.name + ': say your idea out loud. Then predict each set.'));
          wrap.appendChild(h('h3', { class: 'mt' }, 'Set ' + (C.i + 1) + ' of ' + C.items.length));
          const tl = tiles(item.t);
          wrap.appendChild(tl);
          if (C.answered == null) {
            wrap.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn big', style: 'background:#dff3ec;border-color:#2a9d8f;box-shadow:0 3px 0 #2a9d8f;color:#145c41', onclick: () => answer(true) }, '✅ Fits'),
              h('button', { class: 'btn big', style: 'background:#fde3d8;border-color:#e4572e;box-shadow:0 3px 0 #e4572e;color:#8a2d0e', onclick: () => answer(false) }, "❌ Doesn't fit")));
          } else {
            const ok = C.answered === item.fit;
            tl.appendChild(h('span', { class: 'sr-badge sr-just' }, item.fit ? '✅' : '❌'));
            wrap.appendChild(h('div', { class: 'sr-feedback', style: 'color:' + (ok ? '#145c41' : '#8a2d0e') },
              ok ? 'Right. ' : 'Not quite. ', item.fit ? 'It fits ✅' : "It doesn't fit ❌"));
            wrap.appendChild(h('button', { class: 'btn primary big', onclick: () => { C.i++; C.answered = null; draw(); } }, C.i + 1 < C.items.length ? 'Next set ›' : 'See how I did'));
          }
          return wrap;
          function answer(v) {
            C.answered = v;
            if (v === item.fit) C.right++;
            R.log.push({ t: item.t, fit: item.fit, who: C.by, kind: 'check' });
            R.fresh = true;
            draw();
            const b = root.querySelector('.sr-check .sr-just');
            if (b && TD.fx) TD.fx.land(b, { sound: v === item.fit ? 'pop' : 'nope' });
          }
        }

        function revealPanel() {
          const R = G.R;
          const wrap = h('div', { class: 'stack' });
          wrap.appendChild(h('div', { class: 'sr-rulecard' }, h('span', { class: 'tag' }, 'The rule was'), R.rule.text));
          const sur = R.log.filter((x) => x.kind === 'test' && x.pred != null && x.pred !== x.fit).length;
          wrap.appendChild(h('p', { class: 'center muted' }, 'You used ' + R.tests + (R.tests === 1 ? ' test' : ' tests') + ' and had ' + sur + (sur === 1 ? ' surprise.' : ' surprises.') + (sur ? ' They light up in the log. Which surprise taught you the most?' : ' Which test taught you the most?')));
          if (R.judged == null) {
            // Together only: Race settles the point by Check my idea (or nobody, after a give-up).
            // (A Race game saved by an older version can reach here: it keeps the old "who said it?" picker.)
            wrap.appendChild(h('h3', { class: 'center' }, style === 'race' ? 'Who said it correctly?' : 'Did you get it?'));
            wrap.appendChild(style === 'race'
              ? h('div', { class: 'row center' }, players.map((p, i) => h('button', { class: 'btn', style: 'border-color:' + p.color + ';box-shadow:0 3px 0 ' + p.color, onclick: () => judge(i) }, p.name)),
                h('button', { class: 'btn ghost', onclick: () => judge(-1) }, 'Nobody'))
              : h('div', { class: 'row center' },
                h('button', { class: 'btn primary big', onclick: () => judge(1) }, '🙌 We got it'),
                h('button', { class: 'btn ghost big', onclick: () => judge(-1) }, 'Not this time')));
            wrap.appendChild(h('p', { class: 'small muted center' }, 'Close counts if you said the same idea in other words.'));
          } else {
            const msg = R.judged >= 0
              ? (style === 'race' ? players[R.judged].name + ' cracked it' + (R.right != null ? ' with ' + R.right + ' of 4 right' : '') + '. +1 point.' : 'Cracked in ' + R.tests + (R.tests === 1 ? ' test.' : ' tests.'))
              : (style === 'race' ? 'Nobody scores this rule. ' : 'This one stays a mystery. ') + 'Look back at the log: which test would have helped?';
            wrap.appendChild(h('p', { class: 'center', style: 'font-weight:800;font-size:1.15rem' }, msg));
            const last = G.round + 1 >= rounds;
            wrap.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn primary big', onclick: () => {
              G.round++;
              if (G.round >= rounds) over(); else newRound();
            } }, last ? 'See results' : 'Next rule ›')));
          }
          return wrap;
        }

        function over() {
          TD.store.del(SAVE);
          TD.clear(root);
          const cracked = G.results.filter((x) => x.cracked);
          const list = h('ul', { class: 'sr-results' }, G.results.map((x) => h('li', null,
            (x.cracked ? '✅ ' : '❔ ') + x.text + ' ',
            h('span', { class: 'muted small' }, '(' + x.tests + (x.tests === 1 ? ' test' : ' tests') + (style === 'race' && x.by >= 0 ? ', ' + players[x.by].name : '') + ')'))));
          const card = h('div', { class: 'card game-over' });
          if (style === 'race') {
            const sb = TD.scorebar(players); sb.update(G.scores, -1); root.appendChild(sb);
            const best = Math.max(...G.scores);
            const win = players.filter((_, i) => G.scores[i] === best);
            const msg = best === 0 ? 'Nobody cracked a rule this time' : win.length > 1 ? 'A tie: ' + andList(win.map((p) => p.name)) : win[0].name + ' wins!';
            card.appendChild(h('h2', null, msg));
            winOnBoard(players, G.scores, best, win, () => TD.gameOver({ title: msg, sub: best > 0 ? 'Rules cracked: ' + players.map((p, i) => ({ p, s: G.scores[i] })).sort((x, y) => y.s - x.s).map((x) => x.p.name + ' ' + x.s + ' 🔓').join(' · ') + '.' : 'Next time, test sets you think will get ❌.',
              color: best > 0 && win.length === 1 ? win[0].color : null, winner: best > 0 ? (win.length === 1 ? win[0] : win) : null, players }));
          } else {
            const msg = 'You cracked ' + cracked.length + ' of ' + rounds + ' rules';
            card.appendChild(h('h2', null, msg));
            const total = G.results.reduce((s, x) => s + x.tests, 0);
            card.appendChild(h('p', { class: 'muted' }, 'Total tests: ' + total + '.'));
            // Together mode is cooperative: no winner, so no tally.
            TD.gameOver({ coop: true, title: cracked.length ? msg + '!' : msg, sub: cracked.length ? 'Total tests: ' + total + ' 🧪' : 'Hidden rules are hard. Next time, test sets you think will get ❌.' });
          }
          card.appendChild(list);
          card.appendChild(overButtons(players, startIpad));
          root.appendChild(card);
        }
      }

      // ================= Mode B: a person has a rule =================
      // Saved (SAVE key): { mode:'person', players, scores, turnNo, total, cur: { rule, marks } or null }.
      // A reload during testing comes back to the same rule and tally; the 5-minute clock starts again.
      function startPerson(players, saved) {
        const decks = {};
        Object.keys(TYPES).forEach((k) => { decks[k] = TD.deck('secretrule-ideas-' + k, IDEAS.filter((x) => x.type === k)); });
        const G = saved ? { scores: saved.scores, turnNo: saved.turnNo, total: saved.total }
          : { scores: players.map(() => 0), turnNo: 0, total: players.length * makerTurns };
        const save = (cur) => TD.store.set(SAVE, { mode: 'person', players, scores: G.scores, turnNo: G.turnNo, total: G.total, cur: cur || null });
        if (saved && saved.cur) play(players[G.turnNo % players.length], saved.cur.rule, saved.cur.marks);
        else nextMaker();

        function header(maker, text) {
          const sb = TD.scorebar(players); sb.update(G.scores, maker ? players.indexOf(maker) : -1); root.appendChild(sb);
          const b = TD.turnBanner(); b.set(maker, text); root.appendChild(b);
        }

        function nextMaker() {
          stopTimer();
          if (G.turnNo >= G.total) return over();
          save();
          const maker = players[G.turnNo % players.length];
          TD.clear(root);
          header(maker, maker.name + ' is the Rule Maker');
          root.appendChild(h('div', { class: 'card center stack' },
            h('div', { style: 'font-size:3rem' }, '🤫'),
            h('h2', null, 'Round ' + (G.turnNo + 1) + ' of ' + G.total),
            h('p', null, 'Pass the iPad to ' + maker.name + '. Everyone else, look away.'),
            h('button', { class: 'btn primary big', onclick: () => TD.passTo(maker, 'Only you look. Pick a secret rule.').then(() => pick(maker)) }, 'Pass to ' + maker.name)));
          tour.start([
            { target: () => root.querySelector('.card.center.stack .btn.primary'), text: 'Everyone else looks away. Tap here and give the iPad to ' + maker.name + '.', wait: 0 },
          ], 'sr-pick');
        }

        function pick(maker) {
          TD.clear(root);
          const b = TD.turnBanner(); b.set(maker, 'Secret: only ' + maker.name + ' looks'); root.appendChild(b);
          const kinds = TD.shuffle(DEALT.slice()).slice(0, 3).concat('train');
          const cards = kinds.map((k) => decks[k].next());
          const grid = h('div', { class: 'sr-ideas' }, cards.map((c) => ideaCard(c, () => confirm(maker, c))));
          const own = h('input', { class: 'field', placeholder: 'Type your rule (only you see it)', maxLength: 80 });
          root.appendChild(h('div', { class: 'stack' },
            h('h2', null, 'Pick your secret rule'),
            h('p', { class: 'muted' }, 'Tap a card. Choose a rule you can judge quickly: yes or no.'),
            grid,
            h('div', { class: 'row center' }, h('button', { class: 'btn ghost', onclick: () => pick(maker) }, '🔄 Show me three others')),
            h('div', { class: 'card stack' }, h('h3', null, 'Or make up your own'), own,
              h('button', { class: 'btn', onclick: () => confirm(maker, { type: 'own', text: own.value.trim() || 'My own rule (I will say it at the end).', yes: '', no: '' }) }, 'Use my rule'))));
          tour.part('sr-pick', [
            { target: () => root.querySelector('.sr-ideas'), text: 'Pick a secret rule. Tap a card. Only you see it.', wait: 300 },
          ], 'sr-hide');
        }

        function ideaCard(c, onclick) {
          const [icon, name, col] = TYPES[c.type] || ['💭', 'Your own', '#1f4e5f'];
          return h('button', { class: 'sr-idea', onclick },
            h('div', { class: 'hd', style: 'background-color:' + col }, icon + ' ' + name),
            h('div', { class: 'bd' }, h('div', { class: 'rule' }, c.text),
              c.yes ? h('div', { class: 'eg' }, '✅ ', h('b', null, 'Fits: '), c.yes) : null,
              c.no ? h('div', { class: 'eg' }, '❌ ', h('b', null, "Doesn't fit: "), c.no) : null));
        }

        function confirm(maker, rule) {
          TD.clear(root);
          const b = TD.turnBanner(); b.set(maker, 'Secret: only ' + maker.name + ' looks'); root.appendChild(b);
          root.appendChild(h('div', { class: 'stack' },
            h('div', { class: 'sr-rulecard' }, h('span', { class: 'tag' }, 'Your secret rule'), rule.text),
            rule.yes ? h('p', { class: 'center' }, '✅ ' + rule.yes + '   ·   ❌ ' + rule.no) : null,
            h('p', { class: 'center muted' }, 'Remember it. You can peek again later.'),
            h('div', { class: 'row center' },
              h('button', { class: 'btn primary big', onclick: () => play(maker, rule) }, 'Hide it and start'),
              h('button', { class: 'btn ghost', onclick: () => pick(maker) }, 'Choose again'))));
          tour.part('sr-hide', [
            { target: () => root.querySelector('.sr-rulecard'), text: 'Remember your rule. Then tap Hide it and start, and put the iPad in the middle.', next: true },
          ], 'sr-play');
        }

        function play(maker, rule, marks) {
          stopTimer();
          const R = { marks: marks || [] };
          TD.clear(root);
          header(maker, maker.name + ' is the Rule Maker');
          const [icon] = TYPES[rule.type] || ['💭'];
          const fitsN = h('b', null, '0'), noN = h('b', null, '0');
          const strip = h('div', { class: 'sr-strip', 'aria-label': 'Tests so far' });
          const status = h('p', { class: 'center muted small' });
          const paint = () => {
            fitsN.textContent = R.marks.filter((x) => x).length;
            noN.textContent = R.marks.filter((x) => !x).length;
            TD.clear(strip);
            // Numbered, so the marks line up with the list of tests on paper.
            R.marks.forEach((x, i) => strip.appendChild(h('span', { style: 'display:inline-block' }, h('i', null, String(i + 1)), x ? '✅' : '❌')));
            status.textContent = R.marks.length ? 'Tests so far: ' + R.marks.length : 'No tests yet.';
            save({ rule, marks: R.marks });
          };
          // The ✅ or ❌ flies from the button that was tapped into the row of tests, and its count rolls on.
          const mark = (v, e) => {
            const from = e && fxOn() ? TD.fx.where(e.currentTarget) : null;
            R.marks.push(v); paint();
            const last = strip.lastChild, num = v ? fitsN : noN, n = R.marks.filter((x) => x === v).length;
            if (TD.fx && last) {
              (from ? TD.fx.move(last, null, { from, duration: 0.36 }) : Promise.resolve()).then(() => TD.fx.land(last, { sound: v ? 'pop' : 'nope' }));
              TD.fx.count(num, n - 1, n); TD.fx.pop(num.parentNode, { scale: 1.05 });
            }
            if (!timer.running() && R.marks.length === 1) timer.start();
          };
          const takeBack = () => {
            const last = strip.lastChild;
            if (!R.marks.length) return;
            R.marks.pop();
            if (last && fxOn()) TD.fx.capture(last, null, { remove: true, sound: 'tap' }).then(paint); else paint();
          };
          timer = TD.timer({ seconds: 300, label: 'Time to crack it', small: true, controls: 'pause', doneText: "Time's up: one last guess each", onDone: () => { status.textContent = "Time's up. One last guess each, then show the rule."; } });
          timer.classList.add('sr-ptimer'); // no Reset (it would hand out extra time); one line on a phone
          const show = confirmTap(h('button', { class: 'btn ghost' }, '🔓 Show the rule'), 'Sure? Tap again to show it', () => reveal(maker, rule, R, -1));
          root.appendChild(h('div', { class: 'sr-layout' },
            h('div', { class: 'stack' },
              h('div', { class: 'sr-clue' }, h('div', { class: 'lbl' }, icon + ' How to test'),
                h('p', { style: 'margin-top:6px;font-weight:700' }, 'Guessers: say a number or a word, or draw something. Write each test on paper under ✅ fits or ❌ doesn\'t fit. ' + maker.name + ' taps the answer here.')),
              h('div', { class: 'sr-tally' },
                h('button', { class: 'btn yes', onclick: (e) => mark(true, e) }, h('b', null, fitsN), '✅ Fits'),
                h('button', { class: 'btn no', onclick: (e) => mark(false, e) }, h('b', null, noN), "❌ Doesn't fit")),
              strip, status,
              h('div', { class: 'row center' }, h('button', { class: 'btn ghost', onclick: takeBack }, '↶ Take back'))),
            h('div', { class: 'stack' },
              timer,
              h('div', { class: 'sr-actions' },
                h('button', { class: 'btn primary', onclick: () => who(maker, rule, R) }, '🙋 Someone guessed it'), show),
              h('button', { class: 'btn ghost wide', onclick: () => peek(maker, rule) }, '👀 Rule Maker: peek at the rule'),
              h('div', { class: 'sr-tip' }, h('span', { class: 'i' }, '💡'), h('span', null, 'Try something you think will NOT fit. That tells you more.')))));
          paint();
          tour.part('sr-play', [
            { target: () => root.querySelector('.sr-clue'), text: 'The others take turns: say a number or a word, or draw something.', next: true },
            { target: () => root.querySelector('.sr-tally'), text: maker.name + ' says "fits" or "doesn\'t fit" and taps it here. Your go.', next: true },
          ]);
        }

        function peek(maker, rule) {
          TD.passTo(maker, 'Only ' + maker.name + ' looks.').then(() => {
            const cov = h('div', { class: 'pass-cover', style: '--pc:' + maker.color },
              h('div', { class: 'pass-in' }, h('div', { class: 'pass-emoji' }, '🤫'), h('h2', null, rule.text),
                rule.yes ? h('p', null, '✅ ' + rule.yes) : null, rule.no ? h('p', null, '❌ ' + rule.no) : null,
                h('button', { class: 'btn big', onclick: () => cov.remove() }, 'Hide it')));
            document.body.appendChild(cov);
          });
        }

        function who(maker, rule, R) {
          // Nothing is secret here, so it is a sheet over the game, not a pass cover.
          const others = players.filter((p) => p !== maker);
          const sheet = h('div', { class: 'sr-sheet', onclick: (e) => { if (e.target === sheet) sheet.remove(); } },
            h('div', { class: 'sr-sheet-in stack' }, h('h2', null, '🙋 Who named it?'),
              h('p', null, maker.name + ', did they say your rule, or the same idea in other words?'),
              h('div', { class: 'row center' }, others.map((p) => h('button', { class: 'btn big', style: 'background:' + p.color + ';color:#fff;border-color:' + p.color, onclick: () => { sheet.remove(); reveal(maker, rule, R, players.indexOf(p)); } }, p.name))),
              h('button', { class: 'btn ghost', onclick: () => sheet.remove() }, 'Not yet, keep going')));
          root.appendChild(sheet);
        }

        function reveal(maker, rule, R, guesser) {
          stopTimer();
          const before = G.scores.slice();
          if (guesser >= 0) { G.scores[guesser] += 2; G.scores[players.indexOf(maker)] += 1; sfx('chime'); }
          TD.clear(root);
          header(guesser >= 0 ? players[guesser] : null, guesser >= 0 ? players[guesser].name + ' cracked it' : 'The rule is out');
          const sb = root.querySelector('.scorebar');
          if (sb) { sb.update(before, -1); rollScores(sb, before, G.scores); }
          const n = R.marks.length;
          G.turnNo++;
          save();
          const last = G.turnNo >= G.total;
          root.appendChild(h('div', { class: 'stack' },
            h('div', { class: 'sr-rulecard' }, h('span', { class: 'tag' }, maker.name + "'s rule"), rule.text),
            h('p', { class: 'center' }, n + (n === 1 ? ' test: ' : ' tests: ') + R.marks.filter((x) => x).length + ' ✅ and ' + R.marks.filter((x) => !x).length + ' ❌'),
            h('p', { class: 'center', style: 'font-weight:800' }, guesser >= 0 ? players[guesser].name + ' +2 points, ' + maker.name + ' +1 point for a fair rule.' : 'No points this time.'),
            h('div', { class: 'row center' }, h('button', { class: 'btn primary big', onclick: nextMaker },
              last ? 'See results' : 'Next Rule Maker: ' + players[G.turnNo % players.length].name))));
        }

        function over() {
          TD.store.del(SAVE);
          TD.clear(root);
          const sb = TD.scorebar(players); sb.update(G.scores, -1); root.appendChild(sb);
          const best = Math.max(...G.scores);
          const win = players.filter((_, i) => G.scores[i] === best);
          const msg = best === 0 ? 'No rules cracked this time' : win.length > 1 ? 'A tie: ' + andList(win.map((p) => p.name)) : win[0].name + ' wins!';
          winOnBoard(players, G.scores, best, win, () => TD.gameOver({ title: msg, sub: best > 0 ? 'Points: ' + players.map((p, i) => ({ p, s: G.scores[i] })).sort((a, b) => b.s - a.s).map((x) => x.p.name + ' ' + x.s).join(' · ') + '. Cracking a rule scores 2, and its maker gets 1.' : 'Try a rule that is easier to judge next time.',
            color: best > 0 && win.length === 1 ? win[0].color : null, winner: best > 0 ? (win.length === 1 ? win[0] : win) : null, players }));
          root.appendChild(h('div', { class: 'card game-over' }, h('h2', null, msg),
            h('p', { class: 'muted' }, 'Which rule was the hardest to crack? Which was the most fun?'),
            overButtons(players, startPerson)));
        }
      }

      // Resume a game in progress, if there is one.
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.players && (saved.mode === 'person' || (saved.R && RULES.some((x) => x.id === saved.R.rule)))) {
        TD.clear(root);
        const sc = saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(' · ');
        const what = saved.mode === 'person'
          ? 'A person has a rule. Round ' + Math.min(saved.turnNo + 1, saved.total) + ' of ' + saved.total + '. ' + sc
          : 'The iPad has a rule. Rule ' + (saved.round + 1) + ' of ' + saved.rounds + ', ' + saved.R.tests + (saved.R.tests === 1 ? ' test' : ' tests') + ' so far.' + (saved.style === 'race' ? ' ' + sc : '');
        root.appendChild(h('div', { class: 'setup card center' },
          h('h2', null, 'Continue your game?'),
          h('p', null, what),
          h('button', { class: 'btn primary big', onclick: () => (saved.mode === 'person' ? startPerson(saved.players, saved) : startIpad(saved.players, saved)) }, 'Continue'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game')));
      } else {
        setup();
      }
      return () => { stopTimer(); tour.stop(); };
    },
  });
})();
