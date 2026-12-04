import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import useCurrencyConverter from '../../hooks/useCurrencyConvreter'
import type { Product } from '../../types'
import { ConvertedPrice } from '../converter/ConvertedPrice'
import { Notification } from '../ui/Notification'
import './ProductCard.css'

interface Props {
  product: Product;
  slug?: string;
  coverFallback?: string;
}

export function ProductCard({ product, slug, coverFallback }: Props) {
  const { t } = useTranslation();
  const { exchangeRates } = useCurrencyConverter();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [failedImage, setFailedImage] = useState<string>();
  const productImage = product.image_url?.trim();
  const coverImage = coverFallback && (productImage && productImage !== failedImage ? productImage : coverFallback);

  const currency = t('common.currency');

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    await addItem(product.id).catch((err) => {
      if (err.response?.status === 404) {
        setError(t('product.notFound'));
        return;
      }
      setError(t('product.addToCartError'));
    });
  };

  const stars = '★'.repeat(Math.round(product.rating)) + '☆'.repeat(5 - Math.round(product.rating || 0));

  return (
    <>
    <Notification message={error || 'Failed to add item to cart'} type="error" visible={!!error} onClose={() => setError(null)} />
    <Link to={`/products/${product.id}`} className="product-card">
      {coverImage && (
        <div className="product-card__media">
          <img
            className="product-card__image"
            src={coverImage}
            alt=""
            loading="lazy"
            decoding="async"
            onError={coverImage === productImage ? () => setFailedImage(coverImage) : undefined}
          />
        </div>
      )}
      <div className="product-card__body">
        {slug && <div className="product-card__category-id">{slug}</div>}
        <h3 className="product-card__title">{product.title}</h3>
        <p className="product-card__description">
          {product.description.slice(0, 120)}{product.description.length > 120 ? '…' : ''}
        </p>

        {product.tags?.length > 0 && (
          <div className="product-card__tags">
            {product.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="badge badge-primary">{tag}</span>
            ))}
          </div>
        )}

        <div className="product-card__rating">
          <span className="product-card__stars">{stars}</span>
          <span className="product-card__rating-count text-muted">({product.reviews_count || 0})</span>
        </div>
      </div>

      <div className="product-card__footer">
        <span className="product-card__price"><ConvertedPrice price={product?.price || 0} currency={currency} exchangeRates={exchangeRates} /></span>
        {isAuthenticated && (
          <button onClick={handleAddToCart} className="btn btn-primary btn-sm">
            {t('product.addToCart')}
          </button>
        )}
      </div>
    </Link>
    </>
  );
}
