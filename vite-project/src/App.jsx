import { useState, useEffect, useRef } from 'react'
import axios from "axios";

import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const limit = 20
  const loaderRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    const fetchPage = async () => {
      try {
        if (page === 0) setLoading(true)
        else setLoadingMore(true)

        const skip = page * limit
        const res = await axios.get(
          `https://dummyjson.com/products?limit=${limit}&skip=${skip}`
        )

        if (cancelled) return

        const items = res.data && res.data.products ? res.data.products : []
        setProducts((prev) => (page === 0 ? items : [...prev, ...items]))
        setHasMore(items.length === limit)
      } catch (err) {
        console.error(err)
      } finally {
        if (!cancelled) {
          setLoading(false)
          setLoadingMore(false)
        }
      }
    }

    fetchPage()

    return () => {
      cancelled = true
    }
  }, [page])

  useEffect(() => {
    if (!loaderRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0]
        if (first.isIntersecting && hasMore && !loadingMore) {
          setPage((p) => p + 1)
        }
      },
      { rootMargin: '200px' }
    )

    observer.observe(loaderRef.current)

    return () => observer.disconnect()
  }, [hasMore, loadingMore])

  if (loading && page === 0) {
    return <div>Loading...</div>
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-xl shadow-md hover:shadow-xl transition p-4 flex flex-col"
          >
            <div className="h-48 flex items-center justify-center mb-4">
              <img
                src={product.thumbnail || (product.images && product.images[0])}
                alt={product.title}
                className="max-h-full object-contain"
              />
            </div>

            <h2 className="text-sm font-semibold line-clamp-2 mb-2">{product.title}</h2>

            <p className="text-xs text-gray-500 line-clamp-3 mb-4">{product.description}</p>

            <div className="mt-auto flex items-center justify-between">
              <span className="text-lg font-bold text-green-600">${product.price}</span>
            </div>
          </div>
        ))}
      </div>

      <div ref={loaderRef} className="w-full flex justify-center py-8">
        {loadingMore && <div>Loading more...</div>}
        {!hasMore && !loadingMore && <div>No more items</div>}
      </div>
    </div>
  )
}

export default App
