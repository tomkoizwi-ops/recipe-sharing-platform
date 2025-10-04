export default function CreateRecipeSkeleton() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between mb-8 animate-pulse">
          <div className="flex items-center space-x-4">
            <div className="h-10 w-10 bg-gray-200 rounded-lg"></div>
            <div>
              <div className="h-8 w-48 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 w-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>

        {/* Form Skeleton */}
        <div className="bg-white rounded-xl shadow-sm border p-8 animate-pulse">
          <div className="space-y-8">
            {/* Photo Upload Skeleton */}
            <div>
              <div className="h-4 w-24 bg-gray-200 rounded mb-2"></div>
              <div className="h-48 w-full bg-gray-200 rounded-lg border-2 border-dashed border-gray-300"></div>
            </div>

            {/* Title Skeleton */}
            <div>
              <div className="h-4 w-20 bg-gray-200 rounded mb-2"></div>
              <div className="h-12 w-full bg-gray-200 rounded-lg"></div>
            </div>

            {/* Category and Difficulty Row Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="h-4 w-16 bg-gray-200 rounded mb-2"></div>
                <div className="h-12 w-full bg-gray-200 rounded-lg"></div>
              </div>
              <div>
                <div className="h-4 w-20 bg-gray-200 rounded mb-2"></div>
                <div className="h-12 w-full bg-gray-200 rounded-lg"></div>
              </div>
            </div>

            {/* Cooking Time Skeleton */}
            <div>
              <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
              <div className="h-12 w-full bg-gray-200 rounded-lg"></div>
            </div>

            {/* Ingredients Skeleton */}
            <div>
              <div className="h-4 w-20 bg-gray-200 rounded mb-2"></div>
              <div className="h-32 w-full bg-gray-200 rounded-lg"></div>
            </div>

            {/* Instructions Skeleton */}
            <div>
              <div className="h-4 w-24 bg-gray-200 rounded mb-2"></div>
              <div className="h-48 w-full bg-gray-200 rounded-lg"></div>
            </div>

            {/* Submit Button Skeleton */}
            <div className="h-12 w-full bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    </div>
  )
}
