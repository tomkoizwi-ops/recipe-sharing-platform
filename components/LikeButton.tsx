'use client'

import { Heart } from 'lucide-react'
import { useLikes } from '@/lib/hooks/useLikes'
import LoadingSpinner from './LoadingSpinner'

interface LikeButtonProps {
  recipeId: string
  size?: 'sm' | 'md' | 'lg'
  showCount?: boolean
  className?: string
  variant?: 'default' | 'minimal' | 'card'
}

export default function LikeButton({ 
  recipeId, 
  size = 'md', 
  showCount = true, 
  variant = 'default',
  className = '' 
}: LikeButtonProps) {
  const { isLiked, likeCount, loading, toggleLike } = useLikes(recipeId)

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  }

  const handleClick = async () => {
    const result = await toggleLike()
    if (result.error) {
      // You could show a toast notification here
      console.error('Like error:', result.error)
    }
  }

  const getVariantClasses = () => {
    switch (variant) {
      case 'minimal':
        return `${
          isLiked 
            ? 'text-red-500 hover:text-red-600' 
            : 'text-gray-400 hover:text-red-500'
        }`
      case 'card':
        return `${
          isLiked 
            ? 'text-red-500 hover:text-red-600' 
            : 'text-gray-400 hover:text-red-500'
        }`
      default:
        return `${
          isLiked 
            ? 'text-red-500 hover:text-red-600' 
            : 'text-gray-400 hover:text-red-500'
        }`
    }
  }

  const getButtonClasses = () => {
    switch (variant) {
      case 'minimal':
        return 'p-1 rounded-full hover:bg-gray-100 transition-colors'
      case 'card':
        return 'p-1 rounded-full hover:bg-gray-100 transition-colors'
      default:
        return 'flex items-center space-x-1 transition-colors'
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`${getButtonClasses()} ${getVariantClasses()} ${className}`}
      title={isLiked ? 'Unlike this recipe' : 'Like this recipe'}
    >
      {loading ? (
        <LoadingSpinner size="sm" className="border-current" />
      ) : (
        <Heart 
          className={`${sizeClasses[size]} ${isLiked ? 'fill-current' : ''}`} 
        />
      )}
      {showCount && variant !== 'minimal' && (
        <span className="text-sm font-medium ml-1">
          {likeCount}
        </span>
      )}
    </button>
  )
}
