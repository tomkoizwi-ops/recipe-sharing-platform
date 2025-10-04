import RecipeCardSkeleton from './RecipeCardSkeleton'

export default function ExplorePageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header Skeleton */}
        <div className="mb-8 animate-pulse">
          <div className="h-10 w-48 bg-gray-200 rounded mb-4"></div>
          <div className="h-4 w-64 bg-gray-200 rounded"></div>
        </div>

        {/* Search and Filters Skeleton */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-8 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Skeleton */}
            <div className="md:col-span-2">
              <div className="h-12 bg-gray-200 rounded-lg"></div>
            </div>
            {/* Category Filter Skeleton */}
            <div>
              <div className="h-12 bg-gray-200 rounded-lg"></div>
            </div>
            {/* Difficulty Filter Skeleton */}
            <div>
              <div className="h-12 bg-gray-200 rounded-lg"></div>
            </div>
          </div>

          {/* Sort Options Skeleton */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
              <div className="h-4 w-16 bg-gray-200 rounded"></div>
              <div className="h-8 w-32 bg-gray-200 rounded"></div>
            </div>
            <div className="h-4 w-24 bg-gray-200 rounded"></div>
          </div>
        </div>

        {/* Recipes Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <RecipeCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
