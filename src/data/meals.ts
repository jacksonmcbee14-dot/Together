// 50 budget-friendly meals for two (with leftovers). Static data, no database.

export type Method = 'Crockpot' | 'Oven' | 'Stovetop' | 'Air fryer';
export type Cost = 'Cheap' | 'Mid' | 'Not as cheap';
export type Ingredient = { qty: string; item: string; staple?: boolean };
export type Meal = {
  id: string; name: string; method: Method; cost: Cost; servings: number;
  prepMin: number; cookMin: number; ingredients: Ingredient[]; steps: string[];
};

export const METHODS: Method[] = ['Crockpot', 'Oven', 'Stovetop', 'Air fryer'];
export const COSTS: Cost[] = ['Cheap', 'Mid', 'Not as cheap'];

/** Regular ingredient */
const i = (qty: string, item: string): Ingredient => ({ qty, item });
/** Pantry staple (deselected by default when adding to the grocery list) */
const s = (qty: string, item: string): Ingredient => ({ qty, item, staple: true });

export const MEALS: Meal[] = [
  // ---------------- Crockpot (13) ----------------
  {
    id: 'crockpot-salsa-chicken', name: 'Salsa Chicken Tacos', method: 'Crockpot', cost: 'Cheap', servings: 4, prepMin: 5, cookMin: 240,
    ingredients: [i('1.5 lb', 'boneless chicken breasts'), i('16 oz jar', 'salsa'), s('1 packet', 'taco seasoning'), i('8', 'small flour tortillas'), i('1 cup', 'shredded cheddar'), i('1', 'lime'), i('1/2 cup', 'sour cream')],
    steps: ['Put chicken in the crockpot.', 'Sprinkle taco seasoning over it and pour the salsa on top.', 'Cook on low 4–6 hours (or high 2–3) until it shreds easily.', 'Shred with two forks right in the pot and stir into the juices.', 'Warm tortillas, fill with chicken, cheese, sour cream and a squeeze of lime.'],
  },
  {
    id: 'crockpot-chili', name: 'Weeknight Beef Chili', method: 'Crockpot', cost: 'Cheap', servings: 6, prepMin: 15, cookMin: 360,
    ingredients: [i('1 lb', 'ground beef'), i('1', 'yellow onion'), i('2 cans (15 oz)', 'kidney beans'), i('1 can (28 oz)', 'crushed tomatoes'), i('1 can (15 oz)', 'tomato sauce'), s('2 tbsp', 'chili powder'), s('1 tsp', 'cumin'), s('1 tsp', 'salt'), i('1 cup', 'shredded cheddar')],
    steps: ['Brown the beef with the diced onion in a skillet, then drain the fat.', 'Add beef to the crockpot with drained beans, tomatoes and sauce.', 'Stir in chili powder, cumin and salt.', 'Cook on low 6 hours or high 3 hours.', 'Taste and adjust salt. Top bowls with cheddar.'],
  },
  {
    id: 'crockpot-pulled-pork', name: 'BBQ Pulled Pork Sandwiches', method: 'Crockpot', cost: 'Mid', servings: 6, prepMin: 10, cookMin: 480,
    ingredients: [i('3 lb', 'pork shoulder'), i('1', 'yellow onion'), i('1.5 cups', 'BBQ sauce'), s('1 tbsp', 'brown sugar'), s('1 tsp', 'smoked paprika'), s('1 tsp', 'salt'), i('6', 'hamburger buns'), i('1 bag', 'coleslaw mix')],
    steps: ['Slice the onion and lay it in the crockpot.', 'Rub the pork with brown sugar, paprika and salt, then set it on the onions.', 'Pour 1 cup BBQ sauce over the top.', 'Cook on low 8 hours until it falls apart.', 'Shred, discard excess fat, and stir in the remaining sauce.', 'Pile on buns with coleslaw.'],
  },
  {
    id: 'crockpot-chicken-noodle', name: 'Chicken Noodle Soup', method: 'Crockpot', cost: 'Cheap', servings: 6, prepMin: 15, cookMin: 360,
    ingredients: [i('1 lb', 'boneless chicken thighs'), i('3', 'carrots'), i('3 stalks', 'celery'), i('1', 'yellow onion'), i('8 cups', 'chicken broth'), s('1 tsp', 'dried thyme'), s('1 tsp', 'salt'), i('8 oz', 'egg noodles')],
    steps: ['Chop carrots, celery and onion.', 'Add vegetables, chicken, broth, thyme and salt to the crockpot.', 'Cook on low 6 hours.', 'Pull out the chicken, shred it and return it to the pot.', 'Stir in noodles, cover and cook on high 20 minutes until tender.'],
  },
  {
    id: 'crockpot-white-chicken-chili', name: 'Creamy White Chicken Chili', method: 'Crockpot', cost: 'Cheap', servings: 6, prepMin: 10, cookMin: 300,
    ingredients: [i('1.5 lb', 'boneless chicken breasts'), i('2 cans (15 oz)', 'white beans'), i('1 can (4 oz)', 'diced green chiles'), i('1 can (15 oz)', 'corn'), i('3 cups', 'chicken broth'), s('1 tsp', 'cumin'), s('1 tsp', 'garlic powder'), i('8 oz', 'cream cheese')],
    steps: ['Add chicken, drained beans, chiles, drained corn, broth and spices to the crockpot.', 'Cook on low 5 hours.', 'Shred the chicken in the pot.', 'Stir in cubed cream cheese and cook 20 more minutes until melted.', 'Serve with tortilla chips if you have them.'],
  },
  {
    id: 'crockpot-beef-stew', name: 'Classic Beef Stew', method: 'Crockpot', cost: 'Not as cheap', servings: 6, prepMin: 20, cookMin: 480,
    ingredients: [i('2 lb', 'beef stew meat'), i('1.5 lb', 'baby potatoes'), i('4', 'carrots'), i('1', 'yellow onion'), i('3 cups', 'beef broth'), i('2 tbsp', 'tomato paste'), s('3 tbsp', 'flour'), s('1 tsp', 'dried thyme'), s('1 tsp', 'salt')],
    steps: ['Toss beef with flour and salt.', 'Chop potatoes, carrots and onion and put them in the crockpot.', 'Add the beef on top.', 'Whisk broth with tomato paste and thyme, then pour over.', 'Cook on low 8 hours until beef is tender.', 'Stir well and season to taste.'],
  },
  {
    id: 'crockpot-teriyaki-chicken', name: 'Teriyaki Chicken Rice Bowls', method: 'Crockpot', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 240,
    ingredients: [i('1.5 lb', 'boneless chicken thighs'), s('1/2 cup', 'soy sauce'), s('1/3 cup', 'brown sugar'), s('2 tbsp', 'rice vinegar'), i('3 cloves', 'garlic'), s('2 tbsp', 'cornstarch'), i('2 cups', 'white rice'), i('1 bag', 'frozen broccoli')],
    steps: ['Whisk soy sauce, brown sugar, vinegar and minced garlic.', 'Put chicken in the crockpot and pour the sauce over.', 'Cook on low 4 hours.', 'Remove chicken and chop it. Mix cornstarch with 2 tbsp water and stir into the sauce; cook on high 15 minutes to thicken.', 'Cook rice and steam broccoli.', 'Return chicken to the sauce and spoon over rice and broccoli.'],
  },
  {
    id: 'crockpot-lasagna-soup', name: 'Lasagna Soup', method: 'Crockpot', cost: 'Cheap', servings: 6, prepMin: 15, cookMin: 300,
    ingredients: [i('1 lb', 'Italian sausage'), i('1', 'yellow onion'), i('1 can (28 oz)', 'crushed tomatoes'), i('4 cups', 'chicken broth'), s('2 tsp', 'Italian seasoning'), i('8', 'lasagna noodles'), i('1 cup', 'ricotta'), i('1 cup', 'shredded mozzarella')],
    steps: ['Brown sausage with diced onion and drain.', 'Add to the crockpot with tomatoes, broth and Italian seasoning.', 'Cook on low 5 hours.', 'Break noodles into pieces, stir in, and cook on high 30 minutes.', 'Serve topped with a spoon of ricotta and mozzarella.'],
  },
  {
    id: 'crockpot-butter-chicken', name: 'Easy Butter Chicken', method: 'Crockpot', cost: 'Mid', servings: 4, prepMin: 10, cookMin: 300,
    ingredients: [i('1.5 lb', 'boneless chicken thighs'), i('1', 'yellow onion'), i('1 can (15 oz)', 'tomato sauce'), i('1 can (13 oz)', 'coconut milk'), s('2 tbsp', 'curry powder'), s('1 tsp', 'garam masala'), s('3 tbsp', 'butter'), i('2 cups', 'basmati rice'), i('4', 'naan')],
    steps: ['Dice onion and add to the crockpot with chicken.', 'Stir together tomato sauce, coconut milk, curry powder and garam masala, then pour over.', 'Add butter on top.', 'Cook on low 5 hours, then cut chicken into bites right in the sauce.', 'Serve over rice with warm naan.'],
  },
  {
    id: 'crockpot-pot-roast', name: 'Sunday Pot Roast', method: 'Crockpot', cost: 'Not as cheap', servings: 6, prepMin: 15, cookMin: 480,
    ingredients: [i('3 lb', 'chuck roast'), i('1.5 lb', 'yellow potatoes'), i('1 lb', 'carrots'), i('1', 'yellow onion'), i('1 packet', 'onion soup mix'), i('1 cup', 'beef broth'), s('1 tsp', 'salt'), s('1/2 tsp', 'pepper')],
    steps: ['Cut potatoes, carrots and onion into big chunks and put in the crockpot.', 'Season the roast with salt and pepper and set it on the vegetables.', 'Sprinkle with onion soup mix and pour broth around the edges.', 'Cook on low 8 hours.', 'Slice or pull apart and spoon the juices over everything.'],
  },
  {
    id: 'crockpot-black-bean-soup', name: 'Smoky Black Bean Soup', method: 'Crockpot', cost: 'Cheap', servings: 6, prepMin: 10, cookMin: 360,
    ingredients: [i('3 cans (15 oz)', 'black beans'), i('1', 'yellow onion'), i('1', 'red bell pepper'), i('1 cup', 'salsa'), i('4 cups', 'vegetable broth'), s('2 tsp', 'cumin'), s('1 tsp', 'smoked paprika'), i('1/2 cup', 'sour cream')],
    steps: ['Drain and rinse beans.', 'Dice onion and pepper.', 'Add everything except sour cream to the crockpot.', 'Cook on low 6 hours.', 'Blend about half with an immersion blender (or mash) for a thick, creamy soup.', 'Top with sour cream.'],
  },
  {
    id: 'crockpot-honey-garlic-chicken', name: 'Honey Garlic Chicken & Potatoes', method: 'Crockpot', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 300,
    ingredients: [i('1.5 lb', 'bone-in chicken thighs'), i('1.5 lb', 'baby potatoes'), i('1/3 cup', 'honey'), s('1/3 cup', 'soy sauce'), i('5 cloves', 'garlic'), s('1 tsp', 'dried oregano'), i('1 bag', 'green beans')],
    steps: ['Halve the potatoes and put them in the crockpot.', 'Whisk honey, soy sauce, minced garlic and oregano.', 'Lay chicken on the potatoes and pour the sauce over.', 'Cook on low 5 hours.', 'Add green beans for the last 30 minutes.', 'Spoon sauce over everything when serving.'],
  },
  {
    id: 'crockpot-mac-and-cheese', name: 'Crockpot Mac & Cheese', method: 'Crockpot', cost: 'Cheap', servings: 6, prepMin: 10, cookMin: 150,
    ingredients: [i('1 lb', 'elbow macaroni'), i('3 cups', 'shredded sharp cheddar'), i('1 can (12 oz)', 'evaporated milk'), i('2 cups', 'whole milk'), s('4 tbsp', 'butter'), s('1 tsp', 'salt'), s('1/2 tsp', 'mustard powder')],
    steps: ['Butter the crockpot.', 'Add uncooked macaroni, 2.5 cups cheese, both milks, butter, salt and mustard powder.', 'Stir well.', 'Cook on low 2–2.5 hours, stirring every 30 minutes, until pasta is tender.', 'Top with remaining cheese and let it melt.'],
  },

  // ---------------- Oven (12) ----------------
  {
    id: 'oven-sheet-pan-sausage', name: 'Sheet Pan Sausage & Veggies', method: 'Oven', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 25,
    ingredients: [i('14 oz', 'smoked sausage'), i('1.5 lb', 'baby potatoes'), i('1 head', 'broccoli'), i('1', 'red bell pepper'), s('3 tbsp', 'olive oil'), s('1 tsp', 'garlic powder'), s('1 tsp', 'paprika'), s('1 tsp', 'salt')],
    steps: ['Heat oven to 425°F.', 'Quarter potatoes and microwave 4 minutes to give them a head start.', 'Slice sausage, chop broccoli and pepper.', 'Toss everything with oil and spices on a sheet pan.', 'Roast 20–25 minutes, flipping halfway, until browned.'],
  },
  {
    id: 'oven-baked-ziti', name: 'Baked Ziti', method: 'Oven', cost: 'Cheap', servings: 6, prepMin: 15, cookMin: 30,
    ingredients: [i('1 lb', 'ziti or penne'), i('1 lb', 'ground beef or Italian sausage'), i('24 oz jar', 'marinara sauce'), i('1 cup', 'ricotta'), i('2 cups', 'shredded mozzarella'), i('1/4 cup', 'grated parmesan'), s('1 tsp', 'Italian seasoning')],
    steps: ['Heat oven to 375°F and boil pasta 2 minutes short of package time.', 'Brown the meat, drain, and stir in marinara and Italian seasoning.', 'Mix drained pasta with sauce and ricotta.', 'Spread in a 9x13 dish and top with mozzarella and parmesan.', 'Bake 20–25 minutes until bubbly.'],
  },
  {
    id: 'oven-lemon-herb-chicken', name: 'Lemon Herb Roast Chicken Thighs', method: 'Oven', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 40,
    ingredients: [i('2 lb', 'bone-in chicken thighs'), i('1', 'lemon'), i('4 cloves', 'garlic'), s('2 tbsp', 'olive oil'), s('1 tsp', 'dried rosemary'), s('1 tsp', 'salt'), i('1 lb', 'carrots')],
    steps: ['Heat oven to 425°F.', 'Mix oil, lemon zest and juice, minced garlic, rosemary and salt.', 'Toss chicken and chopped carrots in the mixture.', 'Arrange skin-side up on a sheet pan.', 'Roast 35–40 minutes until skin is crisp and chicken reaches 175°F.'],
  },
  {
    id: 'oven-stuffed-peppers', name: 'Stuffed Bell Peppers', method: 'Oven', cost: 'Mid', servings: 4, prepMin: 20, cookMin: 35,
    ingredients: [i('4', 'bell peppers'), i('1 lb', 'ground beef'), i('1 cup', 'cooked rice'), i('1 can (15 oz)', 'diced tomatoes'), s('1 tsp', 'Italian seasoning'), s('1 tsp', 'salt'), i('1 cup', 'shredded mozzarella')],
    steps: ['Heat oven to 375°F. Cut tops off peppers and scoop out seeds.', 'Brown the beef and drain.', 'Stir in rice, tomatoes, seasoning and salt.', 'Stuff the peppers and stand them in a baking dish with 1/4 cup water.', 'Cover with foil and bake 25 minutes.', 'Uncover, top with cheese, and bake 10 more.'],
  },
  {
    id: 'oven-enchiladas', name: 'Chicken Enchiladas', method: 'Oven', cost: 'Cheap', servings: 4, prepMin: 15, cookMin: 25,
    ingredients: [i('3 cups', 'shredded rotisserie chicken'), i('10 oz can', 'red enchilada sauce'), i('8', 'flour tortillas'), i('2 cups', 'shredded Mexican cheese'), i('1 can (4 oz)', 'diced green chiles'), i('1/2 cup', 'sour cream')],
    steps: ['Heat oven to 375°F.', 'Mix chicken, chiles, half the cheese and 1/2 cup sauce.', 'Roll the filling into tortillas and set seam-side down in a 9x13 dish.', 'Pour the rest of the sauce over and top with remaining cheese.', 'Bake 20–25 minutes. Serve with sour cream.'],
  },
  {
    id: 'oven-meatloaf', name: 'Glazed Meatloaf', method: 'Oven', cost: 'Cheap', servings: 6, prepMin: 15, cookMin: 60,
    ingredients: [i('2 lb', 'ground beef'), i('1', 'yellow onion'), i('2', 'eggs'), i('3/4 cup', 'breadcrumbs'), i('1/2 cup', 'milk'), i('1/2 cup', 'ketchup'), s('2 tbsp', 'brown sugar'), s('1 tsp', 'salt'), i('2 lb', 'potatoes for mashing')],
    steps: ['Heat oven to 350°F.', 'Mix beef, finely diced onion, eggs, breadcrumbs, milk and salt with your hands.', 'Shape into a loaf on a lined pan.', 'Stir ketchup and brown sugar and spread on top.', 'Bake about 1 hour until 160°F inside. Rest 10 minutes.', 'Serve with mashed potatoes.'],
  },
  {
    id: 'oven-salmon', name: 'Honey Mustard Salmon & Asparagus', method: 'Oven', cost: 'Not as cheap', servings: 2, prepMin: 10, cookMin: 15,
    ingredients: [i('2 fillets (6 oz)', 'salmon'), i('1 bunch', 'asparagus'), i('2 tbsp', 'honey'), i('2 tbsp', 'Dijon mustard'), s('1 tbsp', 'olive oil'), i('1', 'lemon'), s('1/2 tsp', 'salt')],
    steps: ['Heat oven to 400°F.', 'Toss asparagus with oil and salt on a sheet pan.', 'Place salmon in the middle.', 'Mix honey and mustard and brush over the salmon.', 'Roast 12–15 minutes until salmon flakes.', 'Finish with lemon juice.'],
  },
  {
    id: 'oven-pizza-night', name: 'Homemade Sheet Pan Pizza', method: 'Oven', cost: 'Cheap', servings: 4, prepMin: 15, cookMin: 18,
    ingredients: [i('1 lb', 'store-bought pizza dough'), i('3/4 cup', 'pizza sauce'), i('2 cups', 'shredded mozzarella'), i('3 oz', 'pepperoni'), s('2 tbsp', 'olive oil'), s('1 tsp', 'Italian seasoning')],
    steps: ['Heat oven to 475°F and oil a sheet pan.', 'Stretch dough to the edges (let it rest 5 minutes if it springs back).', 'Spread sauce, then cheese, then pepperoni.', 'Sprinkle with Italian seasoning.', 'Bake 15–18 minutes until the bottom is golden.'],
  },
  {
    id: 'oven-chicken-broccoli-bake', name: 'Chicken Broccoli Rice Bake', method: 'Oven', cost: 'Cheap', servings: 6, prepMin: 10, cookMin: 50,
    ingredients: [i('1.5 lb', 'boneless chicken breasts'), i('1 cup', 'long-grain white rice'), i('1 can (10.5 oz)', 'cream of chicken soup'), i('2 cups', 'chicken broth'), i('1 bag', 'frozen broccoli'), i('1.5 cups', 'shredded cheddar'), s('1 tsp', 'garlic powder')],
    steps: ['Heat oven to 375°F.', 'Whisk soup, broth and garlic powder in a 9x13 dish.', 'Stir in uncooked rice and broccoli.', 'Lay chicken (cut into bites) on top.', 'Cover tightly with foil and bake 45 minutes.', 'Uncover, add cheese, bake 5 more minutes.'],
  },
  {
    id: 'oven-baked-potato-bar', name: 'Loaded Baked Potato Bar', method: 'Oven', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 60,
    ingredients: [i('4', 'large russet potatoes'), i('6 slices', 'bacon'), i('1 cup', 'shredded cheddar'), i('1/2 cup', 'sour cream'), i('1 bunch', 'green onions'), i('1 head', 'broccoli'), s('1 tbsp', 'olive oil'), s('1 tsp', 'salt')],
    steps: ['Heat oven to 425°F.', 'Scrub potatoes, poke with a fork, rub with oil and salt.', 'Bake directly on the rack 50–60 minutes until soft.', 'Bake bacon on a sheet pan for the last 15 minutes, then crumble.', 'Steam the broccoli.', 'Split potatoes and load with toppings.'],
  },
  {
    id: 'oven-shepherds-pie', name: 'Shepherd’s Pie', method: 'Oven', cost: 'Mid', servings: 6, prepMin: 25, cookMin: 25,
    ingredients: [i('1 lb', 'ground beef'), i('1', 'yellow onion'), i('2 cups', 'frozen peas and carrots'), i('2 tbsp', 'tomato paste'), i('1 cup', 'beef broth'), s('1 tbsp', 'Worcestershire sauce'), i('2.5 lb', 'russet potatoes'), s('4 tbsp', 'butter'), i('1/2 cup', 'milk')],
    steps: ['Heat oven to 400°F. Peel and boil potatoes until tender, then mash with butter, milk and salt.', 'Brown beef with diced onion and drain.', 'Stir in tomato paste, Worcestershire, broth and veggies; simmer 5 minutes.', 'Spread the filling in a baking dish and top with mashed potatoes.', 'Bake 20–25 minutes until the top is golden.'],
  },
  {
    id: 'oven-steak-fajitas', name: 'Sheet Pan Steak Fajitas', method: 'Oven', cost: 'Not as cheap', servings: 4, prepMin: 15, cookMin: 20,
    ingredients: [i('1.5 lb', 'flank or skirt steak'), i('3', 'bell peppers'), i('1', 'red onion'), s('1 packet', 'fajita seasoning'), s('2 tbsp', 'olive oil'), i('8', 'flour tortillas'), i('1', 'lime'), i('1', 'avocado')],
    steps: ['Heat oven to 425°F.', 'Slice steak thin against the grain; slice peppers and onion.', 'Toss everything with oil and fajita seasoning on a sheet pan.', 'Roast 15 minutes, then broil 2–3 minutes for char.', 'Squeeze lime over and serve in warm tortillas with avocado.'],
  },

  // ---------------- Stovetop (13) ----------------
  {
    id: 'stove-spaghetti', name: 'Spaghetti with Meat Sauce', method: 'Stovetop', cost: 'Cheap', servings: 6, prepMin: 10, cookMin: 30,
    ingredients: [i('1 lb', 'spaghetti'), i('1 lb', 'ground beef'), i('1', 'yellow onion'), i('3 cloves', 'garlic'), i('24 oz jar', 'marinara sauce'), s('1 tsp', 'Italian seasoning'), i('1/4 cup', 'grated parmesan')],
    steps: ['Brown beef with diced onion; drain.', 'Add minced garlic and cook 1 minute.', 'Pour in marinara and Italian seasoning; simmer 20 minutes.', 'Meanwhile cook spaghetti in salted water.', 'Toss pasta with sauce and top with parmesan.'],
  },
  {
    id: 'stove-fried-rice', name: 'Better-Than-Takeout Fried Rice', method: 'Stovetop', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 15,
    ingredients: [i('4 cups', 'cooked rice (day-old is best)'), i('3', 'eggs'), i('1.5 cups', 'frozen peas and carrots'), i('4', 'green onions'), s('3 tbsp', 'soy sauce'), s('1 tbsp', 'sesame oil'), s('2 tbsp', 'vegetable oil'), i('8 oz', 'ham or leftover chicken')],
    steps: ['Heat oil in a big skillet over high heat.', 'Scramble the eggs, then push them aside.', 'Add peas and carrots and diced ham; cook 3 minutes.', 'Add rice and press it into the pan; let it crisp 2 minutes before stirring.', 'Stir in soy sauce, sesame oil and sliced green onions.'],
  },
  {
    id: 'stove-chicken-alfredo', name: 'Chicken Alfredo', method: 'Stovetop', cost: 'Mid', servings: 4, prepMin: 10, cookMin: 25,
    ingredients: [i('1 lb', 'fettuccine'), i('1 lb', 'boneless chicken breasts'), s('3 tbsp', 'butter'), i('3 cloves', 'garlic'), i('1.5 cups', 'heavy cream'), i('1 cup', 'grated parmesan'), s('1 tsp', 'salt'), s('1/2 tsp', 'pepper')],
    steps: ['Cook fettuccine in salted water.', 'Season sliced chicken with salt and pepper and cook in 1 tbsp butter until done; set aside.', 'Melt remaining butter, add minced garlic for 30 seconds.', 'Add cream and simmer 3 minutes, then whisk in parmesan.', 'Toss with pasta and chicken, loosening with pasta water if needed.'],
  },
  {
    id: 'stove-beef-stroganoff', name: 'Ground Beef Stroganoff', method: 'Stovetop', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 25,
    ingredients: [i('1 lb', 'ground beef'), i('8 oz', 'mushrooms'), i('1', 'yellow onion'), i('2 cups', 'beef broth'), s('2 tbsp', 'flour'), i('3/4 cup', 'sour cream'), i('12 oz', 'egg noodles'), s('1 tbsp', 'Worcestershire sauce')],
    steps: ['Cook noodles and drain.', 'Brown beef with diced onion and sliced mushrooms; drain.', 'Sprinkle flour over and stir 1 minute.', 'Add broth and Worcestershire; simmer until thickened, about 5 minutes.', 'Turn off heat and stir in sour cream.', 'Serve over noodles.'],
  },
  {
    id: 'stove-chicken-stir-fry', name: 'Chicken & Veggie Stir-Fry', method: 'Stovetop', cost: 'Cheap', servings: 4, prepMin: 15, cookMin: 15,
    ingredients: [i('1 lb', 'boneless chicken breasts'), i('1 bag (16 oz)', 'frozen stir-fry vegetables'), s('1/4 cup', 'soy sauce'), i('2 tbsp', 'honey'), s('1 tbsp', 'cornstarch'), i('2 cloves', 'garlic'), s('2 tbsp', 'vegetable oil'), i('2 cups', 'white rice')],
    steps: ['Start the rice.', 'Whisk soy sauce, honey, cornstarch, minced garlic and 1/4 cup water.', 'Cook bite-size chicken in hot oil until browned and cooked through.', 'Add vegetables and cook 4–5 minutes.', 'Pour in the sauce and stir until glossy and thick.', 'Serve over rice.'],
  },
  {
    id: 'stove-tomato-soup-grilled-cheese', name: 'Tomato Soup & Grilled Cheese', method: 'Stovetop', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 25,
    ingredients: [i('1 can (28 oz)', 'crushed tomatoes'), i('1', 'yellow onion'), i('2 cups', 'chicken or vegetable broth'), i('1/2 cup', 'heavy cream'), s('4 tbsp', 'butter'), i('8 slices', 'sandwich bread'), i('8 slices', 'cheddar cheese'), s('1 tsp', 'sugar')],
    steps: ['Cook diced onion in 2 tbsp butter until soft.', 'Add tomatoes, broth and sugar; simmer 15 minutes.', 'Blend until smooth and stir in cream.', 'Butter bread, build sandwiches with cheese, and cook in a skillet over medium until golden on both sides.', 'Dunk away.'],
  },
  {
    id: 'stove-sausage-pasta', name: 'Creamy Cajun Sausage Pasta', method: 'Stovetop', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 20,
    ingredients: [i('14 oz', 'smoked sausage'), i('12 oz', 'penne'), i('1', 'bell pepper'), i('1 can (15 oz)', 'diced tomatoes'), i('1 cup', 'heavy cream'), s('2 tsp', 'Cajun seasoning'), i('1/2 cup', 'grated parmesan')],
    steps: ['Cook penne.', 'Brown sliced sausage in a skillet; add sliced pepper and cook 3 minutes.', 'Add tomatoes and Cajun seasoning; simmer 5 minutes.', 'Stir in cream and parmesan.', 'Toss in pasta and serve.'],
  },
  {
    id: 'stove-chicken-quesadillas', name: 'Chicken Quesadillas', method: 'Stovetop', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 15,
    ingredients: [i('2 cups', 'shredded rotisserie chicken'), i('8', 'flour tortillas'), i('2 cups', 'shredded Mexican cheese'), i('1 can (15 oz)', 'black beans'), i('1 cup', 'salsa'), i('1/2 cup', 'sour cream'), s('1 tsp', 'taco seasoning')],
    steps: ['Toss chicken with taco seasoning and 2 tbsp water.', 'On half of each tortilla layer cheese, chicken and drained beans; fold.', 'Cook in a dry skillet over medium 2–3 minutes per side until crisp and melty.', 'Cut into wedges.', 'Serve with salsa and sour cream.'],
  },
  {
    id: 'stove-shrimp-tacos', name: 'Garlic Lime Shrimp Tacos', method: 'Stovetop', cost: 'Not as cheap', servings: 4, prepMin: 15, cookMin: 8,
    ingredients: [i('1 lb', 'shrimp, peeled'), i('3 cloves', 'garlic'), i('2', 'limes'), s('1 tsp', 'chili powder'), s('2 tbsp', 'olive oil'), i('8', 'corn tortillas'), i('2 cups', 'shredded cabbage'), i('1/2 cup', 'sour cream')],
    steps: ['Mix sour cream with the juice of half a lime for a quick crema.', 'Toss shrimp with chili powder and salt.', 'Cook garlic in oil 30 seconds, add shrimp and cook 2 minutes per side.', 'Squeeze lime over the shrimp.', 'Warm tortillas and fill with cabbage, shrimp and crema.'],
  },
  {
    id: 'stove-red-beans-rice', name: 'Red Beans & Rice', method: 'Stovetop', cost: 'Cheap', servings: 6, prepMin: 10, cookMin: 35,
    ingredients: [i('14 oz', 'andouille or smoked sausage'), i('2 cans (15 oz)', 'red kidney beans'), i('1', 'yellow onion'), i('1', 'green bell pepper'), i('2 stalks', 'celery'), i('2 cups', 'chicken broth'), s('2 tsp', 'Cajun seasoning'), i('2 cups', 'long-grain white rice')],
    steps: ['Start the rice.', 'Brown sliced sausage in a pot.', 'Add diced onion, pepper and celery; cook 5 minutes.', 'Add beans with their liquid, broth and Cajun seasoning.', 'Simmer 20 minutes, mashing some beans to thicken.', 'Serve over rice.'],
  },
  {
    id: 'stove-ramen-upgrade', name: 'Upgraded Ramen Bowls', method: 'Stovetop', cost: 'Cheap', servings: 2, prepMin: 5, cookMin: 10,
    ingredients: [i('2 packs', 'instant ramen'), i('2', 'eggs'), i('2 cups', 'baby spinach'), i('2', 'green onions'), s('1 tbsp', 'soy sauce'), s('1 tsp', 'sesame oil'), i('1 tbsp', 'sriracha')],
    steps: ['Boil eggs 6.5 minutes, then cool in cold water and peel.', 'Cook noodles per package with half the seasoning packet.', 'Stir in soy sauce, sesame oil and spinach until wilted.', 'Divide into bowls.', 'Top with halved eggs, green onions and sriracha.'],
  },
  {
    id: 'stove-chicken-curry', name: 'Coconut Chicken Curry', method: 'Stovetop', cost: 'Mid', servings: 4, prepMin: 10, cookMin: 25,
    ingredients: [i('1.5 lb', 'boneless chicken thighs'), i('1', 'yellow onion'), i('3 cloves', 'garlic'), s('2 tbsp', 'curry powder'), i('1 can (13 oz)', 'coconut milk'), i('1 can (15 oz)', 'diced tomatoes'), i('2 cups', 'baby spinach'), i('2 cups', 'basmati rice')],
    steps: ['Start the rice.', 'Cook diced onion until soft, add garlic and curry powder for 1 minute.', 'Add bite-size chicken and cook 5 minutes.', 'Pour in coconut milk and tomatoes; simmer 15 minutes.', 'Stir in spinach until wilted. Serve over rice.'],
  },
  {
    id: 'stove-breakfast-for-dinner', name: 'Breakfast for Dinner', method: 'Stovetop', cost: 'Cheap', servings: 2, prepMin: 10, cookMin: 20,
    ingredients: [i('1.5 cups', 'pancake mix'), i('6', 'eggs'), i('6 slices', 'bacon'), i('1 cup', 'milk'), s('2 tbsp', 'butter'), i('1/2 cup', 'maple syrup'), i('1 cup', 'berries')],
    steps: ['Cook bacon in a skillet until crisp; drain on paper towels.', 'Whisk pancake mix with milk and 1 egg.', 'Cook pancakes in a buttered pan, flipping when bubbles form.', 'Scramble the remaining eggs low and slow in butter.', 'Serve with syrup and berries.'],
  },

  // ---------------- Air fryer (12) ----------------
  {
    id: 'air-chicken-tenders', name: 'Crispy Chicken Tenders', method: 'Air fryer', cost: 'Cheap', servings: 4, prepMin: 15, cookMin: 12,
    ingredients: [i('1.5 lb', 'chicken tenders'), i('2', 'eggs'), i('1 cup', 'panko breadcrumbs'), i('1/2 cup', 'grated parmesan'), s('1 tsp', 'garlic powder'), s('1 tsp', 'paprika'), s('1 tsp', 'salt'), s('', 'cooking spray')],
    steps: ['Beat eggs in one bowl; mix panko, parmesan and spices in another.', 'Dip tenders in egg, then press into the crumbs.', 'Arrange in a single layer and spray with oil.', 'Air fry at 400°F for 10–12 minutes, flipping halfway.', 'Serve with your favorite dipping sauce.'],
  },
  {
    id: 'air-salmon-bites', name: 'Teriyaki Salmon Bites', method: 'Air fryer', cost: 'Not as cheap', servings: 2, prepMin: 10, cookMin: 8,
    ingredients: [i('1 lb', 'salmon fillet'), s('3 tbsp', 'soy sauce'), i('1 tbsp', 'honey'), i('1 clove', 'garlic'), i('1 cup', 'jasmine rice'), i('1', 'cucumber'), i('2', 'green onions')],
    steps: ['Cook the rice.', 'Cut salmon into 1-inch cubes.', 'Toss with soy sauce, honey and minced garlic; let sit 5 minutes.', 'Air fry at 400°F for 7–8 minutes.', 'Serve over rice with sliced cucumber and green onions.'],
  },
  {
    id: 'air-wings', name: 'Garlic Parmesan Wings', method: 'Air fryer', cost: 'Mid', servings: 4, prepMin: 10, cookMin: 25,
    ingredients: [i('2 lb', 'chicken wings'), s('1 tbsp', 'baking powder'), s('1 tsp', 'salt'), s('3 tbsp', 'butter'), i('3 cloves', 'garlic'), i('1/3 cup', 'grated parmesan'), i('4 stalks', 'celery')],
    steps: ['Pat wings very dry; toss with baking powder and salt.', 'Air fry at 380°F for 20 minutes, flipping halfway.', 'Turn up to 400°F for 5 more minutes to crisp.', 'Melt butter with minced garlic.', 'Toss wings with garlic butter and parmesan. Serve with celery.'],
  },
  {
    id: 'air-pork-chops', name: 'Brown Sugar Pork Chops', method: 'Air fryer', cost: 'Mid', servings: 2, prepMin: 5, cookMin: 14,
    ingredients: [i('2', 'boneless pork chops (1 inch)'), s('1 tbsp', 'brown sugar'), s('1 tsp', 'paprika'), s('1/2 tsp', 'garlic powder'), s('1/2 tsp', 'salt'), s('1 tbsp', 'olive oil'), i('1 bag', 'frozen green beans')],
    steps: ['Mix brown sugar, paprika, garlic powder and salt.', 'Rub chops with oil and then the spice mix.', 'Air fry at 400°F for 12–14 minutes, flipping halfway, until 145°F.', 'Rest 5 minutes.', 'Meanwhile steam green beans and serve alongside.'],
  },
  {
    id: 'air-loaded-nachos', name: 'Air Fryer Loaded Nachos', method: 'Air fryer', cost: 'Cheap', servings: 2, prepMin: 10, cookMin: 5,
    ingredients: [i('1/2 bag', 'tortilla chips'), i('1 cup', 'shredded Mexican cheese'), i('1/2 lb', 'ground beef'), s('1 tbsp', 'taco seasoning'), i('1 can (15 oz)', 'black beans'), i('1/2 cup', 'salsa'), i('1', 'jalapeño')],
    steps: ['Brown beef with taco seasoning and a splash of water.', 'Line the air fryer basket with foil.', 'Layer chips, beef, drained beans and cheese (two layers).', 'Air fry at 350°F for 4–5 minutes until melted.', 'Top with salsa and sliced jalapeño.'],
  },
  {
    id: 'air-meatballs', name: 'Meatball Subs', method: 'Air fryer', cost: 'Cheap', servings: 4, prepMin: 15, cookMin: 12,
    ingredients: [i('1 lb', 'ground beef'), i('1', 'egg'), i('1/2 cup', 'breadcrumbs'), i('1/4 cup', 'grated parmesan'), s('1 tsp', 'Italian seasoning'), i('1.5 cups', 'marinara sauce'), i('4', 'sub rolls'), i('1 cup', 'shredded mozzarella')],
    steps: ['Mix beef, egg, breadcrumbs, parmesan and seasoning; roll into 16 balls.', 'Air fry at 375°F for 10 minutes.', 'Warm marinara and toss the meatballs in it.', 'Fill rolls with meatballs and top with mozzarella.', 'Air fry the subs 2 minutes to melt the cheese.'],
  },
  {
    id: 'air-chicken-thighs-potatoes', name: 'Crispy Chicken Thighs & Potatoes', method: 'Air fryer', cost: 'Cheap', servings: 2, prepMin: 10, cookMin: 25,
    ingredients: [i('4', 'bone-in chicken thighs'), i('1 lb', 'baby potatoes'), s('2 tbsp', 'olive oil'), s('1 tsp', 'garlic powder'), s('1 tsp', 'smoked paprika'), s('1 tsp', 'salt'), i('1 bag', 'salad greens')],
    steps: ['Halve the potatoes and toss with 1 tbsp oil and salt.', 'Rub chicken with the rest of the oil and spices.', 'Air fry potatoes at 400°F for 8 minutes.', 'Add chicken skin-side down and cook 10 minutes, flip, then 8–10 more until 175°F.', 'Serve with a quick salad.'],
  },
  {
    id: 'air-coconut-shrimp', name: 'Coconut Shrimp', method: 'Air fryer', cost: 'Not as cheap', servings: 2, prepMin: 15, cookMin: 10,
    ingredients: [i('1 lb', 'large shrimp, peeled'), s('1/3 cup', 'flour'), i('2', 'eggs'), i('3/4 cup', 'sweetened shredded coconut'), i('1/2 cup', 'panko breadcrumbs'), i('1/2 cup', 'sweet chili sauce'), i('1 cup', 'jasmine rice')],
    steps: ['Cook the rice.', 'Set up three bowls: flour, beaten eggs, coconut mixed with panko.', 'Dredge each shrimp through all three.', 'Air fry at 390°F for 8–10 minutes, flipping halfway.', 'Serve with sweet chili sauce and rice.'],
  },
  {
    id: 'air-turkey-burgers', name: 'Juicy Turkey Burgers', method: 'Air fryer', cost: 'Mid', servings: 4, prepMin: 10, cookMin: 12,
    ingredients: [i('1 lb', 'ground turkey'), s('1 tbsp', 'Worcestershire sauce'), s('1 tsp', 'garlic powder'), s('1/2 tsp', 'salt'), i('4 slices', 'cheddar cheese'), i('4', 'burger buns'), i('1', 'tomato'), i('1 head', 'lettuce')],
    steps: ['Mix turkey with Worcestershire, garlic powder and salt.', 'Shape 4 patties with a thumbprint in the middle.', 'Air fry at 375°F for 10–12 minutes, flipping halfway, to 165°F.', 'Add cheese for the last minute.', 'Build burgers with lettuce and tomato.'],
  },
  {
    id: 'air-sweet-potato-tacos', name: 'Sweet Potato & Black Bean Tacos', method: 'Air fryer', cost: 'Cheap', servings: 4, prepMin: 10, cookMin: 15,
    ingredients: [i('2', 'sweet potatoes'), i('1 can (15 oz)', 'black beans'), s('1 tbsp', 'olive oil'), s('1 tsp', 'chili powder'), s('1 tsp', 'cumin'), i('8', 'corn tortillas'), i('1', 'avocado'), i('1', 'lime')],
    steps: ['Dice sweet potatoes into 1/2-inch cubes.', 'Toss with oil, chili powder, cumin and salt.', 'Air fry at 400°F for 15 minutes, shaking halfway.', 'Warm the drained beans.', 'Fill tortillas with potatoes, beans and avocado; finish with lime.'],
  },
  {
    id: 'air-calzones', name: 'Mini Pepperoni Calzones', method: 'Air fryer', cost: 'Cheap', servings: 4, prepMin: 15, cookMin: 10,
    ingredients: [i('1 lb', 'pizza dough'), i('1 cup', 'shredded mozzarella'), i('1/2 cup', 'ricotta'), i('3 oz', 'pepperoni'), i('1 cup', 'marinara sauce'), s('1 tbsp', 'olive oil'), s('1 tsp', 'Italian seasoning')],
    steps: ['Divide dough into 4 and roll into circles.', 'Fill one half of each with ricotta, mozzarella and pepperoni.', 'Fold over and crimp the edges with a fork.', 'Brush with oil and sprinkle with Italian seasoning.', 'Air fry at 375°F for 8–10 minutes until golden. Dip in warm marinara.'],
  },
  {
    id: 'air-steak-bites', name: 'Garlic Butter Steak Bites', method: 'Air fryer', cost: 'Not as cheap', servings: 2, prepMin: 10, cookMin: 25,
    ingredients: [i('1 lb', 'sirloin steak'), s('1 tbsp', 'olive oil'), s('1 tsp', 'salt'), s('1/2 tsp', 'pepper'), s('2 tbsp', 'butter'), i('3 cloves', 'garlic'), i('1 lb', 'baby potatoes')],
    steps: ['Halve potatoes, toss with a little oil and salt, and air fry at 400°F for 15 minutes; set aside.', 'Cut steak into 1-inch cubes and toss with oil, salt and pepper.', 'Air fry at 400°F for 7–9 minutes, shaking halfway.', 'Melt butter with minced garlic.', 'Toss steak and potatoes in the garlic butter.'],
  },
];
