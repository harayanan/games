// games/spotter.js — Window Spotter: bingo with things seen out of the train window. Lasts all day (saved).
(function () {
  'use strict';

  // [emoji, label, tier, wonder] tier 1 = often, 2 = sometimes, 3 = rare
  // Morocco: the ONCF line Fes – Meknes – Sidi Kacem – Kenitra – Salé – Rabat – Casablanca – Settat – Benguerir –
  // Marrakesh, in late December (olive and orange picking, green winter wheat, storks back on their nests).
  const MOROCCO_ITEMS = [
    // often
    ['🕌', 'Square minaret', 1, 'Most minarets in Morocco are square. What shape are minarets in other places you know?'],
    ['🐦', 'White stork', 1, 'Storks walk slowly through fields. What do you think they are hunting for?'],
    ['🪵', 'Stork\'s nest', 1, 'Why do storks build on tall poles, pylons and minarets? Ask Appa or Amma.'],
    ['🕊️', 'White egret', 1, 'Egrets follow cows and tractors. What do you think they catch there?'],
    ['🫒', 'Olive trees', 1, 'Olives are picked in winter. Can you see sheets on the ground under the trees?'],
    ['🍊', 'Orange trees', 1, 'Oranges ripen here in winter. Can you see orange dots on the trees?'],
    ['🌵', 'Cactus hedge', 1, 'Why would a farmer plant a spiky cactus hedge round a field?'],
    ['🌴', 'Palm tree', 1, 'A palm tree has no branches. Where do its new leaves grow from?'],
    ['🍃', 'Eucalyptus trees', 1, 'Eucalyptus trees came from Australia. Why might farmers plant them in a long row?'],
    ['🌱', 'Young green wheat', 1, 'This wheat will be cut in early summer. What will the field look like then?'],
    ['🐴', 'Donkey or mule', 1, 'What is the donkey carrying? Why are donkeys good at carrying heavy loads?'],
    ['🐎', 'Donkey or horse cart', 1, 'What is on the cart? Where do you think it is going?'],
    ['🐑', 'Shepherd with sheep', 1, 'How does the shepherd keep all the sheep together without a fence?'],
    ['🐐', 'Goats', 1, 'Goats\' tails usually stick up. Sheep\'s tails hang down. Can you tell which is which?'],
    ['🐄', 'Cow', 1, 'Is the cow tied to a rope? Why might a farmer tie it up?'],
    ['🐕', 'Dog', 1, 'What is the dog doing: guarding, working or playing?'],
    ['🏠', 'Flat roofs', 1, 'Why do so many houses here have flat roofs? What could you do on one?'],
    ['📡', 'Satellite dishes', 1, 'Do all the dishes point the same way? Why might that be?'],
    ['🔩', 'Metal rods on a roof', 1, 'Why might a house have metal rods poking up from its roof? Think about later.'],
    ['👕', 'Washing on a roof', 1, 'Why do you think people here dry their washing up on the roof?'],
    ['🇲🇦', 'Moroccan flag', 1, 'How many points does the green star have? What other flags have stars?'],
    ['🚕', 'Small city taxi', 1, 'Small taxis in Rabat are blue and in Casablanca red. What colour are they here?'],
    ['🧥', 'Someone in a djellaba', 1, 'A djellaba is a long robe with a pointed hood. What is the hood good for?'],
    ['⚽', 'Football pitch', 1, 'Morocco reached the World Cup semi-final in 2022. Ask Appa or Amma who they played.'],
    ['🪧', 'Sign with Arabic writing', 1, 'Arabic is read from right to left. Which way do you read French?'],
    ['🚜', 'Tractor', 1, 'Are birds following the tractor? What job is the tractor doing today?'],
    ['🚆', 'Train going the other way', 1, 'Where do you think that train is going? Can the people on it see you?'],
    ['🌉', 'Bridge', 1, 'What goes under that bridge: a road, a river, or nothing at all?'],
    ['🏞️', 'River or stream', 1, 'Which way is the water flowing? Most rivers here end in the Atlantic Ocean.'],
    ['⚡', 'Electricity pylon', 1, 'Is there a stork\'s nest on it? Check the next five pylons.'],
    ['🚉', 'Station we don\'t stop at', 1, 'Did you catch the station\'s name? Why do you think we didn\'t stop?'],
    ['🏍️', 'Motorbike', 1, 'How many people are on the motorbike? What else is it carrying?'],
    ['🚚', 'Lorry', 1, 'What do you think the lorry is carrying, and where to?'],
    ['🚌', 'Bus', 1, 'Where do you think this bus is going?'],
    ['⛰️', 'Hills', 1, 'What do you think you could see from the top of those hills?'],
    ['🚶', 'Someone walking', 1, 'Where do you think that person is walking to?'],
    // sometimes
    ['🟩', 'Green-tiled roof', 2, 'Many mosque roofs here have green tiles. Why green? Ask Appa or Amma.'],
    ['🍇', 'Vineyard', 2, 'Grapes grow near Meknes. Why do the vines have no leaves in December?'],
    ['🌊', 'The Atlantic Ocean', 2, 'Look west across this ocean. Which big land is on the other side?'],
    ['🛶', 'Bou Regreg river at Rabat', 2, 'Small rowing boats carry people across this river. Can you see one?'],
    ['🏙️', 'Mohammed VI Tower', 2, 'It is about 250 metres tall. A train carriage is about 25. How many carriages tall?'],
    ['🚄', 'Al Boraq fast train', 2, 'Al Boraq can go 320 km an hour. Can you see its two floors?'],
    ['🔣', 'Tifinagh letters', 2, 'Tifinagh is the alphabet of the Amazigh languages. Can you copy one letter on paper?'],
    ['🛺', 'Three-wheeled motorbike', 2, 'What is it carrying? Why might three wheels be useful?'],
    ['🧺', 'Fruit pickers', 2, 'Are they picking olives or oranges? How do they reach the top?'],
    ['🟥', 'Red earth', 2, 'This soil is red because it has iron in it. What else goes red from iron?'],
    ['🏘️', 'Red walls of Marrakesh', 2, 'Marrakesh is called the Red City. What do you think its old walls are made of?'],
    ['🦅', 'Bird of prey', 2, 'Some hawks hover in one spot. How do you think they stay still in the air?'],
    ['⛺', 'Plastic greenhouses', 2, 'Why grow plants under plastic in winter? What might be inside?'],
    ['💧', 'Water canal', 2, 'Where do you think the water in the canal comes from?'],
    ['🗼', 'Water tower', 2, 'Why do towns keep their water in a tank high up? Ask Appa or Amma.'],
    ['🏇', 'Someone riding a donkey', 2, 'Where do you think they are riding to?'],
    ['🚃', 'Long goods train', 2, 'Count the wagons. What do you think they are carrying?'],
    ['🌾', 'Big stack of straw', 2, 'What do you think the farmer will use all that straw for?'],
    ['🐈', 'Cat', 2, 'Is the cat hunting, sleeping or watching the train?'],
    ['🐔', 'Chickens', 2, 'Can you see a hen house? What keeps chickens safe at night?'],
    ['👋', 'Someone waving', 2, 'Did you wave back? Why do you think people wave at trains?'],
    ['🏫', 'School', 2, 'Is anyone at the school today? How can you tell?'],
    ['⛽', 'Petrol station', 2, 'Can you read the prices? They are in dirhams, the money of Morocco.'],
    ['🏗️', 'Crane', 2, 'What do you think they are building?'],
    ['🛣️', 'Motorway', 2, 'Are the cars faster than our train, or slower? Watch one car to find out.'],
    ['🚧', 'Level crossing', 2, 'Who was waiting at the crossing for our train to pass?'],
    ['🏭', 'Factory chimney', 2, 'What do you think they make in that factory?'],
    ['🚓', 'Police car', 2, 'Where do you think the police car is going?'],
    ['✈️', 'Plane in the sky', 2, 'Is it going up or coming down? Is there an airport nearby?'],
    ['🌁', 'Fog or mist', 2, 'Fog is a cloud near the ground. Where do you think it goes when it disappears?'],
    // rare
    ['🐪', 'Camel', 3, 'A camel\'s hump stores fat, not water. Why might fat be useful on a long trip?'],
    ['🏔️', 'Snow on the High Atlas', 3, 'Toubkal is the highest mountain in North Africa. Why is snow only at the top?'],
    ['🌳', 'Cork oak tree', 3, 'Cork is this tree\'s bark. People peel it every 9 to 12 years. See a bare trunk?'],
    ['🪨', 'Phosphate train', 3, 'The wagons carry phosphate, a rock that helps plants grow. Morocco has more than any other country.'],
    ['🏰', 'Old city wall', 3, 'Why did old towns build thick walls with gates? How would you get in?'],
    ['🎪', 'Weekly market with tents', 3, 'Some towns are named after their market day. "Souk el Had" means Sunday market.'],
    ['🚢', 'Big ship at sea', 3, 'What do you think the ship is carrying? Where could it sail to?'],
    ['🦊', 'Fox', 3, 'Where do you think the fox lives? What does it eat?'],
    ['🐇', 'Hare or rabbit', 3, 'Hares have longer ears and legs than rabbits. Which one did you see?'],
    ['🌈', 'Rainbow', 3, 'Where is the Sun? You only see a rainbow with the Sun behind you. Check.'],
    ['☁️', 'Cloud shaped like an animal', 3, 'Does everyone see the same animal in it? What does each person see?'],
    ['🌙', 'Moon in the daytime', 3, 'Why can we sometimes see the Moon in the day? Ask Appa or Amma.'],
    ['🏟️', 'Big stadium', 3, 'What sport do you think is played there? How many people might fit inside?'],
    ['🚁', 'Helicopter', 3, 'What job do you think that helicopter is doing?'],
    ['🚒', 'Fire engine', 3, 'Is it going to a fire? Can you see smoke anywhere?'],
  ];

  // Any journey: the general list, used for other trips and for cards saved before routes existed.
  const ANY_ITEMS = [
    // often
    ['🐄', 'Cow', 1, 'Are the cows all facing the same way? Why might that be?'], ['🐑', 'Sheep', 1, 'Can you see coloured marks on the sheep? Why might a farmer put them there?'], ['🐎', 'Horse', 1, 'Is the horse wearing a coat? Why might a horse need one in winter?'], ['🚜', 'Tractor', 1, 'What job do you think the tractor is doing today?'], ['🌉', 'Bridge', 1, 'What goes under that bridge: a road, a river, or nothing at all?'],
    ['🏞️', 'River', 1, 'Which way is the river flowing? Where do you think it ends?'], ['⛪', 'Church tower or spire', 1, 'Why do you think old churches were built with tall towers?'], ['🚗', 'Red car', 1, 'Which car colour do you think is most common here? Count the next ten cars.'], ['🚲', 'Bicycle', 1, 'Is there a path just for bikes? Would you like to cycle here?'], ['🐕', 'Dog', 1, 'What is the dog doing: walking, working or playing?'],
    ['🐦', 'Bird on a wire', 1, 'Why don\'t birds get a shock when they sit on electric wires? Ask a parent.'], ['🌾', 'Field of crops', 1, 'What do you think grows in that field? What might it end up as?'], ['🚚', 'Lorry', 1, 'What do you think the lorry is carrying, and where to?'], ['🚌', 'Bus', 1, 'Where do you think this bus is going?'],
    ['🚆', 'Train going the other way', 1, 'Where do you think that train is going? Can the people on it see you?'], ['🌲', 'Forest', 1, 'Are the trees green or bare? Why do some trees keep their leaves in winter?'], ['🏡', 'Farmhouse', 1, 'What would you do all day if you lived in that farmhouse?'], ['🛣️', 'Motorway', 1, 'Are the cars faster than our train, or slower? Watch one car to find out.'],
    ['⚡', 'Electricity pylon', 1, 'Where do you think those wires are carrying electricity to?'], ['🚦', 'Traffic lights', 1, 'How do you think traffic lights know when to change? Ask a parent.'], ['🚐', 'White van', 1, 'Why do you think so many vans are white?'], ['🏗️', 'Crane', 1, 'What do you think they are building?'],
    ['⛰️', 'Hill', 1, 'What do you think you could see from the top of that hill?'], ['🌳', 'One tree alone in a field', 1, 'Why do you think the farmer left that one tree standing?'], ['🅿️', 'Car park', 1, 'How many cars are in the car park? Guess first, then count one row and multiply.'], ['🚉', 'Station we don\'t stop at', 1, 'Did you catch the station\'s name? Why do you think the train didn\'t stop?'],
    ['✈️', 'Plane in the sky', 1, 'Where do you think that plane is flying to?'], ['🕊️', 'Flock of birds', 1, 'Do the birds all turn at once? How do you think they know when to turn?'], ['🚶', 'Someone walking', 1, 'Where do you think that person is walking to?'], ['📡', 'Satellite dish', 1, 'Do the dishes all point the same way? Why might that be?'],
    ['🚇', 'Tunnel', 1, 'What do you think is above the tunnel right now: a hill, a town, a field?'], ['🎨', 'Graffiti', 1, 'Can you read any of the graffiti? Why do you think people paint near railways?'], ['🏭', 'Factory chimney', 1, 'What do you think they make in that factory?'], ['🚃', 'Parked train', 1, 'Why do you think that train is parked? Is anyone on it?'],
    // sometimes
    ['🚧', 'Level crossing', 2, 'Who was waiting at the crossing for our train to pass?'], ['🕰️', 'Station clock', 2, 'Does the station clock match a parent\'s watch?'], ['⛵', 'Boat', 2, 'Is the boat moving? Where could it go from here?'], ['🌬️', 'Wind turbine', 2, 'Why do you think wind turbines are often on hills or near the sea?'],
    ['☀️', 'Solar panels', 2, 'Which way do the solar panels face? Why that way?'], ['🦅', 'Bird of prey', 2, 'What do you think it is hunting for?'], ['👋', 'Someone waving', 2, 'Did you wave back? Why do you think people wave at trains?'], ['🐐', 'Goat', 2, 'What do you think makes goats such good climbers?'],
    ['🐖', 'Pig', 2, 'Is the pig in a field or a shed? Which would you choose if you were a pig?'], ['🐔', 'Chickens', 2, 'Can you see a hen house? What keeps chickens safe at night?'], ['🦢', 'Swan', 2, 'Is the swan alone or with others? How do swans stay warm on cold water?'], ['🏍️', 'Motorbike', 2, 'Do you think the motorbike is faster than our train?'], ['🚓', 'Police car', 2, 'Where do you think the police car is going?'],
    ['🚑', 'Ambulance', 2, 'Why does a siren sound different as it comes towards you and then goes away?'], ['🏫', 'School', 2, 'Is anyone at the school today? How can you tell?'], ['⚽', 'Football pitch', 2, 'Is anyone playing? How many goals can you see?'], ['🍇', 'Vineyard', 2, 'Why do you think grapes are often grown in rows on hillsides?'],
    ['🍎', 'Fruit trees in rows', 2, 'What fruit do you think grows there? When would it be ready to pick?'], ['⛽', 'Petrol station', 2, 'Can you read the prices? Are they higher or lower than at home?'], ['🐈', 'Cat', 2, 'Is the cat hunting, sleeping or watching the train?'], ['🎄', 'Christmas tree', 2, 'How many Christmas trees do you think you will spot today? Make a guess.'],
    ['❄️', 'Snow on the ground', 2, 'Why does snow stay longer in some places than others? Look at the shady spots.'], ['🌊', 'Lake', 2, 'Is the lake frozen? How could you tell from here?'], ['🏃', 'Someone running', 2, 'Why do you think they are running?'], ['🧥', 'Person in a red coat', 2, 'Why do you think people wear bright coats in winter?'],
    ['🌂', 'Someone with an umbrella', 2, 'Is it raining where you are? Look at the window for drops.'], ['👕', 'Washing on a line', 2, 'Can washing dry outside in winter? What do you think?'], ['🪵', 'Pile of logs', 2, 'What do you think the logs will be used for?'],
    ['🗼', 'Tall tower', 2, 'What do you think that tall tower is for?'], ['🔤', 'Sign you can\'t read', 2, 'Can you guess what the sign says from its pictures or colours?'], ['7️⃣', 'Number 7 on something', 2, 'What other numbers can you spot? What is the biggest one?'], ['🚩', 'Flag', 2, 'Whose flag is it? Ask a parent if they know the country.'],
    ['🌁', 'Fog or mist', 2, 'Fog is a cloud near the ground. Where do you think it goes when it disappears?'], ['🦆', 'Duck', 2, 'How do you think ducks keep their feet warm in cold water?'],
    // rare
    ['🏰', 'Castle', 3, 'Who do you think lived in that castle? How would you defend it?'], ['🏔️', 'Snow on a mountain', 3, 'Why is there snow on the top of the mountain but not at the bottom?'], ['🎈', 'Hot-air balloon', 3, 'How do you think a hot-air balloon goes up? And how does it come down?'], ['🦌', 'Deer', 3, 'Where do you think the deer go at night?'],
    ['🐇', 'Rabbit or hare', 3, 'Hares have longer ears and legs than rabbits. Which one did you see?'], ['🦊', 'Fox', 3, 'Where do you think the fox lives? What does it eat?'], ['🏇', 'Horse with a rider', 3, 'Where do you think they are riding to?'], ['🚒', 'Fire engine', 3, 'Is it going to a fire? Can you see smoke anywhere?'],
    ['🚁', 'Helicopter', 3, 'What job do you think that helicopter is doing?'], ['🎡', 'Big wheel', 3, 'What do you think you could see from the top of the big wheel?'], ['🗿', 'Statue', 3, 'Who do you think the statue shows? Why did people make it?'], ['⛄', 'Snowman', 3, 'How long do you think the snowman will last?'], ['🦙', 'Llama or alpaca', 3, 'Why do you think a farmer keeps llamas or alpacas? Ask a parent.'],
    ['🌈', 'Rainbow', 3, 'Where is the Sun? You only see a rainbow with the Sun behind you. Check.'], ['☁️', 'Cloud shaped like an animal', 3, 'Does everyone see the same animal in it? What does each person see?'], ['🏟️', 'Stadium', 3, 'What sport do you think is played there? How many people might fit inside?'], ['⛲', 'Fountain', 3, 'Where do you think the fountain\'s water comes from?'],
    ['🐿️', 'Squirrel', 3, 'Where do you think squirrels keep food for the winter?'], ['🛶', 'Canoe or kayak', 3, 'Would you like to paddle here? Where would you go?'], ['🚂', 'Steam train', 3, 'Why do you think some old steam trains still run today?'], ['🎅', 'Someone dressed as Father Christmas', 3, 'Why do you think they are dressed up? Where could they be going?'],
  ];
  // What to look for, for squares that are hard to picture before you have seen one. Keyed by label, so cards
  // saved in earlier versions get them too. Shown in the "Who spotted?" sheet and when a square is held down.
  const LOOK = {
    'Square minaret': 'A tall square tower beside a mosque, often with a little roof on top.',
    'Stork\'s nest': 'A big round heap of sticks on top of a pole, a pylon or a tower.',
    'White egret': 'A small white bird with a long neck, often walking beside cows.',
    'Olive trees': 'Short trees with grey-green leaves, planted in neat rows.',
    'Orange trees': 'Round, dark green trees with orange dots in them.',
    'Cactus hedge': 'A row of flat, spiky green pads along the edge of a field.',
    'Eucalyptus trees': 'Tall trees with thin grey-green leaves and peeling bark, often in a long line.',
    'Young green wheat': 'A field of short, bright green grass growing in rows.',
    'Metal rods on a roof': 'Steel bars sticking up from the top of a flat roof.',
    'Small city taxi': 'A small car painted all over in one bright colour, with a sign on its roof.',
    'Someone in a djellaba': 'A long robe down to the feet, with a pointed hood.',
    'Sign with Arabic writing': 'Curly, joined-up letters. They are read from right to left.',
    'Green-tiled roof': 'A sloping roof of shiny green tiles, often on a mosque.',
    'Bou Regreg river at Rabat': 'A wide river between Rabat and Salé, with small rowing boats on it.',
    'Mohammed VI Tower': 'A very tall glass tower near Rabat, shaped a bit like a rocket.',
    'Al Boraq fast train': 'A white and grey train with a long pointed nose and two floors.',
    'Tifinagh letters': 'Letters made of circles, crosses and lines, often on signs next to Arabic.',
    'Three-wheeled motorbike': 'A motorbike with a small cart behind it on two back wheels.',
    'Fruit pickers': 'People on ladders or under trees, filling baskets or sheets with fruit.',
    'Red earth': 'Fields and hills where the soil is red-brown, not grey or yellow.',
    'Red walls of Marrakesh': 'Long pink-red walls of earth with square towers.',
    'Bird of prey': 'A brown bird with wide wings, circling slowly or hovering in one spot.',
    'Plastic greenhouses': 'Long, low tunnels of white or clear plastic in a field.',
    'Water canal': 'A straight, narrow channel of water, often with concrete sides.',
    'Water tower': 'A big tank high up on legs or on a tower, above the houses.',
    'Long goods train': 'A long train of wagons with no windows and no people.',
    'Phosphate train': 'A very long train of open wagons full of grey-white rock.',
    'Cork oak tree': 'An oak tree whose trunk is bare and red-brown where the bark was peeled.',
    'Old city wall': 'A thick wall of brown or red earth with towers and big gates.',
    'Weekly market with tents': 'Lots of tents and stalls in an open field, with crowds, cars and donkeys.',
    'Snow on the High Atlas': 'White tops on the far mountains to the south, near Marrakesh.',
    'Electricity pylon': 'A tall metal tower that holds up power cables.',
    'Church tower or spire': 'A tall tower on a church. A spire is a pointed top.',
    'Wind turbine': 'A tall white pole with three long blades that turn.',
    'Solar panels': 'Flat, dark blue or black panels on a roof or in a field.',
    'Vineyard': 'Rows of short, twisty plants tied to wires.',
    'Level crossing': 'A place where a road crosses the railway, with barriers and lights.',
  };
  const lookOf = (cell) => (cell && (cell.look || LOOK[cell.l])) || '';
  // Her own square (one per card): a word and one of these pictures.
  const OWN_EMOJI = ['🐦', '🐐', '🌳', '🌸', '🏠', '🕌', '🚗', '🚲', '🧱', '🎈', '⭐', '❓'];
  const MIX = { 4: [7, 6, 3], 5: [10, 9, 5] };
  // Spotter challenges: guess a number about the world outside, then count it together. [text, minutes or 0, count text]
  // Race: the closest guess earns a wild stamp. Team: agree a range (highest at most 2 x lowest + 1); inside it earns one.
  const MOROCCO_CHALLENGES = [
    ['How many storks\' nests will we pass in the next 10 minutes? Look on poles, pylons and towers.', 10],
    ['How many minarets will you see in the next 5 minutes?', 5],
    ['How many stations until the next big city: Rabat, Casablanca or Marrakesh? Count every station, even if we don\'t stop.', 0, 'Count each station out loud as we pass it. Stop counting at the big city.'],
    ['How many minutes until we see the Atlantic Ocean? Look at the clock now. (Already past Casablanca? Tap Skip.)', 0, 'When someone sees the sea, look at the clock again. How many minutes was it?'],
    ['The next olive grove: how many olive trees are in one row?', 0, 'Pick one row together. Count the trees in it out loud.'],
    ['How many donkeys, mules and horses will you see in the next 10 minutes?', 10],
    ['The next group of white egrets or storks in a field: how many birds are in it?', 0],
    ['The next flock of sheep and goats: how many animals are in it?', 0, 'Count fast and together. Then say which you think is closest.'],
    ['The next town: on the roof with the most satellite dishes, how many are there?', 0],
    ['How many houses with metal rods on the roof will you see in the next 5 minutes?', 5],
    ['How many cactus hedges will you see in the next 10 minutes?', 10],
    ['How many Moroccan flags will you see in the next 15 minutes?', 15],
    ['How many palm trees will you see in the next 5 minutes?', 5],
    ['The next station: how many letters are in its name in French letters? Guess before you see the sign.', 0, 'Read the sign together. Count the letters of the name in French letters.'],
    ['The next train that passes going the other way: how many carriages will it have?', 0],
    ['How many minutes until the train next stops at a station? Look at a watch or clock now, and check when it stops.', 0, 'When the train stops, look at the clock again. How many minutes was it?'],
    ['The next station you stop at: how many people are waiting on the platform? Guess as the train slows down.', 0],
    ['How many rivers or streams will you cross in the next 15 minutes?', 15],
  ];
  const ANY_CHALLENGES = [
    ['The next field with animals in it: how many animals are in it?', 0],
    ['The next train that passes going the other way: how many carriages will it have?', 0],
    ['How many minutes until the train next stops at a station? Look at a watch or clock now, and check when it stops.', 0, 'When the train stops, look at the clock again. How many minutes was it?'],
    ['How many bridges will you go under or over in the next 10 minutes?', 10],
    ['How many tunnels will you go through before the next station?', 0],
    ['How many red cars will you see in the next 5 minutes?', 5],
    ['How many birds will you see in the next 3 minutes? Count each bird, even in a flock if you can.', 3],
    ['The next big building you pass: how many windows are on the side facing you?', 0],
    ['How many pylons, wind turbines and tall towers will you see in the next 5 minutes? Count them all.', 5],
    ['How many people will you see outside in the next 3 minutes?', 3],
    ['The next station you stop at: how many people are waiting on the platform? Guess as the train slows down.', 0],
    ['How many rivers or streams will you cross in the next 15 minutes?', 15],
    ['How many lorries and vans will you see in the next 5 minutes?', 5],
    ['The next town or village: how many church towers or spires can you see?', 0],
    ['How many level crossings will you pass in the next 15 minutes?', 15],
    ['The next water you see: how many boats are on it?', 0],
    ['How many houses with solar panels will you see in the next 5 minutes?', 5],
    ['How many horses, cows and sheep will you see in the next 5 minutes? Count every animal.', 5],
  ];
  // A saved card keeps the items it was dealt (each cell stores its own emoji, label and wonder). The route only
  // chooses the list for new cards and the challenge list. Saves from before routes existed load as 'any'.
  const ROUTES = {
    morocco: { label: '🇲🇦 Morocco train (Fes to Marrakesh)', items: MOROCCO_ITEMS, challenges: MOROCCO_CHALLENGES },
    any: { label: '🌍 Any journey', items: ANY_ITEMS, challenges: ANY_CHALLENGES },
  };
  const routeOf = (s) => ROUTES[(s && s.route) || 'any'] || ROUTES.any;
  const KEY = 'spotter:state';

  function makeCard(size, items) {
    const [a, b, c] = MIX[size];
    const tier = (t, n) => TD.shuffle(items.filter((x) => x[2] === t)).slice(0, n);
    const picks = TD.shuffle(tier(1, a).concat(tier(2, b), tier(3, c))).map(([e, l, t, w]) => ({ e, l, t, w }));
    if (size === 5) picks.splice(12, 0, null); // free centre
    return { cells: picks, marks: picks.map((x) => (x ? -1 : -2)), lines: [], full: false };
  }

  function allLines(size) {
    const L = [];
    for (let r = 0; r < size; r++) L.push(Array.from({ length: size }, (_, c) => r * size + c));
    for (let c = 0; c < size; c++) L.push(Array.from({ length: size }, (_, r) => r * size + c));
    L.push(Array.from({ length: size }, (_, i) => i * size + i));
    L.push(Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));
    return L;
  }

  const CSS = `
  .game-spotter .sp-tabs { display:flex; gap:8px; margin-bottom:10px; }
  .game-spotter .sp-tab { flex:1; min-height:52px; border-radius:14px; border:3px solid var(--pc); background:#fff; color:var(--ink);
    font-weight:800; padding:4px 8px; display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1.15; opacity:.7; }
  .game-spotter .sp-tab small { font-weight:700; color:var(--muted); font-size:.78rem; }
  .game-spotter .sp-tab.on { opacity:1; background:var(--pc); color:#fff; box-shadow:0 4px 0 color-mix(in srgb, var(--pc) 65%, black); }
  .game-spotter .sp-tab.on small { color:rgba(255,255,255,.85); }
  .game-spotter .sp-rule { text-align:center; font-weight:700; color:var(--muted); font-size:.92rem; margin:0 0 8px; }
  .game-spotter .sp-ticket { --pc:var(--rail); width:min(100%, 640px, calc(100vh - 300px)); margin:0 auto; border-radius:22px; padding:10px;
    background:linear-gradient(160deg, color-mix(in srgb, var(--pc) 85%, white), color-mix(in srgb, var(--pc) 75%, black));
    box-shadow:0 8px 0 color-mix(in srgb, var(--pc) 55%, black), 0 18px 30px rgba(0,0,0,.18); position:relative; }
  @supports (height: 100dvh) { .game-spotter .sp-ticket { width:min(100%, 640px, calc(100dvh - 300px)); } }
  .game-spotter .sp-head { color:#fff; font-weight:800; display:flex; justify-content:space-between; align-items:center; padding:0 6px 8px; font-size:1rem; }
  .game-spotter .sp-head span:last-child { font-size:.85rem; opacity:.9; }
  .game-spotter .sp-grid { container-type:inline-size; display:grid; grid-template-columns:repeat(var(--n), 1fr); gap:6px;
    background:repeating-linear-gradient(45deg, rgba(255,255,255,.06) 0 8px, transparent 8px 16px); border-radius:14px; }
  .game-spotter .sp-cell { position:relative; aspect-ratio:1; border:0; border-radius:12px; padding:3px; overflow:hidden;
    background:linear-gradient(180deg, #fffdf8, #f3ecdf); box-shadow:inset 0 -3px 0 rgba(0,0,0,.08), 0 2px 3px rgba(0,0,0,.15);
    display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; color:var(--ink); transition:transform .12s; }
  .game-spotter .sp-cell:active { transform:scale(.95); }
  .game-spotter .sp-cell .e { font-size:calc(100cqw / var(--n) * .36); line-height:1; filter:drop-shadow(0 2px 1px rgba(0,0,0,.18)); }
  .game-spotter .sp-cell .l { font-size:max(9px, calc(100cqw / var(--n) * .115)); font-weight:800; line-height:1.1; text-align:center;
    display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; position:relative; z-index:1; }
  .game-spotter .sp-cell.marked .l { text-shadow:0 0 3px #fff, 0 0 3px #fff, 0 0 2px #fff; }
  .game-spotter .sp-cell .tier { position:absolute; top:3px; right:5px; font-size:max(8px, calc(100cqw / var(--n) * .09)); color:#c89a1d; letter-spacing:-1px; }
  .game-spotter .sp-cell.free { background:radial-gradient(circle at 50% 40%, #fff3c4, #f2b632); }
  .game-spotter .sp-cell.marked { background:linear-gradient(180deg, color-mix(in srgb, var(--mc) 16%, white), color-mix(in srgb, var(--mc) 28%, white)); }
  .game-spotter .sp-cell.marked .e { opacity:.7; }
  .game-spotter .sp-cell { -webkit-touch-callout:none; -webkit-user-select:none; user-select:none; }
  .game-spotter .sp-cell.own { outline:3px dotted var(--ink); outline-offset:-5px; }
  .game-spotter .sp-cell .fin { position:absolute; bottom:3px; left:50%; transform:translateX(-50%); background:#3b2a00; color:#fff; font-size:max(10px, calc(100cqw / var(--n) * .1));
    font-weight:800; border-radius:99px; padding:1px 6px; white-space:nowrap; z-index:2; }
  .game-spotter .sp-grid.wild .sp-cell.marked, .game-spotter .sp-grid.wild .sp-cell.free { opacity:.45; }
  .game-spotter .sp-face { background:rgba(255,255,255,.18); color:#fff; border:2px solid rgba(255,255,255,.6); border-radius:99px; min-height:44px; padding:2px 12px;
    font-weight:800; font-size:.85rem; margin-left:auto; margin-right:8px; position:relative; }
  .game-spotter .sp-face::after { content:''; position:absolute; inset:-6px -2px; }
  .game-spotter .sp-ticket { transition:transform .45s cubic-bezier(.3,.8,.3,1); }
  .game-spotter .sp-ticket.faced { transform:rotate(180deg); }
  .game-spotter .sp-look { background:#eef6f8; border-radius:12px; padding:8px 12px; font-weight:600; }
  .game-spotter .sp-guesses { display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:10px; margin-top:10px; }
  .game-spotter .sp-guesses label { display:flex; flex-direction:column; gap:4px; font-weight:800; color:var(--pc, var(--ink)); }
  .game-spotter .sp-guesses input { font-size:1.4rem; font-weight:800; text-align:center; min-height:52px; border:3px solid var(--pc, var(--line)); border-radius:12px; width:100%; }
  .game-spotter .sp-locked { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin:8px 0; }
  .game-spotter .sp-locked span { border:2px solid var(--pc, var(--line)); border-radius:99px; padding:4px 12px; font-weight:800; background:#fff; }
  .game-spotter .sp-real { display:flex; gap:10px; align-items:end; justify-content:center; flex-wrap:wrap; margin-top:10px; }
  .game-spotter .sp-real label { display:flex; flex-direction:column; gap:4px; font-weight:800; }
  .game-spotter .sp-real input { font-size:1.4rem; font-weight:800; text-align:center; min-height:52px; width:120px; border:3px solid var(--ink); border-radius:12px; }
  .game-spotter .sp-msg { min-height:1.4em; text-align:center; font-weight:700; color:#8a2d0e; margin-top:6px; }
  .game-spotter .sp-day { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; max-height:30vh; overflow:auto; text-align:left; }
  .game-spotter .sp-day span { border:2px solid var(--mc, var(--line)); border-radius:99px; padding:3px 10px; font-weight:700; font-size:.92rem; background:#fff; }
  .game-spotter .sp-own-e { display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; }
  .game-spotter .sp-own-e button { font-size:1.7rem; min-height:52px; border-radius:12px; border:2px solid var(--line); background:#fff; }
  .game-spotter .sp-own-e button.on { border:3px solid var(--rail); background:#e7f1f3; }
  .game-spotter .sp-stamp { position:absolute; top:4%; left:4%; width:40%; aspect-ratio:1; border-radius:50%; border:3px solid var(--mc); color:#fff;
    display:flex; align-items:center; justify-content:center; font-size:calc(100cqw / var(--n) * .2); font-weight:900;
    transform:rotate(-14deg); background:color-mix(in srgb, var(--mc) 85%, black); box-shadow:0 2px 3px rgba(0,0,0,.25); pointer-events:none; z-index:2; }
  .game-spotter .sp-stamp.new { animation:sp-stamp .35s cubic-bezier(.2,1.6,.4,1); }
  @keyframes sp-stamp { from { transform:rotate(-14deg) scale(2.2); opacity:0; } to { transform:rotate(-14deg) scale(1); opacity:1; } }
  .game-spotter .sp-cell.inline { box-shadow:0 0 0 3px #f2b632, 0 0 14px 2px rgba(242,182,50,.9); }
  .game-spotter .sp-wonder { max-width:640px; margin:8px auto 0; display:flex; gap:12px; align-items:center; text-align:left;
    background:linear-gradient(135deg, #eef6f8, #f4effb); border:2px solid #c9d9e4; border-radius:16px; padding:10px 14px; }
  .game-spotter .sp-wonder.new { animation:sp-fade .35s ease-out; }
  @keyframes sp-fade { from { opacity:0; } to { opacity:1; } }
  .game-spotter .sp-wonder .we { font-size:2.2rem; line-height:1; }
  .game-spotter .sp-status { text-align:center; font-weight:800; margin:14px 0 6px; min-height:2.7em; display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:6px; }
  .game-spotter .sp-sheet { position:fixed; inset:0; z-index:95; background:rgba(20,30,38,.45); display:flex; align-items:flex-end; justify-content:center; }
  .game-spotter .sp-sheet-in { background:#fff; width:min(560px, 100%); border-radius:22px 22px 0 0; padding:20px 18px calc(22px + env(safe-area-inset-bottom));
    display:flex; flex-direction:column; gap:12px; text-align:center; animation:sp-up .22s ease-out; }
  @keyframes sp-up { from { transform:translateY(100%); } to { transform:none; } }
  .game-spotter .sp-sheet-in .big-e { font-size:3.4rem; line-height:1; }
  .game-spotter .sp-who { display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:10px; }
  .game-spotter .sp-who .btn { background:var(--pc); border-color:var(--pc); color:#fff; box-shadow:0 3px 0 color-mix(in srgb, var(--pc) 60%, black); }
  .game-spotter .sp-confetti { position:fixed; inset:0; pointer-events:none; z-index:120; overflow:hidden; }
  .game-spotter .sp-confetti i { position:absolute; top:-40px; font-style:normal; font-size:28px; animation:sp-fall linear forwards; }
  @keyframes sp-fall { to { transform:translateY(110vh) rotate(540deg); } }
  .game-spotter .sp-chal { max-width:640px; margin:10px auto 0; background:#fffaf0; border:2px solid #e0c98a; border-radius:16px; padding:12px 14px; box-shadow:0 3px 0 #e0c98a; }
  .game-spotter .sp-chal h3 { margin:0 0 6px; font-size:1.05rem; }
  .game-spotter .sp-chal .q { font-weight:800; font-size:1.1rem; line-height:1.35; }
  .game-spotter .sp-chal .clock { font-size:1.6rem; font-weight:800; font-variant-numeric:tabular-nums; text-align:center; margin:6px 0; }
  .game-spotter .sp-chal .sp-who .btn:not(.on) { background:#fff; color:var(--ink); border:3px solid var(--pc); box-shadow:0 3px 0 color-mix(in srgb, var(--pc) 40%, white); }
  .game-spotter .sp-chal .sp-who .btn.on { opacity:1; outline:3px solid var(--ink); outline-offset:2px; }
  .game-spotter .sp-cell.wildable { animation:sp-glow 2.4s ease-in-out infinite; box-shadow:0 0 0 2px #f2b632; }
  @media (prefers-reduced-motion: reduce) { .game-spotter .sp-cell.wildable { animation:none; box-shadow:0 0 0 3px #f2b632; } .game-spotter .sp-ticket { transition:none; } }
  @keyframes sp-glow { 50% { box-shadow:0 0 0 3px #f2b632, 0 0 12px rgba(242,182,50,.8); } }
  .rd-spotter { display:block; width:100%; max-width:340px; height:auto; margin:10px auto; }
  @media (max-width:520px) { .game-spotter .sp-tab { min-height:48px; font-size:.95rem; }
    .game-spotter .sp-cell { padding:2px; gap:1px; }
    .game-spotter .sp-cell .e { font-size:calc(100cqw / var(--n) * .28); }
    .game-spotter .sp-cell .l { font-size:max(11.5px, calc(100cqw / var(--n) * .115)); line-height:1.05; overflow-wrap:anywhere; hyphens:auto; letter-spacing:-.01em; } }
  @media (min-width:900px) and (orientation:landscape) {
    .game-spotter .sp-play { display:grid; grid-template-columns:auto minmax(300px, 1fr); gap:22px; align-items:start; }
    .game-spotter .sp-play .sp-ticket { width:min(600px, calc(100vh - 210px)); margin:0; }
    @supports (height: 100dvh) { .game-spotter .sp-play .sp-ticket { width:min(600px, calc(100dvh - 210px)); } }
    .game-spotter .sp-side .sp-status { margin-top:4px; font-size:1.1rem; }
    .game-spotter .sp-side .sp-wonder, .game-spotter .sp-side .sp-chal { margin-left:0; margin-right:0; }
    .game-spotter .sp-side .sp-btns { flex-direction:column; align-items:stretch; }
  }`;

  const COACH = [
    'Which squares on your card could you see in a town? Which only in the countryside?',
    'Which squares are you closest to a line with? What do you need to spot next?',
    'What comes next on the trip: a station, a river, a city, the sea? Which squares might that give you?',
    'Is there a square you have stopped looking for? Look again.',
    'You have a wild stamp. Which square is hardest to see? Which one would finish a line?',
    'Before you guess a number: what do you already know? How many did you see last time?',
  ];

  // Rules picture: a 4 by 4 Morocco card with the top row stamped. [emoji, stamped]
  const RD_CARD = [['🐦', 1], ['🫒', 1], ['🕌', 1], ['🐑', 1], ['🐪', 0], ['🚕', 1], ['🌈', 0], ['🌵', 0],
    ['🐴', 0], ['🚄', 0], ['🦊', 0], ['🚆', 1], ['🌊', 0], ['🌴', 0], ['🏔️', 0], ['🐄', 0]];

  TD.register({
    id: 'spotter',
    title: 'Window Spotter',
    icon: '🔭',
    kind: 'table',
    players: '2–3',
    time: 'all day',
    skills: ['observation', 'teamwork'],
    coach: COACH,
    debrief: [
      'What was the hardest square to find? Where did you finally see it?',
      'What did you spot out of the window that was not on any card?',
      'Which Wonder question did you want to know more about?',
      'What did you see today that you never see at home?',
      'In the challenges, whose guesses were closest? How did they work out their guess?',
    ],
    blurb: 'Bingo with the window. Spot a stork, a minaret or a camel and mark it on your card.',
    rules: `
      <h3>Goal</h3>
      <p class="goal">Spot the things on your card out of the window. Fill a line.</p>
      <h3>Setting up</h3>
      <p>Type your names. Choose the route, Team or Race, and a card size.</p>
      <p><b>Team</b>: one card for everyone. <b>Race</b>: a card each.</p>
      <h3>When you spot something</h3>
      <ol>
        <li>Point at it and say it: "Stork, there!"</li>
        <li>Someone else must see it too. If not, it does not count.</li>
        <li>Tap the square. Tap who spotted it. In Race, the iPad asks whose card it goes on.</li>
        <li>The square gets a stamp in your colour.</li>
        <li>Read the Wonder question out loud. Talk about it.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">Race: the first full card wins the day. Team: fill the card before Marrakesh.</p>
      <h3>Picture</h3>
      <svg class="rd-spotter" viewBox="0 0 340 340" role="img" aria-label="A card with the top row complete" style="display:block;width:100%;max-width:340px;height:auto;margin:10px auto">
        <rect x="0" y="0" width="340" height="340" rx="22" fill="#1f4e5f"/>
        <g font-size="34" text-anchor="middle">
          ${RD_CARD.map(([e, m], i) => {
            const x = 14 + (i % 4) * 80, y = 14 + Math.floor(i / 4) * 80;
            const hi = i < 4;
            return `<rect x="${x}" y="${y}" width="72" height="72" rx="12" fill="${m ? '#fde3d8' : '#fffdf8'}" ${hi ? 'stroke="#f2b632" stroke-width="5"' : ''}/>`
              + `<text x="${x + 36}" y="${y + 48}" opacity="${m ? 0.5 : 1}">${e}</text>`
              + (m ? `<circle cx="${x + 36}" cy="${y + 36}" r="24" fill="none" stroke="#e4572e" stroke-width="4"/><text x="${x + 36}" y="${y + 47}" font-size="30" font-weight="900" fill="#e4572e">✓</text>` : '');
          }).join('')}
        </g>
      </svg>
      <p>The top row is all stamped. That is a line.</p>
      <p>Look at the left column. The stork is stamped. Spot a camel, a donkey and the sea. Then that column is a second line too.</p>
      <hr>
      <h3>More about winning</h3>
      <ul>
        <li>A <b>line</b> is a row across, a column down, or a corner-to-corner diagonal.</li>
        <li>In Race, the first line gets a cheer. Keep going for a full card.</li>
        <li>Near the end of the ride, tap <b>Finish for today</b>.</li>
        <li>No full card in Race? The most lines wins. Then the most stamps.</li>
        <li>Tapped the wrong square? Tap it again to take the stamp off.</li>
        <li>Not sure what a square looks like? Hold it down.</li>
        <li><b>↻ Turn</b> on the card turns it round for the person across the table.</li>
      </ul>
      <h3>Choosing the route</h3>
      <p><b>Morocco train</b> has things you can see between Fes and Marrakesh. <b>Any journey</b> works on other trips. A saved card keeps its squares.</p>
      <h3>Tips</h3>
      <ul>
        <li>Squares with ★ are harder to find.</li>
        <li>Squares with ★★ are rare. You might see them once all day.</li>
        <li>Look out of both sides of the train.</li>
        <li>The sea comes between Rabat and Casablanca. Look right, to the west.</li>
        <li>Palm trees, red earth and mountains come near Marrakesh.</li>
        <li>Storks love the flat, wet farmland round Kenitra.</li>
      </ul>
      <h3>Spotter challenges</h3>
      <p>Tap <b>Challenge</b> for a guessing job. Everyone guesses first and types the guess in. Then you count out of the window, type the real count, and the iPad checks.</p>
      <ul>
        <li><b>Race:</b> say your guesses out loud. The closest guess earns a <b>wild stamp</b>. Equally close? Both earn one.</li>
        <li><b>Team:</b> agree a lowest and a highest number. Double the lowest and add one. The highest can't be more than that.</li>
        <li>So 5 to 11 is fine. 5 to 20 is not. If the count is inside, the team earns a wild stamp.</li>
        <li>A wild stamp goes on any empty square. Pick a rare one, or one that finishes a line.</li>
      </ul>
      <h3>Wonder questions</h3>
      <p>Each stamp shows a Wonder question, like "Why do storks build on tall poles?" Talk about it. Ask Appa or Amma what they think.</p>
      <h3>For a younger player</h3>
      <p>Play Team on a 4 by 4 card first. Grown-ups can say "I think I see something on our card."</p>
      <h3>Make it yours</h3>
      <ul>
        <li>In Team, whoever spots the most squares chooses the next game.</li>
        <li>Draw your own 4 by 4 card on paper. Score a point for each square you see.</li>
        <li>Tap <b>✏️ Add your own square</b> to swap one square for something you choose, like "a stork flying". One per card. Is the game better?</li>
      </ul>
      <h3>Fun facts</h3>
      <ul>
        <li>Storks nest up high so foxes and dogs can't reach the eggs. A tall pole also gives a good view of food.</li>
        <li>Storks come back to the same nest each year. They add new sticks, so old nests get huge.</li>
        <li>In Marrakesh there is an old house called Dar Bellarj. The name means "House of the Stork".</li>
        <li>Tifinagh is the alphabet of the Amazigh languages. Some letters look like circles, crosses and lines.</li>
        <li>Many signs in Morocco use Arabic, Tifinagh and French. That is three alphabets.</li>
        <li>From Kenitra to Casablanca the line runs near the Atlantic coast.</li>
        <li>Bingo started as a lottery game in Italy about 500 years ago.</li>
      </ul>
      <h3>Saving</h3>
      <p>Your cards are saved all day. Play other games and come back.</p>`,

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
      })('spotter');
      const { h } = TD;
      if (!document.getElementById('css-spotter')) document.head.appendChild(h('style', { id: 'css-spotter' }, CSS));
      let st = TD.store.get(KEY, null);
      let mode = TD.store.get('spotter:mode', 'team');
      let size = TD.store.get('spotter:size', 5);
      let route = TD.store.get('spotter:route', 'morocco');
      if (!ROUTES[route]) route = 'morocco';
      const save = () => TD.store.set(KEY, st);
      const timeouts = [], extras = [];
      // One challenge deck per route, so each list is drawn without repeats. 'any' keeps the old deck key.
      const decks = {};
      const chDeck = () => {
        const r = (st && st.route) || 'any';
        return decks[r] || (decks[r] = TD.deck(r === 'any' ? 'spotter:challenge' : 'spotter:challenge:' + r, routeOf(st).challenges));
      };
      let wildMode = false, chIv = null;
      // The challenge clock (a TD.timer counting to a saved end time). stopCh() stops it, so it never rings after the page changes.
      const stopCh = () => { if (chIv) { chIv.stop(); chIv = null; } };
      let ownMode = false;  // choosing a square to swap for her own thing
      let showFin = false;  // wild mode: "Which finish a line?" was tapped
      let pressT = 0, pressed = false; // a held square shows what to look for
      const WILD = -3, WILD_C = '#c9911a';
      const stamped = (m) => m >= 0 || m === WILD;
      const slot = () => (st.mode === 'race' ? st.tab : 0);
      const wildLeft = () => (st.wild && st.wild[slot()]) || 0;

      function setup() {
        TD.clear(root);
        const modeSeg = h('div', { class: 'seg' }), sizeSeg = h('div', { class: 'seg' }), routeSeg = h('div', { class: 'seg' });
        const draw = () => {
          TD.clear(modeSeg); TD.clear(sizeSeg); TD.clear(routeSeg);
          Object.keys(ROUTES).forEach((k) =>
            routeSeg.appendChild(h('button', { class: 'seg-btn' + (route === k ? ' on' : ''), onclick: () => { route = k; TD.store.set('spotter:route', k); draw(); } }, ROUTES[k].label)));
          [['team', '🤝 Team: one card'], ['race', '🏁 Race: a card each']].forEach(([k, l]) =>
            modeSeg.appendChild(h('button', { class: 'seg-btn' + (mode === k ? ' on' : ''), onclick: () => { mode = k; TD.store.set('spotter:mode', k); draw(); } }, l)));
          [[4, 'Small 4×4'], [5, 'Big 5×5']].forEach(([n, l]) =>
            sizeSeg.appendChild(h('button', { class: 'seg-btn' + (size === n ? ' on' : ''), onclick: () => { size = n; TD.store.set('spotter:size', n); draw(); } }, l)));
        };
        draw();
        const extra = h('div', { class: 'stack' }, h('h3', null, 'Route'), routeSeg, h('h3', null, 'How to play'), modeSeg, h('h3', null, 'Card size'), sizeSeg,
          h('p', { class: 'muted small' }, 'Your cards are saved. You can play other games and come back all day.'));
        TD.playerSetup(root, { id: 'spotter', min: 2, max: 3, extra, startLabel: 'Make the cards' }, (players) => {
          const n = mode === 'race' ? players.length : 1;
          st = { route, mode, size, players, cards: Array.from({ length: n }, () => makeCard(size, ROUTES[route].items)), tab: 0, wild: Array(n).fill(0), ch: null };
          save();
          play();
        });
        root.appendChild(tour.button());
      }

      function sheet(...kids) {
        const s = h('div', { class: 'sp-sheet', onclick: (e) => { if (e.target === s) s.remove(); } }, h('div', { class: 'sp-sheet-in' }, kids));
        root.appendChild(s);
        return s;
      }

      // Round 5 motion (td-fx): a stamp flies from the spotter's name to the square, the count rolls on, and a new
      // line or a full card lights up on the card itself. No pop-up screens for lines.
      const fxOn = () => !!(TD.fx && !TD.fx.still());
      const sfx = (n) => { if (TD.sound) TD.sound(n); };
      // A pause, instant with reduced motion.
      const pause = (ms) => (TD.fx && !TD.fx.still() && window.gsap ? new Promise((res) => window.gsap.to({}, { duration: ms / 1000, onComplete: res })) : Promise.resolve());
      // Squares light up one after another (step ms apart) and each gives a small pop. About 0.5 s for a line.
      const lightUp = (els, color, step) => Promise.all(els.map((el, k) => pause(k * step).then(() => {
        if (!el.isConnected) return null;
        el.classList.add('td-fx-glow'); el.style.setProperty('--td-glow', color);
        return TD.fx.pop(el, { scale: 1.1 });
      })));
      let flash = null; // a one-off status line shown by the next play()
      let endT = 0;     // counts end-of-game timers, so a later repaint can cancel a pending end card

      // What a new stamp did: { line: [cells] } for a new line, { full, firstFull } for a full card, or null.
      function checkWins(card, who) {
        const lines = allLines(st.size);
        const done = (i) => card.marks[i] !== -1;
        let newLine = null;
        lines.forEach((ln) => {
          const k = ln.join(',');
          if (!card.lines.includes(k) && ln.every(done)) { card.lines.push(k); newLine = ln; }
        });
        if (!card.full && card.marks.every((m) => m !== -1)) {
          card.full = true;
          // Race: only the first full card wins the day; later ones are still worth a cheer.
          const firstFull = st.mode === 'race' && !st.dayWinner;
          if (firstFull) st.dayWinner = who;
          save();
          return { full: true, firstFull };
        }
        if (newLine) {
          save();
          const first = st.mode === 'race' && st.cards.filter((c) => c.lines.length).length === 1 && card.lines.length === 1;
          flash = '⭐ ' + (st.mode === 'race' ? who + ' has a line! ' : 'A line! ') + (first ? 'First line of the day. Now go for a full card.' : 'Lines so far: ' + card.lines.length + '. Keep going for a full card.');
          return { line: newLine };
        }
        return null;
      }

      // After play() has drawn the card: the new stamp arrives, the count rolls, and lines light up.
      function showStamp(i, ev, color, who, from) {
        const grid = root.querySelector('.sp-grid');
        const cellEl = grid && grid.children[i];
        const stamp = cellEl && cellEl.querySelector('.sp-stamp');
        const head = root.querySelector('.sp-head span:last-child');
        const card = st.cards[st.mode === 'race' ? st.tab : 0];
        const got = card.marks.filter(stamped).length, total = card.cells.filter(Boolean).length;
        const fmt = (v) => '✓ ' + Math.round(v) + ' of ' + total;
        const arrive = stamp && from && TD.fx
          ? (stamp.classList.remove('new'), TD.fx.move(stamp, null, { from, duration: 0.4 }).then(() => TD.fx.pop(cellEl, { scale: 1.08, sound: 'place' })))
          : (sfx('place'), null);
        const steps = [arrive, head && TD.fx ? TD.fx.count(head, got - 1, got, { format: fmt }) : null];
        Promise.all(steps).then(() => {
          if (!ev || !grid.isConnected || !TD.fx) return null;
          if (ev.line) { sfx('chime'); return lightUp(ev.line.map((k) => grid.children[k]), color, 70); }
          if (ev.full) {
            sfx('win-soft');
            TD.fx.burst(grid, color, { n: 14, spread: 90 });
            return lightUp(Array.from(grid.children), color, 25);
          }
          return null;
        }).then(() => {
          if (!ev || !ev.full) return;
          const n = ++endT;
          (fxOn() ? pause(500) : Promise.resolve()).then(() => {
            if (n !== endT || !grid.isConnected) return;
            const race = st.mode === 'race';
            if (!race) TD.gameOver({ title: 'You filled the whole card!', sub: 'Every square spotted. Well done, team.', color, coop: true });
            else if (ev.firstFull) TD.gameOver({ title: who + ' filled the whole card!', sub: 'The first full card. ' + who + ' wins the day.', color,
              winner: st.players.find((p) => p.name === who) || who, players: st.players });
          });
        });
      }

      function play() {
        TD.clear(root);
        const multi = st.mode === 'race';
        const card = st.cards[multi ? st.tab : 0];
        const owner = multi ? st.players[st.tab] : null;
        const color = owner ? owner.color : '#1f4e5f';

        if (multi) {
          root.appendChild(h('div', { class: 'sp-tabs' }, st.players.map((p, i) => {
            const c = st.cards[i];
            const got = c.marks.filter(stamped).length;
            return h('button', { class: 'sp-tab' + (i === st.tab ? ' on' : ''), style: '--pc:' + p.color,
              onclick: () => { st.tab = i; wildMode = false; ownMode = false; save(); TD.beep('tick'); play(); } },
              p.name, h('small', null, got + ' spotted' + (c.lines.length ? ' · ' + c.lines.length + ' line' + (c.lines.length > 1 ? 's' : '') : '')));
          })));
        }
        root.appendChild(h('p', { class: 'sp-rule' }, '👉 Point and say it. Someone else has to see it too.'));

        const grid = h('div', { class: 'sp-grid' + (wildMode || ownMode ? ' wild' : ''), style: '--n:' + st.size });
        // Wild mode, after "Which finish a line?": empty squares that would complete a line get a small tag.
        const finishes = (i) => allLines(st.size).some((ln) => ln.includes(i) && ln.every((k) => k === i || card.marks[k] !== -1));
        const inLine = new Set();
        card.lines.forEach((k) => k.split(',').forEach((i) => inLine.add(+i)));
        card.cells.forEach((cell, i) => {
          if (!cell) {
            grid.appendChild(h('div', { class: 'sp-cell free' + (inLine.has(i) ? ' inline' : '') },
              h('span', { class: 'e' }, '🚆'), h('span', { class: 'l' }, 'Free')));
            return;
          }
          const m = card.marks[i];
          const mc = m >= 0 ? st.players[m].color : m === WILD ? WILD_C : null;
          const btn = h('button', {
            class: 'sp-cell' + (stamped(m) ? ' marked' : '') + (inLine.has(i) ? ' inline' : '') + ((wildMode || ownMode) && m === -1 ? ' wildable' : '') + (cell.own ? ' own' : ''),
            style: mc ? '--mc:' + mc : null,
            'aria-label': cell.l + (m >= 0 ? ', spotted' : m === WILD ? ', wild stamp' : ''),
            onclick: () => { if (pressed) { pressed = false; return; } tap(i); },
          },
          cell.t > 1 ? h('span', { class: 'tier' }, cell.t === 3 ? '★★' : '★') : null,
          h('span', { class: 'e' }, cell.e), h('span', { class: 'l' }, cell.l),
          stamped(m) ? h('span', { class: 'sp-stamp' + (i === play.justMarked ? ' new' : '') }, m === WILD ? '★' : '✓') : null,
          wildMode && showFin && m === -1 && finishes(i) ? h('span', { class: 'fin' }, '→ line') : null);
          // Hold a square to see what to look for.
          let sx = 0, sy = 0;
          const clear = () => { clearTimeout(pressT); pressT = 0; };
          btn.addEventListener('pointerdown', (e) => {
            clear(); pressed = false; sx = e.clientX; sy = e.clientY;
            pressT = setTimeout(() => { pressT = 0; pressed = true; lookSheet(cell); }, 550);
          });
          btn.addEventListener('pointermove', (e) => { if (pressT && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) clear(); });
          ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => btn.addEventListener(t, clear));
          btn.addEventListener('contextmenu', (e) => e.preventDefault());
          grid.appendChild(btn);
        });
        const freshStamp = play.justMarked >= 0;
        play.justMarked = -1;

        const got = card.marks.filter(stamped).length;
        const total = card.cells.filter(Boolean).length;
        // The card is the hero. In iPad landscape the status, challenge and buttons sit beside it instead of below the fold.
        const side = h('div', { class: 'sp-side' });
        // "↻ Face me" turns this card round for the person across the table; remembered per card owner by name.
        const faceKey = owner ? owner.name : 'team';
        const faced = !!(st.face && st.face[faceKey]);
        const ticket = h('div', { class: 'sp-ticket' + (faced ? ' faced' : ''), style: '--pc:' + color, 'data-turn-card': '' },
          h('div', { class: 'sp-head' }, h('span', null, '🔭 ' + (owner ? owner.name + "'s card" : 'Team card')),
            h('button', { class: 'sp-face', 'aria-label': 'Turn the card round', onclick: () => {
              st.face = Object.assign({}, st.face, { [faceKey]: !(st.face && st.face[faceKey]) }); save();
              ticket.classList.toggle('faced', !!st.face[faceKey]); sfx('tap');
            } }, '↻ Turn'),
            h('span', null, '✓ ' + got + ' of ' + total)),
          grid);
        root.appendChild(h('div', { class: 'sp-play' }, ticket, side));

        let status;
        if (ownMode) status = '✏️ Tap an empty square to swap it for your own thing.';
        else if (wildMode) status = '⭐ Tap an empty square for your wild stamp. Which is hardest to see? Which finishes a line?';
        else if (flash) status = flash;
        else if (card.full) status = '🎉 Full card! ' + (multi ? (st.dayWinner === owner.name ? owner.name + ' wins the day.' : st.dayWinner + ' was first to a full card.') : 'Every square spotted.');
        else if (card.lines.length) status = '⭐ Lines: ' + card.lines.length + '. Keep going for a full card.';
        else status = 'Fill a row, a column or a diagonal to make a line.';
        flash = null;
        side.appendChild(h('div', { class: 'sp-status' }, status,
          wildMode && !showFin ? h('button', { class: 'btn ghost', onclick: () => { showFin = true; TD.beep('tick'); play(); } }, 'Which finish a line?') : null));
        if (st.wonder && st.wonder.card === (multi ? st.tab : 0)) {
          side.appendChild(h('div', { class: 'sp-wonder' + (freshStamp ? ' new' : '') }, h('span', { class: 'we' }, st.wonder.e),
            h('div', null, h('b', null, '🔭 Wonder: '), st.wonder.w)));
        }
        if (!multi) {
          const counts = st.players.map((p) => card.marks.filter((m) => m === p.index).length);
          side.appendChild(h('p', { class: 'center small' }, st.players.map((p, i) => [i ? ' · ' : null,
            h('b', { style: 'color:' + p.color }, p.name), ' spotted ' + counts[i] + ' ✓'])));
        }
        if (st.ch) side.appendChild(challengePanel());
        const w = wildLeft();
        side.appendChild(h('div', { class: 'row center mt sp-btns' },
          w && !card.full && !ownMode ? h('button', { class: 'btn sun sp-wildbtn', onclick: () => { wildMode = !wildMode; showFin = false; TD.beep('tick'); play(); } },
            wildMode ? 'Cancel wild stamp' : '⭐ Use a wild stamp (' + w + ')') : null,
          !card.own && !card.full && !wildMode ? h('button', { class: 'btn ghost sp-ownbtn', onclick: () => { ownMode = !ownMode; TD.beep('tick'); play(); } },
            ownMode ? 'Cancel' : '✏️ Add your own square') : null,
          st.ch ? null : h('button', { class: 'btn primary', onclick: newChallenge }, '🎯 Challenge'),
          h('button', { class: w ? 'btn ghost' : 'btn sun', onclick: finishDay }, 'Finish for today'),
          h('button', { class: 'btn ghost', onclick: askNew }, 'New cards')));
        tour.start([
          multi ? { target: () => root.querySelector('.sp-tabs'), text: 'Everyone has a card. Tap a name to show that card.', next: true } : null,
          { target: () => root.querySelector('.sp-ticket'), text: 'Look out of the window for the things on this card.', next: true },
          { target: () => root.querySelector('.sp-cell:not(.marked):not(.free)'), text: 'See one? Point and say it. Someone else must see it too. Then tap it. Not sure what it looks like? Hold the square down.', next: true },
          { target: () => root.querySelector('.sp-status'), text: 'Fill a row, a column or a diagonal to make a line.', next: true },
          { target: () => root.querySelector('.sp-btns'), text: 'Challenge is a counting game. Finish for today ends the game. Your cards stay saved. Your go.', next: true },
        ].filter(Boolean));
      }

      // ---------- spotter challenges: guess, then count out of the window; good guessing earns a wild stamp
      function newChallenge() {
        const list = routeOf(st).challenges;
        const i = list.indexOf(chDeck().next());
        st.ch = { i, phase: 'guess', end: 0, rang: false, picks: [] };
        save(); TD.beep('tick'); play();
        const el = root.querySelector('.sp-chal');
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      function endChallenge(winners, msg) {
        stopCh();
        if (!st.wild) st.wild = Array(st.cards.length).fill(0);
        winners.forEach((k) => { st.wild[k] = (st.wild[k] || 0) + 1; });
        st.ch = null; save();
        if (winners.length) {
          const names = st.mode === 'race' ? winners.map((k) => st.players[k].name).join(' and ') : 'The team';
          flash = (msg ? msg + ' ' : '') + '⭐ ' + names + (winners.length > 1 && st.mode === 'race' ? ' earn' : ' earns') + ' a wild stamp. Put it on any empty square. Choose carefully.';
        } else if (msg) flash = msg;
        play();
        // The wild stamp arrives on its button, where it will be used.
        const wb = root.querySelector('.sp-wildbtn');
        if (winners.length && wb && TD.fx) TD.fx.pop(wb, { scale: 1.15, sound: 'chime' });
      }
      // Round 6: guesses are typed into the iPad before the count, so nobody has to remember them, and the iPad names
      // the closest. c.g = one guess per player (Race); c.lo / c.hi = the team's range. Challenges saved by older
      // versions (no c.g or c.lo) still end with the old "who was closest?" buttons.
      const num = (v) => { const n = parseInt(String(v == null ? '' : v).replace(/[^0-9]/g, ''), 10); return Number.isFinite(n) ? n : null; };
      function challengePanel() {
        stopCh();
        const c = st.ch;
        const list = routeOf(st).challenges;
        const [q, mins, countText] = list[c.i] || list[0];
        const race = st.mode === 'race';
        const box = h('div', { class: 'sp-chal' }, h('h3', null, '🎯 Spotter challenge'), h('div', { class: 'q' }, q));
        const field = (val, label, color, onIn) => {
          const inp = h('input', { type: 'text', inputmode: 'numeric', pattern: '[0-9]*', maxlength: 5, autocomplete: 'off', value: val == null ? '' : String(val), 'aria-label': label });
          inp.addEventListener('input', () => { inp.value = inp.value.replace(/[^0-9]/g, ''); onIn(num(inp.value)); });
          return h('label', { style: color ? '--pc:' + color : null }, label, inp);
        };
        if (c.phase === 'guess') {
          const msg = h('div', { class: 'sp-msg', role: 'status' });
          const go = h('button', { class: 'btn primary' }, mins ? 'Guesses locked: start the ' + mins + '-minute count' : 'Guesses locked: count now');
          let check;
          if (race) {
            if (!c.g) c.g = st.players.map(() => null);
            box.appendChild(h('p', { class: 'small mt' }, 'Everyone says a guess out loud, then types it here. Nobody can change a guess once the count starts.'));
            box.appendChild(h('div', { class: 'sp-guesses' }, st.players.map((p, k) => field(c.g[k], p.name, p.color, (n) => { c.g[k] = n; save(); check(); }))));
            check = () => { const miss = st.players.filter((_, k) => c.g[k] == null); msg.textContent = miss.length ? 'Waiting for ' + miss.map((p) => p.name).join(' and ') + '.' : ''; go.disabled = !!miss.length; };
          } else {
            box.appendChild(h('p', { class: 'small mt' }, 'Agree a range together: a lowest and a highest number. Double the lowest and add one: the highest can be no more than that.'));
            box.appendChild(h('div', { class: 'sp-guesses' },
              field(c.lo, 'Lowest', null, (n) => { c.lo = n; save(); check(); }),
              field(c.hi, 'Highest', null, (n) => { c.hi = n; save(); check(); })));
            check = () => {
              let t = '';
              if (c.lo == null || c.hi == null) t = c.lo != null ? 'With ' + c.lo + ' as the lowest, the highest can be up to ' + (2 * c.lo + 1) + '.' : '';
              else if (c.hi < c.lo) t = 'The highest must be at least the lowest.';
              else if (c.hi > 2 * c.lo + 1) t = 'Too wide. With ' + c.lo + ' as the lowest, the highest can be up to ' + (2 * c.lo + 1) + '.';
              msg.textContent = t;
              go.disabled = !(c.lo != null && c.hi != null && c.hi >= c.lo && c.hi <= 2 * c.lo + 1);
            };
          }
          go.onclick = () => { if (go.disabled) return; c.phase = 'count'; if (mins) c.end = Date.now() + mins * 60000; save(); TD.beep('good'); play(); };
          check();
          box.appendChild(msg);
          box.appendChild(h('div', { class: 'row center mt' }, go, h('button', { class: 'btn ghost', onclick: () => endChallenge([]) }, 'Skip')));
          return box;
        }
        const typed = race ? Array.isArray(c.g) && c.g.every((x) => x != null) : c.lo != null && c.hi != null;
        if (typed) box.appendChild(h('div', { class: 'sp-locked' }, race
          ? st.players.map((p, k) => h('span', { style: '--pc:' + p.color }, p.name + ': ' + c.g[k]))
          : h('span', null, 'Your range: ' + c.lo + ' to ' + c.hi)));
        // The real count is asked for when the time is up, or at once for challenges with no clock.
        const checkBox = h('div');
        const showCheck = () => {
          if (!typed || checkBox.firstChild) return;
          let real = null;
          const ok = h('button', { class: 'btn primary', disabled: true }, 'Check');
          checkBox.appendChild(h('div', { class: 'sp-real' }, field(null, 'Real count', null, (n) => { real = n; ok.disabled = n == null; }), ok));
          ok.onclick = () => {
            if (real == null) return;
            if (race) {
              const d = c.g.map((x) => Math.abs(x - real));
              const min = Math.min(...d);
              const win = d.map((x, k) => (x === min ? k : -1)).filter((k) => k >= 0);
              const who = win.map((k) => st.players[k].name + ' (' + c.g[k] + ')').join(' and ');
              endChallenge(win, 'Real count: ' + real + '. Closest: ' + who + '.');
            } else if (real >= c.lo && real <= c.hi) endChallenge([0], 'Real count: ' + real + '. Inside your range of ' + c.lo + ' to ' + c.hi + '.');
            else endChallenge([], 'Real count: ' + real + '. Your range was ' + c.lo + ' to ' + c.hi + '. Not this time: try a better range next challenge.');
          };
        };
        if (mins) {
          // The shared clock, counted to the saved end time (so it survives leaving the page): it keeps going under
          // How to play, and at the end it rings the 🔔 bell (on even when game sounds are off) and shows the wash.
          const early = typed ? h('button', { class: 'btn ghost', onclick: () => { early.remove(); showCheck(); } }, 'We have counted') : null;
          stopCh();
          const clock = TD.timer({ endsAt: c.end, total: mins * 60, controls: 'none', small: true, label: '⏱️ Counting time', doneText: 'Stop counting',
            onDone: () => { if (!c.rang) { c.rang = true; save(); } chIv = null; showCheck(); if (early) early.remove(); } });
          chIv = clock;
          box.appendChild(clock);
          box.appendChild(h('p', { class: 'small' }, countText || 'Count together. Point and say each one out loud, so everyone agrees on the number.'));
          if (early) box.appendChild(h('div', { class: 'row center' }, early));
          box.appendChild(checkBox);
        } else {
          box.appendChild(h('p', { class: 'small' }, countText || 'Count together. Point and say each one out loud, so everyone agrees on the number.'));
          box.appendChild(checkBox);
          showCheck();
        }
        if (typed) {
          box.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => endChallenge([]) }, 'Skip')));
          return box;
        }
        // A challenge saved by an older version: the guesses were on paper, so the table picks the closest.
        if (race) {
          const pick = h('div', { class: 'sp-who mt' });
          const give = h('button', { class: 'btn primary' });
          if (!Array.isArray(c.picks)) c.picks = [];
          const draw = () => {
            TD.clear(pick);
            st.players.forEach((p, k) => pick.appendChild(h('button', {
              class: 'btn' + (c.picks.includes(k) ? ' on' : ''), style: '--pc:' + p.color,
              onclick: () => { c.picks = c.picks.includes(k) ? c.picks.filter((x) => x !== k) : c.picks.concat(k); save(); TD.beep('tick'); draw(); },
            }, p.name)));
            give.disabled = !c.picks.length;
            give.textContent = c.picks.length ? 'Give the wild stamp' + (c.picks.length > 1 ? 's' : '') : 'Tap who was closest';
          };
          give.onclick = () => endChallenge(c.picks.slice());
          draw();
          box.appendChild(h('p', { class: 'small mt' }, h('b', null, 'Who guessed closest? '), 'Tap one name, or two if they were equally close.'));
          box.appendChild(pick);
          box.appendChild(h('div', { class: 'row center mt' }, give, h('button', { class: 'btn ghost', onclick: () => endChallenge([]) }, 'Skip')));
        } else {
          box.appendChild(h('p', { class: 'small mt' }, h('b', null, 'Was the real count inside your range?')));
          box.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary', onclick: () => endChallenge([0]) }, 'Yes, inside'),
            h('button', { class: 'btn ghost', onclick: () => endChallenge([]) }, 'No, not this time')));
        }
        return box;
      }

      // Hold a square: what to look for. A tap on the backdrop just after the hold (the finger lifting) is ignored.
      function lookSheet(cell) {
        if (!cell) return;
        const t0 = Date.now();
        const s = h('div', { class: 'sp-sheet', onclick: (e) => { if (e.target === s && Date.now() - t0 > 600) s.remove(); } },
          h('div', { class: 'sp-sheet-in' }, h('div', { class: 'big-e' }, cell.e), h('h2', null, cell.l),
            h('p', { class: 'sp-look' }, lookOf(cell) || 'Point and say it when you see one. Someone else has to see it too.'),
            h('button', { class: 'btn primary big', onclick: () => s.remove() }, 'OK')));
        root.appendChild(s);
        sfx('tap');
      }

      // Her own square: swap one empty square per card for something she chooses.
      function ownSheet(i) {
        const card = st.cards[st.mode === 'race' ? st.tab : 0];
        let e = OWN_EMOJI[0];
        const inp = h('input', { class: 'field', type: 'text', maxlength: 26, placeholder: 'a stork flying', 'aria-label': 'Your square' });
        const pics = h('div', { class: 'sp-own-e' });
        const drawPics = () => { TD.clear(pics); OWN_EMOJI.forEach((x) => pics.appendChild(h('button', { class: x === e ? 'on' : '', 'aria-label': 'Picture ' + x, onclick: () => { e = x; drawPics(); } }, x))); };
        drawPics();
        const ok = h('button', { class: 'btn primary big', onclick: () => {
          const l = inp.value.trim();
          if (!l) { inp.focus(); if (TD.fx) TD.fx.shake(inp); return; }
          card.cells[i] = { e, l, t: 1, w: 'This is your own square. Why did you choose it? Is it easier or harder to find than the others?', own: true };
          card.own = true; ownMode = false; save(); s.remove();
          play();
          const cellEl = root.querySelector('.sp-grid') && root.querySelector('.sp-grid').children[i];
          if (cellEl && TD.fx) TD.fx.pop(cellEl, { scale: 1.12, sound: 'place' });
        } }, 'Put it on the card');
        const s = sheet(h('h2', null, 'Your own square'),
          h('p', { class: 'muted' }, 'Swap "' + card.cells[i].l + '" for something you think you will see. One per card.'),
          inp, pics, h('div', { class: 'row center' }, ok, h('button', { class: 'btn ghost big', onclick: () => s.remove() }, 'Cancel')));
        setTimeout(() => inp.focus(), 50);
      }

      function mark(i, who, from) {
        const card = st.cards[st.mode === 'race' ? st.tab : 0];
        card.marks[i] = who.index;
        if (!card.times) card.times = {};
        card.times[i] = Date.now();
        const cell = card.cells[i];
        st.wonder = cell.w ? { e: cell.e, w: cell.w, card: st.mode === 'race' ? st.tab : 0 } : null;
        save();
        play.justMarked = i;
        const ev = checkWins(card, who.name);
        play();
        showStamp(i, ev, who.color, who.name, from);
      }

      // The sheet that asks before a stamp goes on: who spotted it (Team), or whose card it goes on (Race).
      function spottedSheet(i) {
        const multi = st.mode === 'race';
        const card = st.cards[multi ? st.tab : 0];
        const cell = card.cells[i];
        const look = lookOf(cell);
        if (!multi) {
          const s = sheet(h('div', { class: 'big-e' }, cell.e), h('h2', null, 'Who spotted "' + cell.l + '"?'),
            look ? h('p', { class: 'sp-look' }, '👀 ' + look) : null,
            h('p', { class: 'muted' }, 'Did someone else see it too?'),
            h('div', { class: 'sp-who' }, st.players.map((p) =>
              h('button', { class: 'btn big', style: '--pc:' + p.color, onclick: (e) => { const from = fxOn() ? TD.fx.where(e.currentTarget) : null; s.remove(); mark(i, p, from); } }, p.name))),
            h('button', { class: 'btn ghost', onclick: () => s.remove() }, 'Cancel'));
          return;
        }
        const owner = st.players[st.tab];
        // Other cards with the same square still empty: "It was Appa" puts the stamp on Appa's card instead.
        const others = st.players.map((p, k) => {
          if (k === st.tab) return null;
          const j = st.cards[k].cells.findIndex((x) => x && x.l === cell.l);
          return j >= 0 && st.cards[k].marks[j] === -1 ? { p, k, j } : null;
        }).filter(Boolean);
        const s = sheet(h('div', { class: 'big-e' }, cell.e),
          h('h2', null, 'Stamp "' + cell.l + '" on ', h('span', { style: 'color:' + owner.color }, owner.name + '’s'), ' card?'),
          look ? h('p', { class: 'sp-look' }, '👀 ' + look) : null,
          h('p', { class: 'muted' }, 'Did someone else see it too?'),
          h('div', { class: 'sp-who' }, h('button', { class: 'btn big', style: '--pc:' + owner.color,
            onclick: (e) => { const from = fxOn() ? TD.fx.where(e.currentTarget) : null; s.remove(); mark(i, owner, from); } }, '✓ Yes, ' + owner.name + ' saw it')),
          others.length ? h('div', { class: 'sp-who' }, others.map((o) => h('button', { class: 'btn', style: '--pc:' + o.p.color,
            onclick: () => { s.remove(); st.tab = o.k; wildMode = false; ownMode = false; save(); mark(o.j, o.p, null); } }, 'It was ' + o.p.name + ': stamp ' + o.p.name + '’s card'))) : null,
          h('button', { class: 'btn ghost', onclick: () => s.remove() }, 'Cancel'));
      }

      function tap(i) {
        const multi = st.mode === 'race';
        const card = st.cards[multi ? st.tab : 0];
        const cell = card.cells[i];
        if (ownMode) {
          if (card.marks[i] === -1) ownSheet(i); else if (TD.fx) TD.fx.shake(root.querySelector('.sp-grid').children[i], { sound: 'nope' });
          return;
        }
        if (wildMode && card.marks[i] === -1 && wildLeft()) {
          wildMode = false; showFin = false;
          st.wild[slot()]--;
          card.marks[i] = WILD;
          if (!card.times) card.times = {};
          card.times[i] = Date.now();
          save();
          play.justMarked = i;
          const owner = multi ? st.players[st.tab] : null;
          const wb = root.querySelector('.sp-wildbtn');
          const from = wb && fxOn() ? TD.fx.where(wb) : null;
          const ev = checkWins(card, owner ? owner.name : 'The team');
          play();
          showStamp(i, ev, owner ? owner.color : WILD_C, owner ? owner.name : 'The team', from);
          return;
        }
        if (stamped(card.marks[i])) {
          const s = sheet(h('div', { class: 'big-e' }, cell.e), h('h2', null, 'Take the stamp off "' + cell.l + '"?'),
            h('div', { class: 'row center' },
              h('button', { class: 'btn primary big', onclick: () => {
                if (card.marks[i] === WILD) { if (!st.wild) st.wild = Array(st.cards.length).fill(0); st.wild[slot()]++; }
                card.marks[i] = -1;
                if (card.times) delete card.times[i];
                // A removed stamp can break lines; recount them.
                card.lines = card.lines.filter((k) => k.split(',').every((x) => card.marks[+x] !== -1));
                if (card.full && st.mode === 'race' && st.dayWinner === st.players[st.tab].name) st.dayWinner = null;
                card.full = false;
                endT++;
                save(); s.remove();
                const old = root.querySelectorAll('.sp-grid')[0];
                const stampEl = old && old.children[i] && old.children[i].querySelector('.sp-stamp');
                (stampEl && TD.fx ? TD.fx.capture(stampEl, null, { sound: 'tap' }) : Promise.resolve()).then(() => play());
              } }, 'Yes, take it off'),
              h('button', { class: 'btn ghost big', onclick: () => s.remove() }, 'Keep it')));
          return;
        }
        spottedSheet(i);
      }

      // The train has arrived (or you have had enough): end with the Talk-about-it card even if no card is full.
      function finishDay() {
        const total = st.cards[0].cells.filter(Boolean).length;
        const spotted = (c) => c.marks.filter(stamped).length;
        let title, sub, color = '#1f4e5f', winner;
        if (st.mode === 'race') {
          const score = st.cards.map((c, i) => ({ i, l: c.lines.length, n: spotted(c), full: c.full }));
          const best = score.slice().sort((a, b) => (b.full - a.full) || (b.l - a.l) || (b.n - a.n))[0];
          const tied = score.filter((x) => x.full === best.full && x.l === best.l && x.n === best.n);
          if (st.dayWinner) { title = st.dayWinner + ' wins the day'; color = (st.players.find((p) => p.name === st.dayWinner) || {}).color || color; winner = st.players.find((p) => p.name === st.dayWinner) || st.dayWinner; }
          else if (tied.length > 1) { title = 'A tie between ' + tied.map((x) => st.players[x.i].name).join(' and '); winner = tied.map((x) => st.players[x.i]); }
          else { title = st.players[best.i].name + ' wins the day'; color = st.players[best.i].color; winner = st.players[best.i]; }
          sub = st.players.map((p, i) => p.name + ': ' + score[i].n + ' of ' + total + (score[i].l ? ', ' + score[i].l + ' line' + (score[i].l > 1 ? 's' : '') : '')).join(' · ') + '. Most lines wins, then most squares.';
        } else {
          title = 'Window Spotter done for today';
          const c0 = st.cards[0];
          sub = 'Your team spotted ' + spotted(c0) + ' of ' + total + ' squares' + (c0.lines.length ? ' and made ' + c0.lines.length + ' line' + (c0.lines.length > 1 ? 's' : '') : '') + '. '
            + 'Spotted: ' + st.players.map((p) => p.name + ' ' + c0.marks.filter((m) => m === p.index).length).join(' · ') + '.';
        }
        // The day in order: every stamp with the time it went on (stamps from older versions have no time).
        const fmtT = (t) => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
        const day = [];
        st.cards.forEach((c) => Object.keys(c.times || {}).forEach((k) => {
          const m = c.marks[+k], cell = c.cells[+k];
          if (!cell || !stamped(m)) return;
          day.push({ t: c.times[k], e: cell.e, l: cell.l, mc: m >= 0 ? st.players[m].color : WILD_C });
        }));
        day.sort((a, b) => a.t - b.t);
        const s = sheet(h('div', { class: 'big-e' }, '🔭'), h('h2', null, 'Finish for today?'),
          day.length ? h('div', null, h('p', { class: 'small' }, h('b', null, 'Your day: '), 'what was the turning point?'),
            h('div', { class: 'sp-day' }, day.map((x) => h('span', { style: '--mc:' + x.mc }, fmtT(x.t) + ' ' + x.e + ' ' + x.l)))) : null,
          h('p', { class: 'muted' }, 'You will see the result and two questions to talk about. Your cards stay saved.'),
          h('div', { class: 'row center' },
            // Team play is cooperative: no winner, so no tally. Race passes the winner for today's tally.
            h('button', { class: 'btn primary big', onclick: () => { s.remove(); TD.gameOver(st.mode === 'race' ? { title, sub, color, winner, players: st.players } : { title, sub, color, coop: true }); } }, 'Yes, finish'),
            h('button', { class: 'btn ghost big', onclick: () => s.remove() }, 'Keep playing')));
      }

      function askNew() {
        const s = sheet(h('div', { class: 'big-e' }, '🔭'), h('h2', null, 'Start new cards?'),
          h('p', { class: 'muted' }, 'The cards you have now will be cleared.'),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { s.remove(); stopCh(); wildMode = false; ownMode = false; TD.store.del(KEY); st = null; setup(); } }, 'Yes, new cards'),
            h('button', { class: 'btn ghost big', onclick: () => s.remove() }, 'Keep playing')));
      }

      if (st && st.cards && st.players) play(); else setup();
      return () => { stopCh(); clearTimeout(pressT); timeouts.forEach(clearTimeout); extras.forEach((x) => x.remove()); tour.stop(); };
    },
  });
})();
