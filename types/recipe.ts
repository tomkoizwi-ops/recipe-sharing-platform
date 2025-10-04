export interface Recipe {
  id: string;
  title: string;
  description: string;
  coverImageUrl?: string;
  totalMinutes: number;
  difficulty: 'easy' | 'medium' | 'hard';
  servings: number;
  dietTags: string[];
  author: {
    id: string;
    displayName: string;
    avatarUrl?: string;
  };
  publishedAt: string;
  averageRating?: number;
  ratingCount?: number;
}

export interface Ingredient {
  quantity?: string;
  unit?: string;
  item: string;
  notes?: string;
}

export interface Step {
  order: number;
  text: string;
  imageUrl?: string;
}

export interface RecipeDetail extends Recipe {
  ingredients: Ingredient[];
  steps: Step[];
  prepMinutes?: number;
  cookMinutes?: number;
}
