export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header Skeleton */}
        <div className="mb-8 animate-pulse">
          <div className="h-10 w-48 bg-gray-200 rounded mb-4"></div>
          <div className="h-4 w-64 bg-gray-200 rounded"></div>
        </div>

        {/* Popular Categories Section Skeleton */}
        <section className="mb-12">
          <div className="h-8 w-40 bg-gray-200 rounded mb-6 animate-pulse"></div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white hover:bg-gray-50 rounded-lg p-6 text-center shadow-sm border border-gray-200 animate-pulse">
                <div className="h-16 w-16 bg-gray-200 rounded-full mx-auto mb-3"></div>
                <div className="h-5 w-24 bg-gray-200 rounded mx-auto mb-1"></div>
                <div className="h-4 w-16 bg-gray-200 rounded mx-auto"></div>
              </div>
            ))}
          </div>
        </section>

        {/* All Categories Section Skeleton */}
        <section>
          <div className="h-8 w-32 bg-gray-200 rounded mb-6 animate-pulse"></div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(16)].map((_, i) => (
              <div key={i} className="bg-white hover:bg-gray-50 rounded-lg p-6 text-center shadow-sm border border-gray-200 animate-pulse">
                <div className="h-16 w-16 bg-gray-200 rounded-full mx-auto mb-3"></div>
                <div className="h-5 w-24 bg-gray-200 rounded mx-auto mb-1"></div>
                <div className="h-4 w-16 bg-gray-200 rounded mx-auto"></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
