
import { prisma } from '../src/db.ts';

type Dish = { name: string; price: number; ingredients: string[] };

// Things that several dishes share, so they are written only once
const nachos = ['corn chips', 'melted cheese', 'jalapeños', 'pico de gallo', 'sour cream', 'spicy red sauce'];
const quesadilla = ['soft tortilla', 'Monterey Jack cheese', 'pico de gallo', 'jalapeños', 'red chili sauce', 'guacamole', 'sour cream'];
const tacoBowl = ['edible tortilla bowl', 'lettuce', 'rice', 'pickled onions', 'carrots', 'grilled jalapeños', 'corn', 'black beans', 'avocado', 'tomatoes', 'sour cream'];
const burritoBowl = ['lettuce', 'cilantro-lime rice', 'pinto beans', 'guacamole', 'pico de gallo', 'mixed cheese', 'corn', 'radish', 'sour cream'];
const salad = ['lettuce', 'cucumber', 'tomato', 'bell pepper', 'avocado', 'beans', 'corn', 'radish', 'Kalamata olives', 'Monterey Jack cheese', 'edible tortilla bowl', 'creamy dill dressing'];
const amigosTacos = ['two crispy corn or soft flour tortillas', 'cabbage mix', 'cheese', 'pico de gallo', 'red sauce', 'rice', 'salad', 'refried beans'];
const tacoSides = ['apple coleslaw', 'choice of Mexican rice, black beans or fries'];
const burrito = ['flour tortilla', 'Salsa Tijuana', 'melted cheese', 'refried beans', 'Mexican rice', 'salad', 'sour cream'];
const chimichanga = ['large crispy tortilla', 'cheese', 'sour cream', 'pickled onion', 'Salsa Tijuana', 'Mexican rice', 'house salad'];
const enchiladas = ['two soft corn tortillas', 'melted cheese', 'ancho chili sauce', 'Mexican rice', 'refried beans', 'salad'];
const tostadas = ['two crispy tortillas', 'beans', 'tomatoes', 'black olives', 'lettuce', 'guacamole', 'crema fresca', 'Monterey Jack cheese', 'guajillo chili tomato sauce', 'Mexican rice', 'house salad'];
const fajitas = ['flour or corn tortillas', 'grilled vegetables', 'guacamole', 'sour cream', 'salsa', 'cheese'];
const linguini = ['linguini', 'olive oil', 'roasted garlic', 'caramelized onions', 'lime juice', 'almonds', 'cilantro', 'avocado', 'feta'];

