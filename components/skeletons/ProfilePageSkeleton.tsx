export default function ProfilePageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header Skeleton */}
        <div className="bg-white rounded-xl shadow-sm border p-8 mb-8 animate-pulse">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-gray-200 rounded-full"></div>
              <div>
                <div className="h-6 w-32 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div className="h-10 w-24 bg-gray-200 rounded"></div>
          </div>
          
          {/* Bio Skeleton */}
          <div className="mb-6">
            <div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
            <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
          </div>

          {/* Stats Skeleton */}
          <div className="grid grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="text-center">
                <div className="h-8 w-12 bg-gray-200 rounded mx-auto mb-2"></div>
                <div className="h-4 w-16 bg-gray-200 rounded mx-auto"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Your Recipes Section Skeleton */}
        <div className="bg-white rounded-xl shadow-sm border p-8 mb-8 animate-pulse">
          <div className="flex items-center justify-between mb-6">
            <div className="h-6 w-32 bg-gray-200 rounded"></div>
            <div className="h-10 w-32 bg-gray-200 rounded"></div>
          </div>

          {/* Recipe Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-6">
                <div className="h-6 w-full bg-gray-200 rounded mb-2"></div>
                <div className="h-4 w-3/4 bg-gray-200 rounded mb-3"></div>
                <div className="flex items-center justify-between mb-3">
                  <div className="h-4 w-16 bg-gray-200 rounded"></div>
                  <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                </div>
                <div className="h-4 w-24 bg-gray-200 rounded mb-4"></div>
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="h-4 w-20 bg-gray-200 rounded"></div>
                  <div className="flex space-x-2">
                    <div className="h-4 w-8 bg-gray-200 rounded"></div>
                    <div className="h-4 w-12 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
