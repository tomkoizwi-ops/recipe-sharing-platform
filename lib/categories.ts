export const RECIPE_CATEGORIES = [
  'Appetizers / Starters',
  'Main Courses / Entrées',
  'Side Dishes',
  'Soups',
  'Salads',
  'Snacks',
  'Breakfast',
  'Lunch',
  'Dinner / Supper',
  'Desserts',
  'Baked Goods',
  'Drinks / Beverages',
  'Sauces & Dressings',
  'Vegetarian Dishes',
  'Vegan Dishes',
  'Meat Dishes',
  'Seafood',
  'Pasta & Noodles',
  'Rice & Grains',
  'International Cuisine'
] as const;

export type RecipeCategory = typeof RECIPE_CATEGORIES[number];

// Helper function to get category emoji
export const getCategoryEmoji = (category: string): string => {
  const emojiMap: Record<string, string> = {
    'Appetizers / Starters': '🥗',
    'Main Courses / Entrées': '🍽️',
    'Side Dishes': '🥔',
    'Soups': '🍲',
    'Salads': '🥙',
    'Snacks': '🍿',
    'Breakfast': '🥞',
    'Lunch': '🥪',
    'Dinner / Supper': '🍖',
    'Desserts': '🍰',
    'Baked Goods': '🥖',
    'Drinks / Beverages': '🥤',
    'Sauces & Dressings': '🥫',
    'Vegetarian Dishes': '🥕',
    'Vegan Dishes': '🌱',
    'Meat Dishes': '🥩',
    'Seafood': '🐟',
    'Pasta & Noodles': '🍝',
    'Rice & Grains': '🍚',
    'International Cuisine': '🌍'
  };
  
  return emojiMap[category] || '🍽️';
};

// Helper function to get category description
export const getCategoryDescription = (category: string): string => {
  const descriptionMap: Record<string, string> = {
    'Appetizers / Starters': 'Small dishes served before the main course',
    'Main Courses / Entrées': 'Primary dishes that form the centerpiece of a meal',
    'Side Dishes': 'Complementary dishes served alongside the main course',
    'Soups': 'Liquid dishes made with vegetables, meat, or other ingredients',
    'Salads': 'Fresh vegetables, fruits, or other ingredients served cold',
    'Snacks': 'Small portions of food eaten between meals',
    'Breakfast': 'Morning meals to start your day',
    'Lunch': 'Midday meals for energy and nutrition',
    'Dinner / Supper': 'Evening meals, often the largest of the day',
    'Desserts': 'Sweet treats to end a meal',
    'Baked Goods': 'Items prepared by baking in an oven',
    'Drinks / Beverages': 'Liquid refreshments and beverages',
    'Sauces & Dressings': 'Flavorful liquids to enhance other dishes',
    'Vegetarian Dishes': 'Meat-free recipes for vegetarians',
    'Vegan Dishes': 'Plant-based recipes without animal products',
    'Meat Dishes': 'Recipes featuring various types of meat',
    'Seafood': 'Dishes made with fish and other sea creatures',
    'Pasta & Noodles': 'Italian and Asian noodle-based dishes',
    'Rice & Grains': 'Dishes featuring rice, quinoa, and other grains',
    'International Cuisine': 'Traditional dishes from around the world'
  };
  
  return descriptionMap[category] || 'Delicious recipes to try';
};
