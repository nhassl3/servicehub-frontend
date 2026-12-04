import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { categoriesApi } from '../../api/categories'
import { productsApi } from '../../api/products'
import { reviewsApi } from '../../api/reviews'
import type { Product, Review } from '../../types'
import { ProductCard } from '../product/ProductCard'
import { getProductCover } from './productCover'

type Testimonial = { review: Review; product: Product }
type Feed<T> = T[] | 'loading' | 'error'

export function MarketplaceHighlights() {
  const { t } = useTranslation('homePreview')
  const [products, setProducts] = useState<Feed<Product>>('loading')
  const [reviews, setReviews] = useState<Feed<Testimonial>>('loading')
  const [categorySlugs, setCategorySlugs] = useState(() => new Map<number, string>())
  const section = useRef<HTMLElement>(null)
  const testimonials = useRef<HTMLElement>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      void categoriesApi.list().then(({ categories }) => {
        if (!cancelled) setCategorySlugs(new Map((categories ?? []).map(({ id, slug }) => [id, slug])))
      }).catch(() => {
        // Product titles and tags also provide a theme for the cover.
      })
      try {
        const catalog = new Map<string, Product>()
        let offset = 0
        do {
          const page = await productsApi.list({ limit: 100, offset })
          if (cancelled) return
          const items = page.products ?? []
          for (const item of items) catalog.set(item.id, item)
          offset += items.length
          if (!items.length || offset >= Number(page.total)) break
        } while (!cancelled)
        const ranked = [...catalog.values()].sort((a, b) =>
          (b.sales_count || 0) - (a.sales_count || 0) || (b.rating || 0) - (a.rating || 0) || a.id.localeCompare(b.id))
        setProducts(ranked.slice(0, 3))
        const reviewed = ranked.filter(product => product.reviews_count > 0).slice(0, 3)
        const responses = await Promise.allSettled(reviewed.map(async product => {
          const { reviews } = await reviewsApi.list(product.id, { limit: 10 })
          return (reviews ?? []).filter(review => review.comment?.trim()).map(review => ({ product, review }))
        }))
        if (cancelled) return
        const quotes = responses.flatMap(response => response.status === 'fulfilled' ? response.value : [])
        quotes.sort((a, b) => Date.parse(b.review.created_at) - Date.parse(a.review.created_at))
        setReviews(!quotes.length && responses.some(r => r.status === 'rejected') ? 'error' : quotes.slice(0, 3))
      } catch {
        if (!cancelled) {
          setProducts('error')
          setReviews('error')
        }
      }
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect()
        void load()
      }
    }, { rootMargin: '100% 0px' })
    if (section.current) observer.observe(section.current)
    if (testimonials.current) observer.observe(testimonials.current)
    return () => { cancelled = true; observer.disconnect() }
  }, [])

  return <>
    <section className="pv-live pv-top-products pv-shell" ref={section} id="preview-top-products" aria-labelledby="pv-top-title">
      <div className="pv-section-head"><h2 id="pv-top-title">{t('live.products')}</h2>
        <Link className="pv-text-link" to="/catalog">{t('catalog.all')}</Link></div>
      {Array.isArray(products) && products.length ? <div className="pv-tiles">
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            coverFallback={getProductCover(product, categorySlugs.get(product.category_id))}
          />
        ))}
      </div> : <p role="status">{t('live.' + (Array.isArray(products) ? 'noProducts' : products))}</p>}
    </section>
    <section className="pv-live pv-testimonials pv-shell" ref={testimonials} id="preview-testimonials" aria-labelledby="pv-reviews-title">
      <h2 id="pv-reviews-title">{t('live.reviews')}</h2>
      {Array.isArray(reviews) && reviews.length ? <div className="pv-tiles">
        {reviews.map(({ review, product }) => <figure key={review.id}>
          <blockquote>{review.comment}</blockquote>
          <figcaption>{review.username} · <Link to={'/products/' + product.id}>{product.title}</Link></figcaption>
        </figure>)}
      </div> : <p role="status">{t('live.' + (Array.isArray(reviews) ? 'noReviews' : reviews))}</p>}
    </section>
  </>
}
