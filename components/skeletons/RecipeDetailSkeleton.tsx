export default function RecipeDetailSkeleton() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button Skeleton */}
        <div className="mb-6">
          <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
        </div>

        {/* Recipe Header Skeleton */}
        <div className="bg-white rounded-xl shadow-sm border p-8 mb-8 animate-pulse">
          <div className="mb-6">
            {/* Title and Buttons */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-grow">
                <div className="h-10 bg-gray-200 rounded mb-2"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
              </div>
            </div>
            
            {/* Author Info Skeleton */}
            <div className="mb-4">
              <div className="flex items-center space-x-3 mb-2">
                <div className="h-5 w-5 bg-gray-200 rounded"></div>
                <div className="h-4 w-32 bg-gray-200 rounded"></div>
                <div className="h-4 w-4 bg-gray-200 rounded"></div>
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
              </div>
              <div className="h-3 w-64 bg-gray-200 rounded ml-8"></div>
            </div>

            {/* Recipe Meta Skeleton */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center space-x-2">
                <div className="h-5 w-5 bg-gray-200 rounded"></div>
                <div className="h-4 w-16 bg-gray-200 rounded"></div>
              </div>
              <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
              <div className="flex items-center space-x-2">
                <div className="h-5 w-5 bg-gray-200 rounded"></div>
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recipe Photo Skeleton */}
        <div className="bg-white rounded-xl shadow-sm border p-8 mb-8 animate-pulse">
          <div className="w-full h-96 bg-gray-200 rounded-lg"></div>
        </div>

        {/* Recipe Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Ingredients Skeleton */}
          <div className="bg-white rounded-xl shadow-sm border p-8 animate-pulse">
            <div className="h-8 w-32 bg-gray-200 rounded mb-6"></div>
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="h-2 w-2 bg-gray-200 rounded-full"></div>
                  <div className="h-4 bg-gray-200 rounded flex-grow"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Instructions Skeleton */}
          <div className="bg-white rounded-xl shadow-sm border p-8 animate-pulse">
            <div className="h-8 w-32 bg-gray-200 rounded mb-6"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
