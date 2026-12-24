// games/goodguess.js — Good Guess: an estimation game. Everyone writes a guess, the closest scores.
(function () {
  'use strict';

  // q(topic, question, answer, unit, how, opts) ; opts: { about: true, tol: absolute tolerance, year: true }
  const q = (t, text, a, u, how, opts) => Object.assign({ t, q: text, a, u, how }, opts || {});
  const AB = { about: true };
  const YEAR = (tol) => ({ year: true, tol });

  const QUESTIONS = [
    // ---------- trains and travel ----------
    q('travel', 'How long is the Channel Tunnel, the railway tunnel between England and France?', 50, 'km',
      'A train takes about 20 minutes to go through it. If it goes about 150 km in an hour, in 20 minutes (a third of an hour) it goes about 150 ÷ 3 = 50 km.', AB),
    q('travel', 'The longest railway tunnel in the world goes under the Alps in Switzerland. How long is it?', 57, 'km',
      'Start from something you know: the Channel Tunnel is about 50 km. A mountain range is wide, so the answer is tens of kilometres, not hundreds. It is a little longer than the Channel Tunnel.', AB),
    q('travel', 'On most railways, how far apart are the two rails?', 1435, 'mm',
      'Picture a 9-year-old lying down between the rails. That is about 1,350 mm. The gap is a bit wider: 1,435 mm, which is 1.435 metres.'),
    q('travel', 'How long is the Trans-Siberian Railway from Moscow to Vladivostok in Russia?', 9300, 'km',
      'The train takes nearly a week. Say it averages about 55 km an hour, day and night. 55 × 24 hours is about 1,300 km a day. Times 7 days is about 9,000 km.', AB),
    q('travel', 'What is the fastest a train on wheels has ever gone?', 575, 'km/h',
      'A car on a motorway goes about 120 km/h. Fast passenger trains go about 300 km/h. A French test train with no passengers went almost twice that, in 2007.', AB),
    q('travel', 'In what year did the first bullet train in Japan start carrying passengers?', 1964, 'year',
      'Think about what else existed. Cars and planes were normal, and many homes had a TV, but there were no home computers. It opened just before the Tokyo Olympics.', YEAR(5)),
    q('travel', 'In what year did the first public railway with steam engines open, in England?', 1825, 'year',
      'Steam trains came long before cars (about 1885) and planes (1903). So the answer is well before 1885.', YEAR(10)),
    q('travel', 'How many minutes long is a 7-hour train ride?', 420, 'minutes',
      'Each hour is 60 minutes. 7 × 60: work out 7 × 6 = 42, then put a zero on the end.'),
    q('travel', 'A train goes 120 km every hour. How far does it go in 7 hours?', 840, 'km',
      'Break it into parts. 100 km an hour for 7 hours is 700 km. The extra 20 km an hour for 7 hours is 140 km. 700 + 140 = 840.'),
    q('travel', 'How fast does a big passenger plane fly when it is high up and cruising?', 900, 'km/h',
      'A fast train goes about 300 km/h. A plane is about three times faster than that.', AB),
    q('travel', 'How many wheels does a normal train carriage have?', 8, 'wheels',
      'Under each end of a carriage there is a set of wheels. Each set has 2 axles, and each axle has a wheel on each side. 2 ends × 2 axles × 2 wheels = 8.', AB),
    q('travel', 'In what year did the Channel Tunnel open?', 1994, 'year',
      'Your parents might remember it. It is newer than the first moon landing (1969) but older than smartphones (about 2007).', YEAR(5)),
    q('travel', 'The longest bridge in the world carries fast trains in China. How long is it?', 164, 'km',
      'It is a railway on legs, called a viaduct, built over farms, rivers and lakes. It is more than three times as long as the Channel Tunnel (50 km).', AB),
    q('travel', 'How many hours would it take to walk 100 km at a normal walking speed?', 20, 'hours',
      'People walk about 5 km in an hour. 100 ÷ 5 = 20 hours, without stopping.', AB),
    q('travel', 'How many minutes does the fast train from London to Paris take?', 140, 'minutes',
      'It is a bit more than 2 hours. 2 hours is 120 minutes, and then add about 20 more.', AB),
    q('travel', 'A fast train goes 300 km every hour. How many minutes does it take to go 100 km?', 20, 'minutes',
      '100 km is a third of 300 km. A third of an hour is 60 ÷ 3 = 20 minutes.'),

    // ---------- the human body ----------
    q('body', 'How many bones are in a grown-up\'s body?', 206, 'bones',
      'Count the bones you can feel in one finger: 3. Your two hands and two feet alone have more than 100 bones. Add the skull, spine, ribs, arms and legs.', AB),
    q('body', 'How many bones are in one hand, counting the wrist?', 27, 'bones',
      'Fingers have 3 bones each and the thumb has 2: that is 14. The palm has 5 more. The wrist has 8 small ones. 14 + 5 + 8 = 27.'),
    q('body', 'How many teeth does a grown-up have, counting wisdom teeth?', 32, 'teeth',
      'Count your own with your tongue. Children have 20. Grown-ups get extra big teeth at the back, including 4 wisdom teeth.'),
    q('body', 'How many baby teeth (milk teeth) does a child have?', 20, 'teeth',
      'Count top and bottom with your tongue, or look in a mirror. 10 on top and 10 on the bottom.'),
    q('body', 'How many times does a grown-up\'s heart beat in one minute when they are sitting still?', 70, 'beats',
      'Check it: find the pulse on your wrist, count the beats for 15 seconds, then times by 4. Children\'s hearts beat a little faster.', AB),
    q('body', 'How many times does a grown-up\'s heart beat in one day?', 100000, 'beats',
      'About 70 beats a minute. 70 × 60 minutes is about 4,200 an hour. 4,200 × 24 hours is about 100,000.', AB),
    q('body', 'How many breaths does a grown-up take in one minute when sitting still?', 15, 'breaths',
      'Count your own breaths for 30 seconds without trying to change them, then double it.', AB),
    q('body', 'How many litres of blood are in a grown-up\'s body?', 5, 'litres',
      'A big bottle of water holds about 1.5 litres. A grown-up has about three big bottles of blood.', AB),
    q('body', 'What is the normal temperature inside a healthy person?', 37, '°C',
      'A warm bath is about 38 °C and feels a little warmer than your body. A fever is when you go above about 38 °C.', AB),
    q('body', 'How many hairs are on a person\'s head?', 100000, 'hairs',
      'A square the size of your fingernail (1 cm by 1 cm) has about 200 hairs. A head has about 500 of those squares with hair. 200 × 500 = 100,000.', AB),
    q('body', 'What percentage of your body is water?', 60, '%',
      'More than half of you is water. It is in your blood, your muscles and every cell.', AB),
    q('body', 'How tall was the tallest person ever measured?', 272, 'cm',
      'A door is about 200 cm tall. He would have had to bend down a lot to go through. Add about three-quarters of a metre.'),
    q('body', 'How heavy is a grown-up\'s brain?', 1.4, 'kg',
      'A bag of sugar is 1 kg. A brain is a bit heavier than that, and it is about the size of two fists together.', AB),
    q('body', 'How many bones are in your two hands and two feet together?', 106, 'bones',
      'One hand and wrist has 27. Two hands is 54. Each foot has 26, so two feet is 52. 54 + 52 = 106.'),
    q('body', 'A child sleeps 10 hours every night. How many hours is that in a year?', 3650, 'hours',
      '365 nights × 10 hours. Times by 10 by putting a zero on the end.'),

    // ---------- animals ----------
    q('animals', 'How long can a blue whale grow?', 30, 'metres',
      'A bus is about 12 metres long. The biggest blue whales are about as long as two and a half buses.', AB),
    q('animals', 'How tall can a giraffe grow?', 5.5, 'metres',
      'A grown-up is under 2 metres. A tall giraffe is about three grown-ups standing on each other\'s heads. It could look in an upstairs window.', AB),
    q('animals', 'How fast can a cheetah run?', 100, 'km/h',
      'About as fast as a car on a fast road. It can only keep it up for a short sprint, less than a minute.', AB),
    q('animals', 'How many months is an elephant pregnant before the baby is born?', 22, 'months',
      'A human baby takes 9 months. Bigger animals usually take longer, and an elephant takes more than twice as long.', AB),
    q('animals', 'How many teeth does a grown-up dog have?', 42, 'teeth',
      'Dogs have more teeth than grown-up people (32). They have long pointed teeth for gripping and lots of back teeth.'),
    q('animals', 'How many teeth does a grown-up cat have?', 30, 'teeth',
      'Cats have short faces, so there is less room for teeth than in a dog\'s long nose (42). It is a little fewer than a grown-up person (32).'),
    q('animals', 'How many hearts does an octopus have?', 3, 'hearts',
      'One heart pumps blood around the body. Two more pump blood through the gills, one for each side.'),
    q('animals', 'How many eyes does a honeybee have?', 5, 'eyes',
      'Two big eyes on the sides of its head, plus three tiny ones on top that sense light.'),
    q('animals', 'How many legs does a lobster have, counting the two big claws?', 10, 'legs',
      'Lobsters and crabs belong to a group called decapods. "Deca" means ten.'),
    q('animals', 'How many bones are in a giraffe\'s neck?', 7, 'bones',
      'The same as in your neck. Each giraffe neck bone is just much longer, about as long as your forearm.'),
    q('animals', 'How fast does a peregrine falcon go when it dives to catch a bird?', 320, 'km/h',
      'It is the fastest animal on Earth. It dives faster than a fast train (300 km/h).', AB),
    q('animals', 'How heavy is a big male African elephant?', 6000, 'kg',
      'A car weighs about 1,500 kg. A big elephant weighs about the same as four cars.', AB),
    q('animals', 'How many days does it take a chicken egg to hatch after the hen starts sitting on it?', 21, 'days',
      'It is three weeks. 3 × 7 = 21.'),
    q('animals', 'How heavy is a newborn baby giant panda?', 100, 'grams',
      'A mother panda is about 100 kg. Her baby is tiny: about a thousand times lighter, like a small apple.', AB),
    q('animals', 'How long is a baby kangaroo when it is born?', 2, 'cm',
      'It is about the size of a jelly bean. It climbs into its mother\'s pouch and grows there for months.', AB),
    q('animals', 'How fast can a racehorse gallop?', 70, 'km/h',
      'Faster than the fastest people (about 45 km/h for a sprint), but slower than a cheetah (about 100 km/h).', AB),
    q('animals', 'How many eggs does a sea turtle lay in one nest on the beach?', 100, 'eggs',
      'She digs a hole in the sand and lays lots of round eggs, like ping-pong balls. Then she does it again a few more times that season.', AB),
    q('animals', 'How many legs do 4 spiders and 3 beetles have altogether?', 50, 'legs',
      'Spiders have 8 legs: 4 × 8 = 32. Insects like beetles have 6: 3 × 6 = 18. 32 + 18 = 50.'),
    q('animals', 'How many stomach parts does a cow have?', 4, 'parts',
      'Cows eat grass, which is hard to break down. The food goes through four parts of the stomach, and the cow chews some of it twice.'),

    // ---------- space ----------
    q('space', 'How many planets go around our Sun?', 8, 'planets',
      'Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. Count them on your fingers.'),
    q('space', 'How far away is the Moon?', 384000, 'km',
      'The Earth is about 12,700 km wide. About 30 Earths would fit in a line between us and the Moon. 30 × 12,700 is about 380,000.', AB),
    q('space', 'How far away is the Sun, in millions of kilometres?', 150, 'million km',
      'Light from the Sun takes about 8 minutes to get here. Light goes about 18 million km every minute. 8 × 18 is about 150.', AB),
    q('space', 'How many minutes does sunlight take to reach the Earth?', 8, 'minutes',
      'The Sun is about 150 million km away. Light goes 300,000 km every second. That works out to about 500 seconds, which is a bit more than 8 minutes.', AB),
    q('space', 'How many days is it from one full moon to the next?', 29.5, 'days',
      'It is about a month. The word "month" comes from "moon".', AB),
    q('space', 'How many Earths would fit side by side across the Sun?', 109, 'Earths',
      'The Sun looks small because it is so far away. It is about 100 times wider than Earth.', AB),
    q('space', 'How many moons does Mars have?', 2, 'moons',
      'They are small and lumpy, like potatoes. Their names are Phobos and Deimos.'),
    q('space', 'How many people have walked on the Moon?', 12, 'people',
      'There were six moon landings. On each one, 2 astronauts walked on the Moon while a third stayed in orbit. 6 × 2 = 12.'),
    q('space', 'In what year did people first walk on the Moon?', 1969, 'year',
      'Your grandparents may remember watching it on TV. It was more than 50 years ago.', YEAR(5)),
    q('space', 'How wide is the Earth, going straight through the middle?', 12700, 'km',
      'Around the middle (the equator) the Earth is about 40,000 km. Going straight across is about a third of that: 40,000 ÷ 3 is about 13,000.', AB),
    q('space', 'How far is it all the way around the Earth at the equator?', 40000, 'km',
      'A plane flying non-stop at 900 km/h would take about 45 hours, nearly two days. 900 × 45 is about 40,000.', AB),
    q('space', 'How hot is the surface of the Sun?', 5500, '°C',
      'An oven gets to about 200 °C. Iron melts at about 1,500 °C. The Sun\'s surface is a few times hotter than melting iron.', AB),
    q('space', 'How many minutes does the International Space Station take to go once around the Earth?', 90, 'minutes',
      'It goes about 28,000 km an hour. Around the Earth is about 40,000 km. That is about an hour and a half.', AB),
    q('space', 'How high above the Earth does the International Space Station fly?', 400, 'km',
      'Planes fly about 10 km up. The space station is about 40 times higher. That is about the distance from London to Paris, but straight up.', AB),
    q('space', 'How many Earth days does it take Mars to go once around the Sun?', 687, 'days',
      'Mars is further from the Sun than Earth, so it has a longer way to go and moves more slowly. Its year is nearly two of ours: 2 × 365 = 730, minus a bit.', AB),
    q('space', 'How many Earths would fit side by side across Jupiter?', 11, 'Earths',
      'Jupiter is the biggest planet. The Sun is about 109 Earths wide and about 10 Jupiters wide.', AB),
    q('space', 'How old is the Earth, in billions of years?', 4.5, 'billion years',
      'Dinosaurs died out about 66 million years ago. That is very recent compared to the age of the Earth, which is about 70 times older.', AB),
    q('space', 'How far does light travel in one second?', 300000, 'km',
      'In one second, light could go around the Earth (40,000 km) about seven and a half times. 40,000 × 7.5 = 300,000.', AB),
    q('space', 'How wide is the Moon?', 3500, 'km',
      'The Moon is about a quarter as wide as the Earth. 12,700 ÷ 4 is about 3,200, and the real answer is a little more.', AB),
    q('space', 'If you could drive a car to the Moon at 100 km/h without stopping, how many days would it take?', 160, 'days',
      'The Moon is about 384,000 km away. At 100 km an hour that is 3,840 hours. Divide by 24 hours in a day: about 160 days.', AB),
    q('space', 'On the first Moon landing trip in 1969, how many days did the astronauts take to fly from the Earth to the Moon?', 3, 'days',
      'Their rocket went much faster than a car. They left on a Wednesday and went into orbit around the Moon on Saturday.', AB),
    q('space', 'A child weighs 30 kg on Earth. What would a bathroom scale show on the Moon?', 5, 'kg',
      'The Moon pulls things down about 6 times less than the Earth does. 30 ÷ 6 = 5.', AB),

    // ---------- the world ----------
    q('world', 'How many countries are there in the world?', 195, 'countries',
      'Think of continents. Africa has about 54 countries, Europe about 45, Asia about 48. Add the Americas and Oceania.', AB),
    q('world', 'How tall is Mount Everest?', 8849, 'metres',
      'Big planes fly about 10,000 metres up. Everest is a bit lower than that. Climbers need extra oxygen near the top.'),
    q('world', 'How long is the River Nile in Africa?', 6650, 'km',
      'It flows from the middle of Africa all the way north to the sea in Egypt. Africa is about 8,000 km from top to bottom.', AB),
    q('world', 'How many people live in the world, in billions?', 8, 'billion',
      'India has about 1.4 billion people and China about the same. Together that is more than a third of everyone.', AB),
    q('world', 'How deep is the deepest part of the ocean?', 11000, 'metres',
      'If you put Mount Everest (about 8,800 m) in it, the top would still be about 2,000 metres under water.', AB),
    q('world', 'How tall is the Burj Khalifa in Dubai, the tallest building in the world?', 828, 'metres',
      'It has more than 160 floors. A floor is about 4 to 5 metres tall in a big tower. 160 × 5 = 800.'),
    q('world', 'How many languages are spoken in the world today?', 7000, 'languages',
      'India alone has hundreds. Papua New Guinea, a smaller country, has more than 800.', AB),
    q('world', 'How many people live in India, in billions?', 1.4, 'billion',
      'The world has about 8 billion people. About 1 in every 6 people lives in India.', AB),
    q('world', 'How many time zones does Russia have?', 11, 'time zones',
      'Russia is the widest country. When it is breakfast time on one side, it is evening on the other.'),
    q('world', 'How many stars are on the flag of the United States?', 50, 'stars',
      'There is one star for each state. Count by rows: there are 9 rows of 5 or 6 stars.'),
    q('world', 'How tall was the Great Pyramid of Egypt when it was built?', 146, 'metres',
      'For almost 4,000 years it was the tallest building people had made. It is about half as tall as the Eiffel Tower.', AB),
    q('world', 'How many states does India have?', 28, 'states',
      'Try listing them: Kerala, Tamil Nadu, Karnataka, Maharashtra, Gujarat, Rajasthan, Punjab... There are also 8 union territories, like Delhi, that are not states.'),
    q('world', 'How tall is Angel Falls in Venezuela, the highest waterfall in the world?', 979, 'metres',
      'It is about three Eiffel Towers (330 m each) stacked up. 3 × 330 = 990.'),
    q('world', 'How tall is the Statue of Liberty in New York, from the ground to the tip of the torch?', 93, 'metres',
      'The statue stands on a tall stone base. Together they are about as tall as a 30-floor building. A floor is about 3 metres.'),
    q('world', 'How tall is the Eiffel Tower in Paris?', 330, 'metres',
      'It is about as tall as a building with 100 floors. A floor is about 3 metres. 100 × 3 = 300, plus the aerials on top.', AB),
    q('world', 'How tall is the clock tower in London that people call Big Ben?', 96, 'metres',
      'Big Ben is really the name of the biggest bell inside. The tower is about as tall as the Statue of Liberty with its base (93 m), and about a third as tall as the Eiffel Tower.'),
    q('world', 'How many oceans does the Earth have?', 5, 'oceans',
      'Pacific, Atlantic, Indian, Arctic and Southern. Count them on one hand.'),

    // ---------- everyday things ----------
    q('everyday', 'How many keys does a full-size piano have?', 88, 'keys',
      'There are 52 white keys and 36 black keys. The pattern of 12 keys (7 white, 5 black) repeats 7 times, plus a few extra.'),
    q('everyday', 'How many black keys does a full-size piano have?', 36, 'black keys',
      'Black keys come in groups of 2 and 3. That is 5 black keys for every 7 white keys, and there are 52 white keys.'),
    q('everyday', 'How many cards are in a pack of playing cards, without the jokers?', 52, 'cards',
      '4 suits (hearts, diamonds, clubs, spades) with 13 cards each. 4 × 13 = 52. Also: 52 weeks in a year.'),
    q('everyday', 'How many dots are there on a dice, adding up all six sides?', 21, 'dots',
      'Add 1 + 2 + 3 + 4 + 5 + 6. A shortcut: 1 + 6, 2 + 5 and 3 + 4 each make 7, and 3 × 7 = 21.'),
    q('everyday', 'How many sheets of paper are in one packet (a ream) for a printer?', 500, 'sheets',
      'A ream is about 5 cm thick. One sheet is about a tenth of a millimetre. So 1 cm has about 100 sheets, and 5 cm has 500.'),
    q('everyday', 'How heavy is 1 litre of water?', 1, 'kg',
      'A big bottle of water (1.5 litres) is about as heavy as a bag of sugar and a half.'),
    q('everyday', 'How long is a sheet of A4 paper, on its longer side?', 297, 'mm',
      'Your hand spread out is about 150 mm. A4 is about two of those. It is 210 mm wide and 297 mm long.'),
    q('everyday', 'How long is a cricket pitch, from one set of stumps to the other?', 20, 'metres',
      'It is 22 yards, and a yard is a little shorter than a metre. About 20 big steps by a grown-up.', AB),
    q('everyday', 'How high is a basketball hoop from the floor?', 3.05, 'metres',
      'It is 10 feet. A tall grown-up is about 1.8 metres. The hoop is a long way above their head: they need to jump to touch it.'),
    q('everyday', 'How long is an Olympic swimming pool?', 50, 'metres',
      'Swimmers race 100 metres by going there and back once.'),
    q('everyday', 'How wide is a football goal, from one post to the other?', 7.32, 'metres',
      'It is 8 yards. About 7 or 8 big steps by a grown-up.'),
    q('everyday', 'How long is one lap of a running track?', 400, 'metres',
      'The 100-metre race is run on one straight side. The whole lap has two straights and two curves, so about four of those.'),
    q('everyday', 'How long is a marathon race?', 42, 'km',
      'Fast runners take about 2 hours. A strong runner can keep going at about 20 km an hour. 2 × 20 = 40, plus a bit.', AB),
    q('everyday', 'How many players are on the pitch at the start of a football match?', 22, 'players',
      'Each team has 11 players, counting the goalkeeper. 2 × 11 = 22.'),
    q('everyday', 'How many pieces are on a chess board at the start of a game?', 32, 'pieces',
      'Each side has 8 pawns in the front row and 8 bigger pieces in the back row. 16 × 2 = 32.'),
    q('everyday', 'At what temperature does water boil at sea level?', 100, '°C',
      'On the Celsius scale, water freezes at 0 °C. The scale was set up so that boiling at sea level is 100 °C.'),
    q('everyday', 'How tall is a normal door in a house?', 2, 'metres',
      'A tall grown-up (about 1.8 m) can walk through without bending, with a little space above their head.', AB),
    q('everyday', 'A grown-up sleeps 8 hours every night. How many hours is that in a year?', 2920, 'hours',
      '365 × 8. Break it up: 300 × 8 = 2,400, 65 × 8 = 520. 2,400 + 520 = 2,920.'),

    // ---------- numbers ----------
    q('numbers', 'Start with 1 and double it 10 times. What number do you get?', 1024, '',
      '2, 4, 8, 16, 32, 64, 128, 256, 512, 1,024. Doubling grows fast.'),
    q('numbers', '10 people all shake hands with each other once. How many handshakes is that?', 45, 'handshakes',
      'The first person shakes 9 hands. The next has 8 new people left, then 7, and so on. 9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 45.'),
    q('numbers', 'In how many different orders can 4 people stand in a line?', 24, 'orders',
      '4 people could be first. Then 3 are left for second place, then 2, then 1. 4 × 3 × 2 × 1 = 24.'),
    q('numbers', 'What do you get if you add up all the numbers from 1 to 100?', 5050, '',
      'Pair them up: 1 + 100, 2 + 99, 3 + 98... Each pair makes 101, and there are 50 pairs. 50 × 101 = 5,050.'),
    q('numbers', 'How many seconds old is someone on their 9th birthday, in millions?', 284, 'million seconds',
      'One day has 86,400 seconds. A year has about 31.5 million seconds. 9 × 31.5 is about 284.', AB),
    q('numbers', 'How many days old is someone on their 9th birthday?', 3287, 'days',
      '9 × 365 = 3,285. Add 2 or 3 extra days for leap years.', AB),
    q('numbers', 'How many hours are in a year (not a leap year)?', 8760, 'hours',
      '365 days × 24 hours. 365 × 24 = 365 × 25 − 365 = 9,125 − 365 = 8,760.'),
    q('numbers', 'How many prime numbers are there below 100?', 25, 'primes',
      'A prime can only be divided by 1 and itself: 2, 3, 5, 7, 11, 13... There are 4 below 10, and they get rarer as numbers get bigger.'),
    q('numbers', 'How many squares of all sizes are on a chess board?', 204, 'squares',
      '64 small squares. Then 49 squares of 2 by 2, 36 of 3 by 3, and so on down to one big 8 by 8. 64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204.'),
    q('numbers', 'If you counted one number every second without stopping, how many days would it take to reach one million?', 11.6, 'days',
      'One day has 86,400 seconds. A million divided by 86,400 is a bit more than 11.', AB),
    q('numbers', 'How many years is one billion seconds?', 32, 'years',
      'A year has about 31.5 million seconds. A billion is a thousand millions. 1,000 ÷ 31.5 is about 32.', AB),
    q('numbers', 'How many minutes are in one day?', 1440, 'minutes',
      '24 hours × 60 minutes. 24 × 6 = 144, then add a zero.'),
    q('numbers', 'How many seconds are in one day?', 86400, 'seconds',
      'One hour has 3,600 seconds (60 × 60). Times 24 hours: 3,600 × 24 = 86,400.'),
    q('numbers', 'How many hours are in one week?', 168, 'hours',
      '7 days × 24 hours. 7 × 20 = 140, and 7 × 4 = 28. 140 + 28 = 168.'),
    q('numbers', 'How many times does the minute hand of a clock go all the way round in one day?', 24, 'times',
      'It goes round once every hour, and a day has 24 hours.'),
    q('numbers', 'How many two-digit numbers are there (from 10 to 99)?', 90, 'numbers',
      'There are 99 numbers from 1 to 99. Take away the 9 one-digit numbers (1 to 9). 99 − 9 = 90.'),
    q('numbers', 'Write every number from 1 to 100. How many times do you write the digit 9?', 20, 'times',
      'In the ones place: 9, 19, 29... 99 is 10 times. In the tens place: 90 to 99 is 10 more times. 10 + 10 = 20.'),
    q('numbers', 'Fold a sheet of paper in half 7 times. How many layers thick is it?', 128, 'layers',
      'Each fold doubles the layers: 2, 4, 8, 16, 32, 64, 128. Try it: it gets very hard to fold after about 6 or 7 times.'),
  ];

  // Wonder questions: [part of the question text, wonder]. They send attention out of the window or to a parent.
  const WONDERS = [
    ['railway tunnel between England and France', 'How do you think people dug a tunnel under the sea without the water coming in? Ask a parent for their idea.'],
    ['longest railway tunnel in the world', 'Why would people dig a tunnel through a mountain instead of building a track over it?'],
    ['how far apart are the two rails', 'Look at the track next to yours. What would happen if the rails got closer together?'],
    ['Trans-Siberian', 'Where would you most like to go on a week-long train trip? Ask each other.'],
    ['fastest a train on wheels', 'What do you think makes it hard for a train to go even faster?'],
    ['first bullet train in Japan', 'Why do you think fast trains have long pointed noses?'],
    ['first public railway with steam', 'Before trains, how did people travel between cities? Ask a parent how long it might have taken.'],
    ['7-hour train ride', 'How many minutes of this ride are left? Work it out from the time now.'],
    ['120 km every hour', 'How fast do you think this train is going right now? What clues could you use?'],
    ['big passenger plane fly', 'Look at the sky. Can you see a plane or a white trail? Which way is it going?'],
    ['wheels does a normal train carriage', 'Listen to the clack-clack sound under the train. What do you think makes it?'],
    ['Channel Tunnel open', 'Ask a parent: where did they go the first time they travelled abroad?'],
    ['longest bridge in the world', 'Look out for the next bridge. What do you think holds it up?'],
    ['walk 100 km', 'How far do you think this train will go today? How many days would that be to walk?'],
    ['London to Paris', 'If you could take a train to any city in the world, which would you pick?'],
    ['300 km every hour. How many minutes', 'Is this train faster or slower than the cars on the road outside? Watch one car.'],
    ['bones are in a grown-up', 'Which bone do you think is the longest in your body? Feel your arm and leg to guess.'],
    ['one hand, counting the wrist', 'Wiggle your fingers slowly. Can you feel which bones move together?'],
    ['counting wisdom teeth', 'Ask a parent: do they still have their wisdom teeth?'],
    ['baby teeth', 'How many baby teeth have you lost so far? Which one came out first?'],
    ['heart beat in one minute', 'Find your pulse now. Then do 20 arm circles in your seat and check again. What changed?'],
    ['heart beat in one day', 'Why do you think a heart never gets tired the way legs do?'],
    ['breaths does a grown-up', 'Does a parent breathe faster or slower than you? Count both for 30 seconds.'],
    ['litres of blood', 'Look at the inside of your wrist. Why might the veins look blue or green when blood is red?'],
    ['normal temperature inside', 'Is it warmer or colder outside the window than inside the train? What clues tell you?'],
    ['hairs are on a person', 'Why do you think the hair on your head keeps growing but eyebrows stay short?'],
    ['percentage of your body is water', 'Why do you think you get thirsty on a long journey even when you sit still?'],
    ['tallest person ever', 'Who is the tallest person in your family? How much taller than you are they?'],
    ['brain', 'What do you think your brain is doing while you are asleep?'],
    ['two hands and two feet', 'Wiggle your toes. Can you move each one on its own, like your fingers?'],
    ['child sleeps 10 hours', 'Which animals out there in the fields might be awake at night?'],
    ['blue whale', 'How do you think something so big finds enough food? Ask a parent if they know what it eats.'],
    ['giraffe grow', 'What is the tallest thing you can see out of the window? Is it taller than a giraffe?'],
    ['cheetah', 'If you see a field of animals, which one do you think could run the fastest?'],
    ['elephant pregnant', 'Look for young animals in the fields. How can you tell they are young?'],
    ['grown-up dog have', 'Next time you see a dog out of the window, what job could it be doing?'],
    ['grown-up cat have', 'Why do you think cats and dogs both have long pointed teeth near the front?'],
    ['octopus', 'If you had eight arms, what would you do with them on this train?'],
    ['honeybee', 'Where do you think bees go in winter? Ask a parent what they think.'],
    ['lobster', 'What could an animal with ten legs do that you can\'t?'],
    ['giraffe\'s neck', 'Bend your neck forward and touch the back of it. Can you feel the bumps of the bones?'],
    ['peregrine falcon', 'Look for a bird hovering over a field. What do you think it is looking for?'],
    ['African elephant', 'What is the heaviest thing you can see out of the window? How many elephants might it weigh?'],
    ['chicken egg', 'If you see chickens outside, look for their hen house. What keeps them safe at night?'],
    ['giant panda', 'Why do you think some animal babies are tiny and helpless and others can walk on their first day?'],
    ['baby kangaroo', 'If you had a pouch, what would you carry in it today?'],
    ['racehorse', 'If you see horses in a field, are they running or standing still? Why might that be?'],
    ['sea turtle', 'How do you think baby turtles find their way to the sea?'],
    ['4 spiders and 3 beetles', 'Look closely at the corners of the train window. Can you see any tiny creatures?'],
    ['stomach parts does a cow', 'Watch cows in a field. Are they chewing even when they are not eating grass?'],
    ['planets go around', 'Which planet would you visit first, and what would you pack?'],
    ['How far away is the Moon', 'Can you see the Moon in the sky right now? It is sometimes there in the day. Look out of both sides.'],
    ['How far away is the Sun', 'Is the Sun on your side of the train or the other side? Will it change during the trip?'],
    ['sunlight take to reach', 'Sunlight takes 8 minutes to get here. What were you doing 8 minutes ago?'],
    ['full moon to the next', 'Ask a parent: what shape was the Moon the last time they saw it?'],
    ['across the Sun', 'The Sun and the Moon look about the same size in the sky. Why, if the Sun is so much bigger?'],
    ['moons does Mars', 'If Earth had two moons, what would the night sky look like?'],
    ['walked on the Moon', 'Ask a parent: would they go to the Moon if they could? Would you?'],
    ['first walk on the Moon', 'Ask a parent if anyone in your family remembers watching it.'],
    ['How wide is the Earth', 'Look at the horizon, where the land meets the sky. Can you tell from here that the Earth is round?'],
    ['around the Earth at the equator', 'Which countries do you think are on the equator? Ask a parent.'],
    ['surface of the Sun', 'Why do you think it is cold in winter when the Sun is just as hot?'],
    ['Space Station take', 'The astronauts see about 16 sunrises every day. Would you like that, or one sunrise is enough?'],
    ['How high above the Earth', 'What is the highest thing you can see right now: a plane, a bird or a cloud?'],
    ['Mars to go once around', 'A Mars year is nearly two Earth years. How old would you be in Mars years?'],
    ['across Jupiter', 'Jupiter has no solid ground. What do you think would happen if you tried to land on it?'],
    ['How old is the Earth', 'Look at the hills and rocks outside. How do you think they were made?'],
    ['light travel in one second', 'In a storm, why do you see the lightning before you hear the thunder?'],
    ['How wide is the Moon', 'Next time you see the Moon, hold out your thumb at arm\'s length. Does it cover the Moon?'],
    ['drive a car to the Moon', 'How far do you think your family drives in a year? Could you have reached the Moon by now?'],
    ['astronauts take to fly from the Earth', 'What would you miss most on a three-day trip in a tiny spaceship?'],
    ['30 kg on Earth', 'If you weighed six times less, how high do you think you could jump?'],
    ['countries are there in the world', 'Which country are you in right now? What clues out of the window tell you?'],
    ['Mount Everest', 'What is the highest hill or mountain you can see now? How tall do you think it is?'],
    ['River Nile', 'Next time you cross a river, which way is it flowing? Where do you think it ends?'],
    ['people live in the world', 'How many people do you think are on this train? Count one carriage and multiply.'],
    ['deepest part of the ocean', 'What do you think lives at the very bottom of the ocean, where no light reaches?'],
    ['Burj Khalifa', 'What is the tallest building you can see from the window? How many floors does it have?'],
    ['languages are spoken', 'What language are the signs outside in? Can you work out any of the words?'],
    ['people live in India', 'Ask a parent: what is one thing here that is very different from India?'],
    ['time zones does Russia', 'What time is it at home right now? Is it the same as here?'],
    ['flag of the United States', 'Look for flags outside. What colours are they? Do you know the country?'],
    ['Great Pyramid', 'How do you think people moved giant stones before there were cranes? Ask a parent for their idea.'],
    ['states does India', 'How many Indian states have you been to? How many has each parent been to?'],
    ['Angel Falls', 'If you see a stream or a waterfall, where do you think its water came from?'],
    ['Statue of Liberty', 'Look for statues outside. Who do you think they show, and why?'],
    ['Eiffel Tower', 'If you could build a tall tower here, where would you put it? What would you see from the top?'],
    ['Big Ben', 'Is there a clock in the train or at the next station? Does it match a parent\'s watch?'],
    ['oceans does the Earth', 'Which ocean is closest to where you are now? Ask a parent.'],
    ['How many keys does a full-size piano', 'Ask a parent: did they learn a musical instrument? Can they hum the first song they learned?'],
    ['black keys', 'Why do you think piano keys come in two colours?'],
    ['cards are in a pack', 'What card game would you like to play after this? Could you teach one?'],
    ['dots are there on a dice', 'On a normal dice, opposite sides always add up to 7. Can you think why someone made it that way?'],
    ['sheets of paper are in one packet', 'How many sheets of paper do you think you use in a school week?'],
    ['1 litre of water', 'How many litres of water will your family drink on this trip? Count the bottles at the end.'],
    ['A4 paper', 'Fold a sheet of A4 paper in half. Is the new rectangle the same shape as the big one? Check it.'],
    ['cricket pitch', 'Look out for sports fields. What sport do you think is played on each one?'],
    ['basketball hoop', 'What is the highest thing you can reach from your seat without standing up?'],
    ['Olympic swimming pool', 'This train might go about one pool length every second or two. Does it feel that fast?'],
    ['football goal', 'If you see a football pitch, are there goals? Is anyone playing?'],
    ['running track', 'How long do you think it would take you to run one lap? How about a parent?'],
    ['marathon', 'How far do you think this train goes in the time a fast runner finishes a marathon?'],
    ['players are on the pitch', 'If you invented a team sport for 3 people, what would the rules be?'],
    ['chess board at the start', 'Which chess piece would you be, and why? Ask each other.'],
    ['water boil', 'Look at the clouds. What do you think they are made of?'],
    ['normal door', 'Are the train doors taller or shorter than a door at home? Why might that be?'],
    ['grown-up sleeps 8 hours', 'Is anyone asleep in the carriage right now? Have a careful look.'],
    ['double it 10 times', 'If a pile of rice doubled every day, how many days until it filled the carriage? Guess together.'],
    ['10 people all shake', 'How many handshakes would it take for everyone in this carriage? Count the people first.'],
    ['4 people stand in a line', 'In how many different ways could your family sit in your seats?'],
    ['all the numbers from 1 to 100', 'A famous mathematician called Gauss is said to have found the pairing trick as a schoolboy. Could you have found it?'],
    ['seconds old is someone', 'How many seconds old is each parent? Guess first, then work it out together.'],
    ['days old is someone', 'On what day will you be 4,000 days old? Work out roughly when that is.'],
    ['hours are in a year', 'How many of those hours do you think you spend at school?'],
    ['prime numbers are there below 100', 'Look at the numbers on signs and trains outside. Can you spot a prime number?'],
    ['squares of all sizes', 'How many rectangles can you find on the train window, the seats or the ceiling?'],
    ['reach one million', 'Is there anything out of the window that you would need millions to count? Leaves? Stones by the track?'],
    ['billion seconds', 'Ask a parent: have they lived a billion seconds yet? When did it happen?'],
    ['minutes are in one day', 'How many minutes have you been on this train so far?'],
    ['seconds are in one day', 'How many seconds until the train next stops? Guess, then count.'],
    ['hours are in one week', 'How many hours of this week will you spend on trains?'],
    ['minute hand', 'If you can see a clock, watch the minute hand. Can you see it move?'],
    ['two-digit numbers', 'Look for numbers out of the window. What is the biggest one you can spot?'],
    ['digit 9', 'What about the digit 1, from 1 to 100? Guess first, then count.'],
    ['Fold a sheet of paper', 'Try it with a napkin or a piece of paper. How many folds can you manage?'],
  ];
  WONDERS.forEach(([k, w]) => {
    const hit = QUESTIONS.filter((x) => x.q.includes(k));
    if (hit.length !== 1) console.warn('goodguess wonder key matched ' + hit.length + ': ' + k);
    hit.forEach((x) => { x.w = w; });
  });

  // "Check it yourselves": no stored answer. timer: count for N seconds. watch: stopwatch until something happens.
  const CHECKS = [
    { q: 'How many poles or posts will go past the window in 30 seconds?', u: 'poles', timer: 30, w: "Why do you think there are so many poles along a railway line?", tip: 'Start the timer and count out loud together.' },
    { q: 'How many seconds until the next bridge or tunnel?', u: 'seconds', watch: true, w: "Why do railways go through tunnels instead of over hills?", tip: 'Start the stopwatch. Stop it when you go under a bridge or into a tunnel.' },
    { q: 'How many windows of this train can you see from your seat?', u: 'windows', w: "Why do you think train windows do not open like windows at home?", tip: 'Count together. Only count windows you can see without getting up.' },
    { q: 'How many letters are in the name of the next station?', u: 'letters', w: "What do you think the next station's name means? Ask a parent to guess.", tip: 'Wait for the next station sign or announcement, then count the letters.' },
    { q: 'How many cars will you see out of the window in the next minute?', u: 'cars', timer: 60, w: "Do the cars outside drive on the left or the right? Is it the same as at home?", tip: 'Start the timer and count every car you see, moving or parked.' },
    { q: 'How many people in this carriage can you see from your seat? Do not count yourselves.', u: 'people', w: "Where do you think the other people on this train are going?", tip: 'Count quietly. No standing up.' },
    { q: 'How many seats can you see from where you sit?', u: 'seats', w: "If you designed a train carriage, how would you arrange the seats?", tip: 'Count every seat you can see, empty or full.' },
    { q: 'How many animals will you see out of the window in the next 3 minutes?', u: 'animals', timer: 180, w: "Which animals are you surprised not to have seen yet?", tip: 'Birds count. A field of 20 sheep counts as 20 if you can count them.' },
    { q: 'How many houses will go past in the next 30 seconds?', u: 'houses', timer: 30, w: "What are the roofs made of out here? Are they the same as at home?", tip: 'Count out loud together. If there are too many, count fast.' },
    { q: 'How many seconds until someone in the carriage coughs or sneezes?', u: 'seconds', watch: true, w: "Why do you think people cough and sneeze more in winter?", tip: 'Start the stopwatch and listen. It cannot be one of you.' },
    { q: 'How many lights can you see on the ceiling?', u: 'lights', w: "Where do you think the train gets its electricity from? Look outside for wires.", tip: 'Look up and count. Only the ones you can see from your seat.' },
    { q: 'How many bags can you see on the luggage racks?', u: 'bags', w: "What do you think is in the biggest bag you can see?", tip: 'Count from your seat. Coats do not count.' },
    { q: 'How many people wearing glasses can you see, counting yourselves?', u: 'people', w: "Why do you think some people need glasses and others don't? Ask a parent.", tip: 'Sunglasses count too.' },
    { q: 'How many words are on the nearest sign or sticker inside the train?', u: 'words', w: "Is the sign in more than one language? Which ones can you spot?", tip: 'Pick the sign before you guess. Count every word, even small ones.' },
    { q: 'How many seconds until you see a person outside the train?', u: 'seconds', watch: true, w: "Where do you think that person was going?", tip: 'Start the stopwatch. Stop it when someone spots a person outside.' },
    { q: 'How many seconds until you see water outside: a river, lake, pond or big puddle?', u: 'seconds', watch: true, w: "Where do you think the water in a river goes in the end?", tip: 'Start the stopwatch and watch the window.' },
    { q: 'How many birds will you see in the next 2 minutes?', u: 'birds', timer: 120, w: "Were the birds alone or in groups? Why might birds fly together?", tip: 'Start the timer. Count each bird once if you can.' },
    { q: 'How many red things can you see from your seat right now?', u: 'red things', w: "Why do you think so many warning signs are red?", tip: 'Inside and outside both count. Point to each one as you count.' },
    { q: 'How many coins do you have altogether, in all your pockets and bags?', u: 'coins', w: "Which country are the coins from? What pictures are on them?", tip: 'Everyone empties their pockets and you count together.' },
    { q: 'How many seconds can all of you stay completely silent?', u: 'seconds', watch: true, w: "What sounds could you hear while everyone was silent?", tip: 'Start the stopwatch. Stop it as soon as anyone talks, giggles or makes a noise.' },
  ].map((c) => Object.assign({ t: 'check', check: true }, c));

  const ALL = QUESTIONS.concat(CHECKS);
  const TOPICS = [
    ['travel', '🚆 Trains and travel'], ['body', '🦴 The body'], ['animals', '🐘 Animals'], ['space', '🪐 Space'],
    ['world', '🌍 The world'], ['everyday', '🏠 Everyday things'], ['numbers', '🔢 Numbers'], ['check', '👀 Check it yourselves'],
  ];
  const topicName = (t) => (TOPICS.find((x) => x[0] === t) || [t, t])[1];
  const TSTYLE = {
    travel: ['#1f4e5f', '🚆'], body: ['#e4572e', '🦴'], animals: ['#2a9d8f', '🐘'], space: ['#3b3f7a', '🪐'],
    world: ['#2f7d4f', '🌍'], everyday: ['#b9860f', '🏠'], numbers: ['#7b5ea7', '🔢'], check: ['#c2410c', '👀'],
  };
  // An illustrated question card in the topic colour.
  const qcard = (item, sub, extraClass) => {
    const [c, e] = TSTYLE[item.t] || ['#1f4e5f', '❓'];
    const label = topicName(item.t).replace(/^\S+\s/, '');
    return TD.h('div', { class: 'gg-card ' + (extraClass || ''), style: '--tc:' + c },
      TD.h('div', { class: 'gg-band' }, TD.h('span', { class: 'gg-emoji' }, e), TD.h('span', null, label)),
      TD.h('div', { class: 'gg-qtext' }, item.q),
      sub ? TD.h('div', { class: 'gg-sub' }, sub) : null);
  };

  const fmt = (n, year) => {
    if (n == null || !isFinite(n)) return '?';
    if (year) return String(Math.round(n));
    return Number(n).toLocaleString('en-GB', { maximumFractionDigits: 2 });
  };
  const parse = (s) => {
    const v = parseFloat(String(s).replace(/[,\s]/g, ''));
    return isFinite(v) ? v : null;
  };

  const CSS = `
  .game-goodguess .gg-top { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px; flex-wrap:wrap; }
  .game-goodguess .gg-reader { font-weight:800; color:var(--muted); }
  .game-goodguess .gg-reader b { color:var(--pc); }
  .game-goodguess .gg-card { --tc:#1f4e5f; background:#fffdf8; border-radius:22px; overflow:hidden; position:relative;
    border:3px solid var(--tc); box-shadow:0 6px 0 color-mix(in srgb, var(--tc) 70%, black), 0 14px 24px rgba(0,0,0,.12); text-align:center; }
  .game-goodguess .gg-band { background:linear-gradient(135deg, var(--tc), color-mix(in srgb, var(--tc) 70%, black)); color:#fff;
    background-color:var(--tc); font-weight:800; letter-spacing:.05em; text-transform:uppercase; font-size:.9rem; padding:8px 14px; display:flex; align-items:center; justify-content:center; gap:10px;
    background-image:repeating-linear-gradient(45deg, rgba(255,255,255,.07) 0 10px, transparent 10px 20px), linear-gradient(135deg, var(--tc), color-mix(in srgb, var(--tc) 70%, black)); }
  .game-goodguess .gg-emoji { font-size:2rem; line-height:1; filter:drop-shadow(0 2px 2px rgba(0,0,0,.3)); }
  .game-goodguess .gg-qtext { font-size:1.55rem; font-weight:800; line-height:1.3; padding:22px 20px 8px; }
  .game-goodguess .gg-sub { color:var(--muted); font-weight:700; padding:0 16px 18px; }
  .game-goodguess .gg-card.deal { animation:gg-deal .45s cubic-bezier(.2,.9,.3,1.2); }
  @keyframes gg-deal { from { transform:translateY(-40px) rotate(-4deg); opacity:0; } to { transform:none; opacity:1; } }
  .game-goodguess .gg-answer.flip { animation:gg-flip .55s ease-out; transform-origin:center; }
  @keyframes gg-flip { from { transform:perspective(600px) rotateX(90deg); opacity:0; } to { transform:none; opacity:1; } }
  .game-goodguess .gg-answer { --tc:#1f4e5f; background:linear-gradient(#fff, #fff8e3); border:3px solid var(--tc); border-radius:20px; padding:10px; box-shadow:0 4px 0 var(--tc); }
  .game-goodguess .gg-answer .big { color:var(--tc); }
  .rd-goodguess { display:block; width:100%; max-width:460px; height:auto; margin:10px auto; background:#fffdf8; border:2px solid #e4dccd; border-radius:14px; }
  .game-goodguess .gg-stuck { margin:10px auto 0; max-width:560px; background:#eef6f8; border:2px solid #b9d7df; border-radius:14px; padding:10px 14px; font-weight:700; text-align:center; }
  .game-goodguess .gg-wonder { margin-top:12px; background:linear-gradient(135deg, #eef6f8, #f4effb); border:2px solid #c9d9e4; border-radius:16px; padding:12px 16px; }
  .game-goodguess .gg-wonder h3 { margin-bottom:4px; }
  .game-goodguess .gg-step { font-weight:800; text-align:center; margin:16px 0 10px; font-size:1.1rem; }
  .game-goodguess .gg-inputs { display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; }
  .game-goodguess .gg-in { border:3px solid var(--pc); border-radius:16px; padding:10px 12px; background:#fff; }
  .game-goodguess .gg-in label { display:block; font-weight:800; color:var(--pc); margin-bottom:4px; }
  .game-goodguess .gg-in input { width:100%; border:0; border-bottom:3px solid var(--line); font-size:2.2rem; font-weight:800; text-align:center;
    padding:4px 0; background:transparent; color:var(--ink); min-height:56px; font-variant-numeric:tabular-nums; }
  .game-goodguess .gg-in input:focus { outline:none; border-bottom-color:var(--pc); }
  .game-goodguess .gg-in .u { text-align:center; color:var(--muted); font-size:.9rem; margin-top:4px; }
  .game-goodguess .gg-real { --pc: var(--ink); max-width:340px; margin:0 auto; }
  .game-goodguess .gg-answer { text-align:center; margin:6px 0 4px; }
  .game-goodguess .gg-answer .big { font-size:2.6rem; font-weight:800; line-height:1.1; }
  .game-goodguess .gg-answer .u { font-size:1.2rem; color:var(--muted); font-weight:800; }
  .game-goodguess .gg-line { width:100%; height:auto; display:block; margin:6px 0 10px; }
  .game-goodguess .gg-line circle { animation:gg-pop .4s ease-out backwards; }
  @keyframes gg-pop { from { opacity:0; transform:translateY(-14px); } to { opacity:1; transform:none; } }
  @media (max-width:520px) { .game-goodguess .gg-qtext { font-size:1.25rem; padding:16px 14px 6px; } }
  .game-goodguess .gg-res { display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; }
  .game-goodguess .gg-res > div { border:3px solid var(--pc); border-radius:14px; padding:8px 12px; background:#fff; }
  .game-goodguess .gg-res .nm { font-weight:800; color:var(--pc); }
  .game-goodguess .gg-res .gs { font-size:1.4rem; font-weight:800; font-variant-numeric:tabular-nums; }
  .game-goodguess .gg-res .pts { font-weight:800; }
  .game-goodguess .gg-res .why { font-size:.85rem; color:var(--muted); }
  .game-goodguess .gg-res .win { background:color-mix(in srgb, var(--pc) 14%, white); }
  .game-goodguess .reveal { margin-top:14px; }
  .game-goodguess .reveal h3 { margin-bottom:4px; }
  .game-goodguess .gg-topics { display:flex; flex-wrap:wrap; gap:8px; }
  .game-goodguess .gg-chip { border:2px solid var(--line); background:#fff; border-radius:999px; padding:8px 14px; min-height:44px; font-weight:800; }
  .game-goodguess .gg-chip.on { background:#dcecf0; border-color:var(--rail); color:var(--rail-dark); }
  .game-goodguess .gg-watch { text-align:center; background:var(--paper); border:2px solid var(--line); border-radius:var(--radius); padding:14px; }
  .game-goodguess .gg-watch .d { font-size:4rem; font-weight:800; font-variant-numeric:tabular-nums; line-height:1.1; margin-bottom:10px; }
  .game-goodguess .gg-final { max-width:520px; margin:0 auto; }
  .game-goodguess .gg-final .pscore { opacity:1; margin-bottom:8px; }
  @media (max-width:520px) {
    .game-goodguess .gg-inputs { grid-template-columns:1fr; gap:8px; }
    .game-goodguess .gg-in { display:grid; grid-template-columns:auto 1fr; align-items:center; gap:8px; padding:6px 10px; }
    .game-goodguess .gg-in label { margin:0; min-width:64px; }
    .game-goodguess .gg-in input { font-size:1.8rem; min-height:48px; }
    .game-goodguess .gg-in .u { grid-column:1 / -1; margin-top:0; }
    .game-goodguess .gg-answer .big { font-size:2.1rem; }
  }`;

  const COACH = [
    'What do you already know that is a bit like this? Start from that.',
    'Can you break it into smaller parts? Guess each part, then multiply.',
    'Is the answer more like 10, 100, 1,000 or a million? Pick the size first.',
    'What is a number that is definitely too small? And definitely too big?',
    'Could you count a small piece of it and then multiply?',
    'Say your thinking out loud before you write your number.',
  ];

  TD.register({
    id: 'goodguess',
    title: 'Good Guess',
    icon: '🎯',
    kind: 'table',
    players: '2–3',
    time: '20 min',
    needs: 'pencil and paper',
    skills: ['numbers', 'logic', 'observation'],
    coach: COACH,
    debrief: [
      'Which answer surprised you most? Why?',
      'Whose way of working out a guess was the cleverest today?',
      'Which question would you like to find out more about?',
      'Was it better to break a question into parts, or to compare it with something you know?',
      'Make up a Good Guess question about something out of the window. Can a parent answer it?',
    ],
    blurb: 'How tall is Everest? How many poles in 30 seconds? Everyone guesses, the closest scores.',
    rules: `
      <h3>What you need</h3>
      <p>A pencil and a piece of paper for each player, and the iPad.</p>
      <h3>Goal</h3>
      <p>Make the closest guess to the real answer, and score the most points.</p>
      <h3>Setting up</h3>
      <ol>
        <li>Type in the players' names.</li>
        <li>Choose 5, 10 or 15 questions.</li>
        <li>Pick the topics you like. Tap a topic to switch it on or off.</li>
      </ol>
      <h3>On each question</h3>
      <ol>
        <li>The reader reads the question out loud. The iPad says who the reader is. It changes every question.</li>
        <li>Everyone writes a guess on paper. Keep it secret. A guess is a number, like 200.</li>
        <li>When everyone has written, show your papers and type each guess into the iPad.</li>
        <li>Tap "Show the answer". The number line shows the answer as a star and each guess as a dot.</li>
        <li>Read the "How could you work it out?" box out loud together.</li>
        <li>Tap "Next question".</li>
      </ol>
      <h3>Points</h3>
      <ul>
        <li>The closest guess gets 2 points. If two people are equally close, they both get 2.</li>
        <li>Anyone within 10% of the answer gets 1 extra point. 10% means one tenth. For an answer of 200, one tenth is 20, so any guess from 180 to 220 gets the point.</li>
        <li>For a question about a year, "close" means within a few years. The iPad tells you.</li>
      </ul>
      <h3>"Check it yourselves" questions</h3>
      <p>These are about things you can see from your seat, like "How many poles will go past in 30 seconds?" The iPad does not know the answer. Guess first. Then use the timer or stopwatch, count together, and type in the real number.</p>
      <h3>How to win</h3>
      <p>After the last question, the player with the most points wins.</p>
      <h3>Example</h3>
      <p>The question is "How many bones are in a grown-up's body?" The answer is about 206. Shakti guessed 200, Appa 150 and Amma 300.</p>
      <svg class="rd-goodguess" style="display:block;width:100%;max-width:460px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 460 180" role="img" aria-label="Example number line">
        <line x1="20" y1="90" x2="440" y2="90" stroke="#c9bfae" stroke-width="6" stroke-linecap="round"/>
        <rect x="181" y="78" width="45" height="24" rx="6" fill="#2a9d8f" opacity=".18"/>
        <line x1="211" y1="34" x2="211" y2="104" stroke="#23303a" stroke-width="4"/>
        <text x="211" y="26" text-anchor="middle" font-size="18" font-weight="800" fill="#23303a">⭐ 206</text>
        <circle cx="70" cy="90" r="12" fill="#2a9d8f" stroke="#fff" stroke-width="3"/>
        <text x="70" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#2a9d8f">Appa 150</text>
        <text x="70" y="148" text-anchor="middle" font-size="14" fill="#66707a">0 points</text>
        <circle cx="200" cy="90" r="12" fill="#e4572e" stroke="#fff" stroke-width="3"/>
        <text x="200" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#e4572e">Shakti 200</text>
        <text x="200" y="148" text-anchor="middle" font-size="14" fill="#66707a">2 + 1 = 3 points</text>
        <circle cx="380" cy="90" r="12" fill="#7b5ea7" stroke="#fff" stroke-width="3"/>
        <text x="380" y="128" text-anchor="middle" font-size="16" font-weight="800" fill="#7b5ea7">Amma 300</text>
        <text x="380" y="148" text-anchor="middle" font-size="14" fill="#66707a">0 points</text>
        <text x="230" y="172" text-anchor="middle" font-size="13" fill="#66707a">Green box: within 10% of 206 (about 185 to 227)</text>
      </svg>
      <p>Shakti is closest, so she gets 2 points. Her guess is also within 10%, so she gets 1 more: 3 points in all.</p>
      <h3>Tips</h3>
      <ul>
        <li>Stuck? Tap "Stuck?" on the question card for a thinking question. There is a list of them at the end of these rules.</li>
        <li>Break a big question into small parts you know. "How many heartbeats in a day?" becomes beats in one minute, times 60 minutes, times 24 hours.</li>
        <li>Compare with something you know. A door is about 2 metres tall. A bus is about 12 metres long.</li>
        <li>Say your thinking out loud after the answer. Everyone learns a new way to guess.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>Grown-ups often know some of the answers. Before you start, choose the child under <b>Wider target</b>. She gets the extra point for any guess within 25% (one quarter) of the answer, while everyone else needs 10%. For a question about a year, her window is twice as wide. Grown-ups also say their thinking out loud after each answer.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Write your own question for the others. You must know the answer, or be able to check it from your seat.</li>
        <li>Try "Higher or lower": after everyone guesses, the reader says only "higher" or "lower" to each person, and everyone gets one more guess.</li>
      </ul>
      <p>Play a round with your new rule, then decide together if it is better.</p>
      <h3>Fun fact</h3>
      <p>Scientists call this a Fermi question, after Enrico Fermi. He liked to work out big answers in his head by breaking them into small guesses.</p>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-goodguess')) document.head.appendChild(h('style', { id: 'css-goodguess' }, CSS));

      const timers = new Set();
      const KEY = 'goodguess:game';
      let numQ = TD.store.get('goodguess:n', 10);
      let topics = TD.store.get('goodguess:topics', TOPICS.map((t) => t[0]));
      let wide = TD.store.get('goodguess:wide', -1); // seat (player.index) with the wider 25% target, or -1
      let game = null;
      const save = () => game && TD.store.set(KEY, game);
      const stopTimers = () => { timers.forEach((t) => { try { t(); } catch (e) { /* ignore */ } }); timers.clear(); };

      function settings() {
        const nSeg = h('div', { class: 'seg' });
        const drawN = () => {
          TD.clear(nSeg);
          [5, 10, 15].forEach((n) => nSeg.appendChild(h('button', {
            class: 'seg-btn' + (n === numQ ? ' on' : ''),
            onclick: () => { numQ = n; TD.store.set('goodguess:n', n); drawN(); },
          }, n + ' questions')));
        };
        drawN();
        const chips = h('div', { class: 'gg-topics' });
        const drawChips = () => {
          TD.clear(chips);
          TOPICS.forEach(([k, label]) => chips.appendChild(h('button', {
            class: 'gg-chip' + (topics.includes(k) ? ' on' : ''),
            onclick: () => {
              if (topics.includes(k)) { if (topics.length > 1) topics = topics.filter((x) => x !== k); }
              else topics = topics.concat(k);
              TD.store.set('goodguess:topics', topics);
              drawChips();
            },
          }, label)));
        };
        drawChips();
        const wSeg = h('div', { class: 'seg' });
        const drawW = () => {
          TD.clear(wSeg);
          [[-1, 'Nobody']].concat(TD.names().map((n, i) => [i, n])).forEach(([v, label]) => wSeg.appendChild(h('button', {
            class: 'seg-btn' + (v === wide ? ' on' : ''),
            onclick: () => { wide = v; TD.store.set('goodguess:wide', v); drawW(); },
          }, label)));
        };
        drawW();
        return h('div', { class: 'stack' },
          h('h3', null, 'How many questions?'), nSeg,
          h('h3', null, 'Topics'), h('p', { class: 'muted small' }, 'Tap to switch a topic on or off.'), chips,
          h('h3', null, 'Wider target (a handicap)'),
          h('p', { class: 'muted small' }, 'One player gets the extra point for a guess within 25% instead of 10%. Good for a younger player.'), wSeg);
      }

      function setup() {
        stopTimers();
        TD.clear(root);
        TD.playerSetup(root, { id: 'goodguess', min: 2, max: 3, extra: settings() }, (players) => start(players));
      }

      function start(players) {
        game = { players, n: numQ, topics: topics.slice(), scores: players.map(() => 0), asked: 0, cur: null, done: false, wide };
        nextQuestion();
      }

      function pool() {
        return ALL.filter((x) => game.topics.includes(x.t));
      }

      function nextQuestion() {
        const items = pool();
        const deck = TD.deck('goodguess:' + game.topics.slice().sort().join(','), items);
        const item = deck.next();
        game.cur = item.q;
        save();
        ask(item);
      }

      function header(activeIdx) {
        const bar = TD.scorebar(game.players);
        bar.update(game.scores, activeIdx);
        return bar;
      }

      function ask(item) {
        stopTimers();
        TD.clear(root);
        window.scrollTo(0, 0);
        const reader = game.players[game.asked % game.players.length];
        root.appendChild(header(game.asked % game.players.length));
        root.appendChild(h('div', { class: 'gg-top' },
          h('span', { class: 'chip' }, 'Question ' + (game.asked + 1) + ' of ' + game.n),
          h('span', { class: 'gg-reader', style: '--pc:' + reader.color }, h('b', null, reader.name), ' reads it out')));
        root.appendChild(qcard(item, item.u ? 'Answer in ' + item.u : null, 'deal'));
        const stuck = h('div', { class: 'gg-stuck hidden' });
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => {
          stuck.textContent = '🧢 ' + TD.pick(COACH.filter((c) => c !== stuck.dataset.last));
          stuck.dataset.last = stuck.textContent.slice(3);
          stuck.classList.remove('hidden');
        } }, '🧢 Stuck? Get a thinking question')));
        root.appendChild(stuck);
        root.appendChild(h('div', { class: 'gg-step' }, '✏️ Everyone writes a guess on paper. Then type them in.'));

        const inputs = game.players.map((p) => {
          const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': p.name + "'s guess", placeholder: '?' });
          return { p, inp };
        });
        const go = h('button', { class: 'btn primary big wide mt', disabled: true },
          item.check ? 'Now count it together' : 'Show the answer');
        const check = () => { go.disabled = !inputs.every((x) => parse(x.inp.value) != null); };
        inputs.forEach((x) => x.inp.addEventListener('input', check));
        root.appendChild(h('div', { class: 'gg-inputs' }, inputs.map(({ p, inp }) =>
          h('div', { class: 'gg-in', style: '--pc:' + p.color }, h('label', null, p.name), inp,
            item.u ? h('div', { class: 'u' }, item.u) : null))));
        go.onclick = () => {
          const guesses = inputs.map((x) => parse(x.inp.value));
          TD.beep('tick');
          if (item.check) countStep(item, guesses); else reveal(item, guesses, item.a);
        };
        root.appendChild(go);
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { TD.beep('tick'); nextQuestion(); } }, 'Skip this question')));
      }

      function countStep(item, guesses) {
        stopTimers();
        TD.clear(root);
        window.scrollTo(0, 0);
        root.appendChild(header(-1));
        root.appendChild(qcard(item, item.tip || 'Count together.'));
        root.appendChild(h('p', { class: 'center muted small mt' }, 'Guesses: ' + game.players.map((p, i) => p.name + ' ' + fmt(guesses[i])).join(' · ')));

        const real = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Real number', placeholder: '?' });
        if (item.timer) {
          const t = TD.timer({ seconds: item.timer, label: 'Count until the time runs out', onDone: () => real.focus() });
          timers.add(t.stop);
          root.appendChild(h('div', { class: 'mt' }, t));
        } else if (item.watch) {
          root.appendChild(h('div', { class: 'mt' }, stopwatch((secs) => { real.value = String(secs); check(); })));
        }
        const go = h('button', { class: 'btn primary big wide mt', disabled: true }, 'Show who was closest');
        const check = () => { go.disabled = parse(real.value) == null; };
        real.addEventListener('input', check);
        root.appendChild(h('div', { class: 'gg-step' }, 'What was the real number?'));
        root.appendChild(h('div', { class: 'gg-in gg-real' }, h('label', null, 'Real number'), real,
          item.u ? h('div', { class: 'u' }, item.u) : null));
        go.onclick = () => { stopTimers(); reveal(item, guesses, parse(real.value)); };
        root.appendChild(go);
      }

      function stopwatch(onStop) {
        let t0 = 0, iv = null, secs = 0;
        const d = h('div', { class: 'd' }, '0');
        const btn = h('button', { class: 'btn primary big' }, 'Start');
        const paint = () => { d.textContent = String(secs); };
        const halt = () => { if (iv) { clearInterval(iv); iv = null; } };
        timers.add(halt);
        btn.onclick = () => {
          if (iv) {
            halt(); secs = Math.round((Date.now() - t0) / 1000); paint();
            btn.textContent = 'Start again'; TD.beep('done'); onStop(secs);
          } else {
            t0 = Date.now(); secs = 0; paint(); TD.beep('tick');
            iv = setInterval(() => { secs = Math.floor((Date.now() - t0) / 1000); paint(); }, 250);
            btn.textContent = 'Stop';
          }
        };
        return h('div', { class: 'gg-watch' }, h('div', { class: 'timer-label muted' }, 'Stopwatch (seconds)'), d, btn);
      }

      function numberLine(item, guesses, answer) {
        const NS = 'http://www.w3.org/2000/svg';
        const W = window.innerWidth < 600 ? 420 : 640, L = 40, R = W - 40, Y = 86;
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'gg-line');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'Number line showing each guess and the answer');
        const el = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; svg.appendChild(e); return e; };
        const vals = guesses.concat([answer]);
        let lo = Math.min(...vals), hi = Math.max(...vals);
        const useLog = lo > 0 && hi / lo > 30;
        const f = useLog ? Math.log : (v) => v;
        let a = f(lo), b = f(hi);
        if (a === b) { a -= 1; b += 1; }
        const pad = (b - a) * 0.06; a -= pad; b += pad;
        const X = (v) => L + ((f(v) - a) / (b - a)) * (R - L);
        el('line', { x1: L - 20, y1: Y, x2: R + 20, y2: Y, stroke: '#c9bfae', 'stroke-width': 6, 'stroke-linecap': 'round' });
        // answer marker: flag above the line
        const ax = X(answer);
        el('line', { x1: ax, y1: 30, x2: ax, y2: Y + 14, stroke: '#23303a', 'stroke-width': 4 });
        el('text', { x: Math.min(R, Math.max(L, ax)), y: 22, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#23303a' }, '⭐ ' + fmt(answer, item.year));
        // guesses: dots on the line, names below, staggered when close
        const order = guesses.map((g, i) => ({ g, i, x: X(g) })).sort((p, q2) => p.x - q2.x);
        let lastX = -1e9, row = 0, maxRow = 0;
        order.forEach((o) => {
          row = o.x - lastX < 110 ? row + 1 : 0;
          maxRow = Math.max(maxRow, row);
          lastX = o.x;
          const p = game.players[o.i];
          el('circle', { cx: o.x, cy: Y, r: 13, fill: p.color, stroke: '#fff', 'stroke-width': 3 });
          const ty = Y + 40 + row * 24;
          if (row) el('line', { x1: o.x, y1: Y + 14, x2: o.x, y2: ty - 16, stroke: p.color, 'stroke-width': 2 });
          el('text', { x: Math.min(R + 20, Math.max(L - 20, o.x)), y: ty, 'text-anchor': o.x < L + 30 ? 'start' : o.x > R - 30 ? 'end' : 'middle', 'font-size': 18, 'font-weight': 800, fill: p.color }, p.name);
        });
        const H = Y + 40 + maxRow * 24 + (useLog ? 30 : 14);
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        if (useLog) el('text', { x: W / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 13, fill: '#66707a' }, 'Stretched scale: the guesses were very far apart');
        return svg;
      }

      function reveal(item, guesses, answer) {
        stopTimers();
        const tol = item.tol != null ? item.tol : Math.abs(answer) * 0.1;
        // The handicap player's window: 25% instead of 10%, or twice as many years.
        const isWide = (i) => game.wide != null && game.wide >= 0 && game.players[i].index === game.wide;
        const tolOf = (i) => (isWide(i) ? (item.tol != null ? item.tol * 2 : Math.abs(answer) * 0.25) : tol);
        const diffs = guesses.map((g) => Math.abs(g - answer));
        const best = Math.min(...diffs);
        const pts = diffs.map((d, i) => (d === best ? 2 : 0) + (d <= tolOf(i) + 1e-9 ? 1 : 0));
        pts.forEach((p, i) => { game.scores[i] += p; });
        game.asked++;
        game.cur = null;
        save();
        TD.beep(Math.max(...pts) >= 3 ? 'win' : 'good');

        TD.clear(root);
        window.scrollTo(0, 0);
        root.appendChild(header(-1));
        root.appendChild(h('div', { class: 'gg-top' },
          h('span', { class: 'chip' }, 'Question ' + game.asked + ' of ' + game.n),
          h('span', { class: 'chip' }, topicName(item.t))));
        root.appendChild(h('p', { class: 'center' }, item.q));
        root.appendChild(h('div', { class: 'gg-answer flip', style: '--tc:' + (TSTYLE[item.t] || ['#1f4e5f'])[0] },
          h('div', { class: 'muted small' }, item.check ? 'You counted' : 'The answer is'),
          h('div', { class: 'big' }, (item.about ? 'about ' : '') + fmt(answer, item.year)),
          item.u && !item.year ? h('div', { class: 'u' }, item.u) : null));
        root.appendChild(numberLine(item, guesses, answer));
        root.appendChild(h('div', { class: 'gg-res' }, game.players.map((p, i) => {
          const why = [];
          if (diffs[i] === best) why.push('closest');
          if (diffs[i] <= tolOf(i) + 1e-9) why.push(item.year ? 'within ' + tolOf(i) + ' years' : isWide(i) ? 'within 25%' : 'within 10%');
          return h('div', { class: pts[i] ? 'win' : '', style: '--pc:' + p.color },
            h('div', { class: 'row between' }, h('span', { class: 'nm' }, p.name), h('span', { class: 'pts' }, '+' + pts[i])),
            h('div', { class: 'gs' }, fmt(guesses[i], item.year)),
            h('div', { class: 'why' }, diffs[i] === 0 ? 'Exactly right' : (why.length ? why.join(', ') : 'off by ' + fmt(diffs[i]))));
        })));
        if (item.how) {
          root.appendChild(h('div', { class: 'reveal' }, h('h3', null, '🧮 How could you work it out?'), h('p', null, item.how)));
        } else {
          root.appendChild(h('div', { class: 'reveal' }, h('h3', null, '🧮 How did you guess?'),
            h('p', null, 'Each player says how they made their guess. Did anyone count something small first and multiply?')));
        }
        if (item.w) root.appendChild(h('div', { class: 'gg-wonder' }, h('h3', null, '🔭 Wonder'), h('p', null, item.w)));
        const last = game.asked >= game.n;
        root.appendChild(h('button', { class: 'btn primary big wide mt', onclick: () => (last ? finish() : nextQuestion()) },
          last ? 'See the final scores' : 'Next question'));
      }

      function finish() {
        stopTimers();
        game.done = true;
        TD.store.del(KEY);
        TD.clear(root);
        window.scrollTo(0, 0);
        const best = Math.max(...game.scores);
        const winners = game.players.filter((_, i) => game.scores[i] === best);
        const msg = winners.length > 1 ? 'A tie: ' + winners.map((p) => p.name).join(', ').replace(/, (?=[^,]*$)/, ' and ') : winners[0].name + ' wins';
        const ranked = game.players.map((p, i) => ({ p, s: game.scores[i] })).sort((x, y) => y.s - x.s);
        root.appendChild(h('div', { class: 'game-over gg-final card' },
          h('div', { style: 'font-size:3.5rem' }, '🎯'),
          h('h2', null, msg + '!'),
          h('p', { class: 'muted mb' }, game.n + ' questions answered.'),
          ranked.map(({ p, s }) => h('div', { class: 'pscore', style: '--pc:' + p.color }, h('span', null, p.name), h('b', null, String(s)))),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => start(game.players.slice(1).concat(game.players[0])) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change settings'))));
        TD.gameOver({ title: msg + '!', sub: best + ' points from ' + game.n + ' questions', color: winners[0].color });
      }

      // Resume a game in progress, if there is one.
      const saved = TD.store.get(KEY, null);
      const savedItem = saved && !saved.done && saved.cur && ALL.find((x) => x.q === saved.cur);
      if (saved && !saved.done && saved.players && (savedItem || saved.asked > 0)) {
        TD.clear(root);
        root.appendChild(h('div', { class: 'setup card center' },
          h('h2', null, 'Carry on?'),
          h('p', null, 'A game is in progress: ' + saved.asked + ' of ' + saved.n + ' questions done.'),
          h('p', { class: 'muted' }, saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(' · ')),
          h('button', { class: 'btn primary big', onclick: () => {
            game = saved;
            if (game.asked >= game.n) finish();
            else if (savedItem) ask(savedItem); else nextQuestion();
          } }, 'Carry on'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game')));
      } else {
        setup();
      }

      return stopTimers;
    },
  });
})();
