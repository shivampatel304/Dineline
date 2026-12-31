import { Router } from 'express';

export const menuRouter = Router();

interface MenuItem {
  id: string;
  name: string;
  category: 'starter' | 'main' | 'dessert' | 'drink';
  price: number; // Canadian dollars
  ingredients: string[];
  available: boolean;
}

const menu: MenuItem[] = [
  {
    id: 'guacamole',
    name: 'Guacamole and chips',
    category: 'starter',
    price: 11,
    ingredients: ['avocado', 'lime', 'onion', 'cilantro', 'corn chips'],
    available: true,
  },
  {
    id: 'chicken-tacos',
    name: 'Chicken tacos',
    category: 'main',
    price: 17,
    ingredients: ['corn tortillas', 'grilled chicken', 'onion', 'cilantro', 'salsa verde'],
    available: true,
  },
  {
    id: 'veggie-burrito',
    name: 'Veggie burrito',
    category: 'main',
    price: 16,
    ingredients: ['flour tortilla', 'black beans', 'rice', 'peppers', 'cheese'],
    available: true,
  },
  {
    id: 'churros',
    name: 'Churros',
    category: 'dessert',
    price: 9,
    ingredients: ['flour', 'sugar', 'cinnamon', 'chocolate sauce'],
    available: false,
  },
  {
    id: 'horchata',
    name: 'Horchata',
    category: 'drink',
    price: 5,
    ingredients: ['rice', 'milk', 'cinnamon', 'sugar'],
    available: true,
  },
];

// GET /api/menu
menuRouter.get('/', (_req, res) => {
  res.json(menu);
});