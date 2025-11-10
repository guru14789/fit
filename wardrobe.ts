/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { WardrobeItem } from './types';

// Default wardrobe items hosted for easy access
export const defaultWardrobe: WardrobeItem[] = [
  {
    id: 'gemini-sweat',
    name: 'Gemini Sweat',
    url: 'https://raw.githubusercontent.com/ammaarreshi/app-images/refs/heads/main/gemini-sweat-2.png',
    category: 'Tops',
  },
  {
    id: 'gemini-tee',
    name: 'Gemini Tee',
    url: 'https://raw.githubusercontent.com/ammaarreshi/app-images/refs/heads/main/Gemini-tee.png',
    category: 'Tops',
  },
];

// Items available for the user to "discover" and add to their wardrobe
export const catalogItems: WardrobeItem[] = [
  {
    id: 'denim-jacket',
    name: 'Denim Jacket',
    url: 'https://raw.githubusercontent.com/google/generative-ai-docs/main/site/en/tutorials/solutions/images/denim_jacket.png',
    category: 'Outerwear',
  },
  {
    id: 'blue-jeans',
    name: 'Blue Jeans',
    url: 'https://raw.githubusercontent.com/google/generative-ai-docs/main/site/en/tutorials/solutions/images/jeans.png',
    category: 'Bottoms',
  },
  {
    id: 'leather-jacket',
    name: 'Leather Jacket',
    url: 'https://raw.githubusercontent.com/ammaarreshi/app-images/main/leather-jacket.png',
    category: 'Outerwear',
  },
  {
    id: 'cargo-pants',
    name: 'Cargo Pants',
    url: 'https://raw.githubusercontent.com/ammaarreshi/app-images/main/cargo-pants.png',
    category: 'Bottoms',
  },
  {
    id: 'striped-shirt',
    name: 'Striped Shirt',
    url: 'https://raw.githubusercontent.com/ammaarreshi/app-images/main/striped-shirt.png',
    category: 'Tops',
  },
];
