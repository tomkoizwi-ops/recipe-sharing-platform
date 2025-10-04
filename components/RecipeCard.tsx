import Link from 'next/link';
import Image from 'next/image';
import { Clock, Users, Star, Heart } from 'lucide-react';
import { Recipe } from '@/types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
}

export default function RecipeCard({ recipe }: RecipeCardProps) {
  const difficultyColors = {
    easy: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    hard: 'bg-red-100 text-red-800',
  };

  return (
    <div className="group bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <Link href={`/recipe/${recipe.id}`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          {recipe.coverImageUrl ? (
            <Image
              src={recipe.coverImageUrl}
              alt={recipe.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
              <div className="text-4xl">🍽️</div>
            </div>
          )}
          
          {/* Favorite Button */}
          <button className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white rounded-full shadow-sm transition-colors">
            <Heart className="h-4 w-4 text-gray-600 hover:text-red-500" />
          </button>

          {/* Difficulty Badge */}
          <div className="absolute bottom-3 left-3">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${difficultyColors[recipe.difficulty]}`}>
              {recipe.difficulty}
            </span>
          </div>
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/recipe/${recipe.id}`}>
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors">
            {recipe.title}
          </h3>
        </Link>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {recipe.description}
        </p>

        {/* Recipe Meta */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{recipe.totalMinutes}m</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>{recipe.servings}</span>
            </div>
          </div>
          
          {recipe.averageRating && (
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{recipe.averageRating.toFixed(1)}</span>
              <span className="text-gray-400">({recipe.ratingCount})</span>
            </div>
          )}
        </div>

        {/* Author */}
        <div className="flex items-center space-x-2">
          {recipe.author.avatarUrl ? (
            <Image
              src={recipe.author.avatarUrl}
              alt={recipe.author.displayName}
              width={24}
              height={24}
              className="rounded-full"
            />
          ) : (
            <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-gray-600">
                {recipe.author.displayName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <span className="text-sm text-gray-600">{recipe.author.displayName}</span>
        </div>

        {/* Diet Tags */}
        {recipe.dietTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {recipe.dietTags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
            {recipe.dietTags.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                +{recipe.dietTags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
