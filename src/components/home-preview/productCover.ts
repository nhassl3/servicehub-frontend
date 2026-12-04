import codeCover from '../../assets/home-preview/product-covers/code.jpg'
import creativeCover from '../../assets/home-preview/product-covers/creative.jpg'
import dataCover from '../../assets/home-preview/product-covers/data.jpg'
import infrastructureCover from '../../assets/home-preview/product-covers/infrastructure.jpg'
import workspaceCover from '../../assets/home-preview/workspace.jpg'
import type { Product } from '../../types'

// Stock photos from Pexels, IDs 6424590, 12193430, 34639577 and 37730211.
const categoryCovers = new Map([
  ['api-services', infrastructureCover],
  ['osint', dataCover],
  ['parsers', dataCover],
  ['software', codeCover],
  ['scripts', codeCover],
])

export function getProductCover(product: Product, categorySlug?: string): string {
  const keywords = [product.title, ...(product.tags ?? [])].join(' ')
  if (/\b(?:images?|photos?|photography|webp|design|graphics?)\b|фото|изображени|дизайн/iu.test(keywords)) {
    return creativeCover
  }
  if (/\b(?:csv|pdf|data|datasets?|spreadsheet|analytics|research)\b|данны|таблиц|аналитик/iu.test(keywords)) {
    return dataCover
  }
  if (/\b(?:api|webhooks?|servers?|uptime|monitoring)\b|сервер|мониторинг/iu.test(keywords)) {
    return infrastructureCover
  }
  return categoryCovers.get(categorySlug ?? '') ?? workspaceCover
}
