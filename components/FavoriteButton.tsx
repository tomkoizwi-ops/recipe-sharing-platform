'use client'

import { Bookmark } from 'lucide-react'
import { useFavorites } from '@/lib/hooks/useFavorites'
import LoadingSpinner from './LoadingSpinner'

interface FavoriteButtonProps {
  recipeId: string
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  variant?: 'default' | 'outline' | 'minimal'
  className?: string
}

export default function FavoriteButton({ 
  recipeId, 
  size = 'md', 
  showText = false,
  variant = 'default',
  className = '' 
}: FavoriteButtonProps) {
  const { isFavorited, toggleFavorite, loading } = useFavorites()

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  }

  const buttonSizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-3 text-base'
  }

  const getVariantClasses = () => {
    const isFav = isFavorited(recipeId)
    
    switch (variant) {
      case 'outline':
        return `border-2 ${
          isFav 
            ? 'border-yellow-500 bg-yellow-50 text-yellow-600 hover:bg-yellow-100' 
            : 'border-gray-300 bg-white text-gray-600 hover:border-yellow-400 hover:text-yellow-600'
        }`
      case 'minimal':
        return `${
          isFav 
            ? 'text-yellow-500 hover:text-yellow-600' 
            : 'text-gray-400 hover:text-yellow-500'
        }`
      default:
        return `${
          isFav 
            ? 'bg-yellow-500 hover:bg-yellow-600 text-white shadow-md' 
            : 'bg-gray-100 hover:bg-yellow-100 text-gray-600 hover:text-yellow-600'
        }`
    }
  }

  const handleClick = async () => {
    const result = await toggleFavorite(recipeId)
    if (result?.error) {
      console.error('Favorite error:', result.error)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`
        inline-flex items-center space-x-2 rounded-lg font-medium transition-all duration-200 
        ${buttonSizeClasses[size]}
        ${getVariantClasses()}
        ${className}
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variant === 'minimal' ? 'p-1' : ''}
      `}
      title={isFavorited(recipeId) ? 'Remove from favorites' : 'Add to favorites'}
    >
      {loading ? (
        <LoadingSpinner size="sm" className="border-current" />
      ) : (
        <Bookmark 
          className={`${sizeClasses[size]} ${isFavorited(recipeId) ? 'fill-current' : ''}`} 
        />
      )}
      {showText && (
        <span>
          {isFavorited(recipeId) ? 'Saved' : 'Save'}
        </span>
      )}
    </button>
  )
}