const menu: Record<string, Dish[]> = {
  appetizer: [
    { name: 'El Mejor Guacamole', price: 12.95, ingredients: ['avocado', 'jalapeños', 'herbs', 'citrus', 'spices', 'chips'] },
    { name: 'Calamari al Chili Cajun', price: 19.95, ingredients: ['fried calamari', 'Cajun chili spices', 'mint dip', 'chipotle mayo'] },
    { name: 'Taquitos', price: 11.95, ingredients: ['three crispy corn tortillas', 'chicken', 'lettuce', 'tomatoes', 'avocado', 'sour cream', 'feta', 'tomatillo sauce'] },
    { name: 'Alitas, 8 wings', price: 18.95, ingredients: ['chicken wings', 'al fuego salsa', 'fries'] },
    { name: 'Alitas, 12 wings', price: 25.95, ingredients: ['chicken wings', 'al fuego salsa', 'fries'] },
    { name: 'Grilled Corn', price: 9.95, ingredients: ['corn on the cob', 'chipotle mayo', 'cotija cheese', 'lime'] },
    { name: 'Jalapeños Rellenos con Queso', price: 13.95, ingredients: ['five breaded jalapeños', 'Monterey Jack cheese', 'sour cream', 'spicy red sauce'] },
    { name: 'Chili con Carne, bowl', price: 13.95, ingredients: ['kidney beans', 'ground beef', 'pico de gallo', 'cheese', 'avocado', 'sour cream', 'cilantro'] },
  ],
  nachos: [
    { name: 'Cheese Nachos', price: 17.95, ingredients: nachos },
    { name: 'Veggie Nachos', price: 20.95, ingredients: ['vegetables', ...nachos] },
    { name: 'Guacamole Nachos', price: 21.95, ingredients: ['guacamole', ...nachos] },
    { name: 'Chicken Nachos', price: 22.45, ingredients: ['pulled chicken', ...nachos] },
    { name: 'Ground Beef Nachos', price: 22.95, ingredients: ['ground beef', ...nachos] },
  ],
  quesadilla: [
    { name: 'Veggie Quesadilla', price: 15.95, ingredients: ['vegetables', ...quesadilla] },
    { name: 'Cheese Quesadilla', price: 16.95, ingredients: quesadilla },
    { name: 'Ground Beef Quesadilla', price: 16.95, ingredients: ['ground beef', ...quesadilla] },
    { name: 'Grilled Chicken Quesadilla', price: 17.95, ingredients: ['grilled chicken breast', ...quesadilla] },
    { name: 'Grilled Beef Quesadilla', price: 18.95, ingredients: ['grilled beef', ...quesadilla] },
  ],
  bowl: [
    { name: 'Veggie Taco Bowl', price: 17.95, ingredients: ['vegetables', ...tacoBowl] },
    { name: 'Chicken Taco Bowl', price: 18.95, ingredients: ['chicken', ...tacoBowl] },
    { name: 'Beef Taco Bowl', price: 19.95, ingredients: ['beef', ...tacoBowl] },
    { name: 'Grilled Chicken Burrito Bowl', price: 17.95, ingredients: ['grilled chicken', ...burritoBowl] },
    { name: 'Steak Burrito Bowl', price: 19.95, ingredients: ['steak', ...burritoBowl] },
    { name: 'Barbacoa Beef Burrito Bowl', price: 20.95, ingredients: ['barbacoa beef', ...burritoBowl] },
  ],
  salad: [
    { name: 'Mex Salad', price: 15.95, ingredients: salad },
    { name: 'Mex Salad with Grilled Chicken', price: 23.95, ingredients: ['grilled chicken', ...salad] },
    { name: 'Mex Salad with Steak', price: 24.95, ingredients: ['steak', ...salad] },
    { name: 'Mex Salad with Jumbo Shrimp', price: 25.95, ingredients: ['jumbo shrimp', ...salad] },
  ],
  tacos: [
    { name: 'Veggie Amigos Tacos', price: 14.5, ingredients: ['vegetables', ...amigosTacos] },
    { name: 'Chili con Carne Amigos Tacos', price: 14.95, ingredients: ['chili con carne', ...amigosTacos] },
    { name: 'Tinga Chicken Amigos Tacos', price: 15.5, ingredients: ['tinga chicken', ...amigosTacos] },
    { name: 'Ground Beef Amigos Tacos', price: 16.5, ingredients: ['ground beef', ...amigosTacos] },
    { name: 'Carne Asada Tacos', price: 21.95, ingredients: ['three corn tortillas', 'marinated beef', 'onion', 'radish', 'jalapeño', 'cilantro', 'Mexican rice or fries', 'pico de gallo', 'green and red sauce'] },
    { name: 'Pollo Pastor Tacos', price: 20.95, ingredients: ['three corn tortillas', 'al pastor chicken', 'onion', 'pineapple salsa', 'radish', 'jalapeño', 'cilantro', 'feta', 'Mexican rice or fries', 'pico de gallo', 'green and red sauce'] },
    { name: 'Giant Shrimp Tacos', price: 22.95, ingredients: ['three flour tortillas', 'chili lime shrimp', 'cabbage mix', 'chipotle mayo', 'pico de gallo', 'feta', 'marinated onions', 'avocado', ...tacoSides] },
    { name: 'Beef Birria Tacos', price: 22.95, ingredients: ['three corn tortillas', 'braised barbacoa beef', 'melted cheese', 'onion', 'cilantro', 'radish', 'consommé dip', ...tacoSides] },
    { name: 'Lamb Birria Tacos', price: 24.95, ingredients: ['three corn tortillas', 'braised lamb', 'onion', 'cilantro', 'radish', 'salsa verde', 'mint', 'cheese mix', ...tacoSides] },
    { name: 'Baja Fish Tacos', price: 21.95, ingredients: ['three flour tortillas', 'battered fish', 'red cabbage', 'lettuce', 'chipotle mayo', 'pickled onion', 'feta', 'pico de gallo', 'lime', ...tacoSides] },
    { name: 'Tacos Gordo', price: 22.95, ingredients: ['three corn tortillas', 'chipotle shrimp', 'melted cheese', 'lettuce', 'red cabbage', 'pineapple salsa', 'avocado', 'marinated onions', ...tacoSides] },
    { name: 'Pollo Caliente Tacos', price: 20.95, ingredients: ['three flour tortillas', 'crispy chicken', 'mango', 'jalapeño', 'cilantro', 'lettuce', 'onion', 'chipotle mayo', ...tacoSides] },
  ],
  burrito: [
    { name: 'Veggie Burrito', price: 17.95, ingredients: ['vegetables', ...burrito] },
    { name: 'Chili con Carne Burrito', price: 17.95, ingredients: ['chili con carne', ...burrito] },
    { name: 'Tinga Chicken Burrito', price: 18.95, ingredients: ['tinga chicken', ...burrito] },
    { name: 'Ground Beef Burrito', price: 19.95, ingredients: ['ground beef', ...burrito] },
    { name: 'Chicken Breast Burrito', price: 19.95, ingredients: ['chicken breast', ...burrito] },
    { name: 'Steak Burrito', price: 20.95, ingredients: ['steak', ...burrito] },
    { name: 'Jumbo Shrimp Burrito', price: 22.95, ingredients: ['jumbo shrimp', ...burrito] },
    { name: 'Seafood Burrito', price: 21.95, ingredients: ['large tortilla', 'seafood', 'Salsa Cremosa', 'garlic', 'mushrooms', 'melted cheese', 'rice', 'salad'] },
  ],
  chimichanga: [
    { name: 'Veggie Chimichanga', price: 18.95, ingredients: ['vegetables', ...chimichanga] },
    { name: 'Chicken Breast Chimichanga', price: 20.95, ingredients: ['chicken breast', ...chimichanga] },
    { name: 'Steak Chimichanga', price: 21.95, ingredients: ['steak', ...chimichanga] },
  ],
  enchiladas: [
    { name: 'Spinach Enchiladas', price: 17.95, ingredients: ['spinach', ...enchiladas] },
    { name: 'Chicken Enchiladas', price: 18.95, ingredients: ['chicken', ...enchiladas] },
    { name: 'Barbacoa Beef Enchiladas', price: 19.95, ingredients: ['barbacoa beef', ...enchiladas] },
    { name: 'Tomatillo Verde Enchiladas', price: 20.95, ingredients: ['two soft corn tortillas', 'choice of spinach, chicken or barbacoa beef', 'spicy green tomatillo sauce', 'sour cream', 'pickled onions', 'feta', 'Monterey Jack cheese'] },
    { name: 'Mexican Flag Enchiladas', price: 23.95, ingredients: ['three enchiladas', 'pulled chicken', 'spinach', 'barbacoa beef', 'ancho chili sauce', 'tomatillo sauce', 'sour cream', 'rice', 'avocado', 'beans', 'salad'] },
  ],
  tostadas: [
    { name: 'Veggie Tostadas', price: 16.95, ingredients: ['vegetables', ...tostadas] },
    { name: 'Tinga Chicken Tostadas', price: 17.95, ingredients: ['tinga chicken', ...tostadas] },
    { name: 'Ground Beef Tostadas', price: 18.95, ingredients: ['ground beef', ...tostadas] },
  ],
  fajitas: [
    { name: 'Veggie Fajitas', price: 19.95, ingredients: fajitas },
    { name: 'Chicken Fajitas', price: 24.95, ingredients: ['grilled chicken', ...fajitas] },
    { name: 'Steak Fajitas', price: 25.95, ingredients: ['grilled steak', ...fajitas] },
    { name: 'Shrimp Fajitas', price: 26.95, ingredients: ['shrimp', ...fajitas] },
    { name: 'Steak and Chicken Fajitas', price: 27.95, ingredients: ['grilled steak', 'grilled chicken', ...fajitas] },
    { name: 'Chicken and Shrimp Fajitas', price: 27.95, ingredients: ['grilled chicken', 'shrimp', ...fajitas] },
    { name: 'Steak and Shrimp Fajitas', price: 28.95, ingredients: ['grilled steak', 'shrimp', ...fajitas] },
    { name: 'Steak, Chicken and Shrimp Fajitas', price: 31.95, ingredients: ['grilled steak', 'grilled chicken', 'shrimp', ...fajitas] },
  ],
  pasta: [
    { name: 'Linguini Avocado Verde with Chicken', price: 22.95, ingredients: ['chicken breast', ...linguini] },
    { name: 'Linguini Avocado Verde with Shrimp', price: 23.95, ingredients: ['shrimp', ...linguini] },
    { name: 'Amigos Poblanos del Mar', price: 23.95, ingredients: ['linguini', 'seafood', 'roasted garlic', 'poblano pepper sauce', 'Cajun shrimp'] },
  ],
  chicken: [
    { name: 'Pollo Chipotle', price: 19.95, ingredients: ['grilled chipotle chicken', 'Mexican rice', 'apple coleslaw', 'pico de gallo', 'black beans', 'corn', 'cucumber', 'guacamole', 'fried jalapeños', 'salad'] },
    { name: 'Pollo Boom Boom', price: 20.95, ingredients: ['chicken stuffed with spinach and cheese', 'creamy poblano sauce', 'corn', 'green beans', 'almonds', 'lime-cilantro rice'] },
    { name: 'Pollo Mango', price: 20.95, ingredients: ['chicken breast marinated in orange juice', 'mango and jalapeño sauce', 'rice', 'steamed vegetables'] },
  ],
  seafood: [
    { name: 'Shrimp Skewers', price: 22.95, ingredients: ['jumbo shrimp', 'garlic', 'chili adobo sauce', 'corn tortillas', 'cilantro-lime rice', 'salad'] },
    { name: 'Camarones Chipotle', price: 24.95, ingredients: ['jumbo shrimp', 'garlic-chipotle sauce', 'tomatoes', 'pickled onions', 'lime-cilantro rice', 'vegetables'] },
    { name: 'Salmon Avocado', price: 29.95, ingredients: ['baked salmon', 'lime and avocado sauce', 'cherry tomatoes', 'mint', 'green beans', 'almonds', 'lime-cilantro rice'] },
    { name: 'Salmon y Camarones', price: 33.95, ingredients: ['grilled salmon', 'three chipotle garlic shrimp', 'lime-cilantro rice', 'vegetables', 'mango salsa'] },
  ],
  burger: [
    { name: 'Veggie Burger', price: 16.95, ingredients: ['vegetarian patty', 'guacamole', 'lettuce', 'tomato', 'onion', 'ancho chile aioli', 'bun', 'fries'] },
    { name: 'Smash Burger', price: 18.95, ingredients: ['double beef patty', 'lettuce', 'red onion', 'tomato', 'cheese', 'ancho chile aioli', 'bun', 'fries'] },
    { name: 'Tex-Mex Pollo Burger', price: 18.95, ingredients: ['grilled chicken breast', 'lettuce', 'onion', 'tomato', 'cheese', 'avocado', 'ancho chile aioli', 'bun', 'fries'] },
    { name: 'Taco Burger', price: 20.95, ingredients: ['double beef patty', 'lettuce', 'pico de gallo', 'jalapeño', 'guacamole', 'ancho chile aioli', 'Monterey Jack cheese', 'corn tostaditas', 'bun', 'fries'] },
  ],
  dessert: [
    { name: 'Churros', price: 8.95, ingredients: ['cinnamon', 'hazelnut chocolate sauce'] },
    { name: 'Tres Leches Cake', price: 10.95, ingredients: ['vanilla cake', 'may contain traces of nuts'] },
    { name: 'Chocolate Mousse', price: 10.95, ingredients: ['dark chocolate mousse', 'chocolate ganache', 'cocoa powder', 'may contain traces of nuts'] },
  ],
  side: [
    { name: 'Side of Tortillas, 2', price: 1.25, ingredients: [] },
    { name: 'Side of Sour Cream', price: 2.25, ingredients: [] },
    { name: 'Side of Jalapeños', price: 2.25, ingredients: [] },
    { name: 'Side of Cheese', price: 3.5, ingredients: [] },
    { name: 'Chips and Salsa', price: 4.25, ingredients: [] },
    { name: 'Side of Guacamole', price: 4.5, ingredients: [] },
    { name: 'Mexican Rice', price: 4.95, ingredients: [] },
    { name: 'Fries', price: 4.95, ingredients: [] },
    { name: 'Refried Beans', price: 4.95, ingredients: [] },
    { name: 'Black Beans', price: 5.25, ingredients: [] },
    { name: 'Lime-Cilantro Rice', price: 5.95, ingredients: [] },
    { name: 'Sweet Potato Fries', price: 6.5, ingredients: [] },
    { name: 'House Salad', price: 6.95, ingredients: [] },
  ],
  drink: [
    { name: 'Soft Drink', price: 4.25, ingredients: [] },
    { name: 'Jarritos', price: 6.95, ingredients: [] },
  ],
};

// Convert dish names into IDs
function toId(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
}

const dishes = Object.entries(menu).flatMap(([category, items]) =>
  items.map(({ name, price, ingredients }) => ({
    id: toId(name),
    name,
    category,
    priceCents: Math.round(price * 100),
    ingredients,
  })),
);

// Restaurant tables
const tables = [
  { capacity: 2 },
  { capacity: 2 },
  { capacity: 2 },
  { capacity: 4 },
  { capacity: 4 },
  { capacity: 4 },
  { capacity: 4 },
  { capacity: 6 },
  { capacity: 6 },
  { capacity: 8 },
  { capacity: 8 },
];

async function main() {
  // Replace existing menu
  const [removedMenu, addedMenu] = await prisma.$transaction([
    prisma.menuItem.deleteMany(),
    prisma.menuItem.createMany({ data: dishes }),
  ]);

  console.log(
    `Removed ${removedMenu.count} old dishes and added ${addedMenu.count} menu items.`,
  );

  // Add tables without deleting existing tables or reservations
  const addedTables = await prisma.table.createMany({
    data: tables,
  });

  console.log(`Added ${addedTables.count} restaurant tables.`);
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
