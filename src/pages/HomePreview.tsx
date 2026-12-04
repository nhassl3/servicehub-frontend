import type { FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FiArrowLeft, FiArrowRight, FiArrowUpRight, FiBox,
  FiCheck, FiCheckCircle, FiChevronRight, FiCode, FiDatabase, FiLock, FiMenu,
  FiPause, FiPlay,
  FiSearch,
  FiShield,
  FiTerminal, FiX,
  FiZap,
} from 'react-icons/fi'
import { Link, useNavigate } from 'react-router-dom'
import { HeroSky } from '../components/home-preview/HeroSky'
import { MarketplaceHighlights } from '../components/home-preview/MarketplaceHighlights'
import { ParticleArt, ParticleField } from '../components/home-preview/ParticleArt'
import { Footer } from '../components/layout/Footer'
import { useAuth } from '../context/AuthContext'
import { LanguageSwitch, PreviewBrand } from '../components/home-preview/PreviewControls'
import './HomePreview.css'

const categories = [
  { key: 'api', slug: 'api-services', Icon: FiCode },
  { key: 'parsers', slug: 'parsers', Icon: FiDatabase },
  { key: 'scripts', slug: 'scripts', Icon: FiTerminal },
] as const

const steps = [
  { key: 'choose', status: 'selected', Icon: FiBox },
  { key: 'pay', status: 'paid', Icon: FiLock },
  { key: 'track', status: 'delivered', Icon: FiCheckCircle },
] as const

const examples = [
  { key: 'currency', query: 'api' },
  { key: 'prices', query: 'parser' },
  { key: 'tables', query: 'script' },
] as const

function searchUrl(query: string) {
  return query ? '/catalog?' + new URLSearchParams({ q: query }) : '/catalog'
}

function PreviewNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation('homePreview')
  const { isAuthenticated } = useAuth()
  return (
    <nav className="pv-nav" aria-label={t('nav.label')}>
      <Link to="/catalog" onClick={onNavigate}>{t('translation:header.catalog')}</Link>
      <a href="#preview-about" onClick={onNavigate}>{t('nav.how')}</a>
      <a href="#preview-seller" onClick={onNavigate}>{t('nav.sellers')}</a>
      <Link className="pv-nav__account" to={isAuthenticated ? '/profile' : '/preview/2.0/login'} onClick={onNavigate}>
        {t(isAuthenticated ? 'translation:footer.profile' : 'translation:header.login')}
        <FiArrowUpRight aria-hidden="true" />
      </Link>
    </nav>
  )
}

function PreviewHeader() {
  const { t } = useTranslation('homePreview')
  const dialog = useRef<HTMLDialogElement>(null)
  const [scrolled, setScrolled] = useState(() => window.scrollY > 16)

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)')
    function closeDesktopMenu() {
      if (desktop.matches && dialog.current?.open) dialog.current.close()
    }
    function updateBar() { setScrolled(window.scrollY > 16) }
    updateBar()
    window.addEventListener('scroll', updateBar, { passive: true })
    desktop.addEventListener('change', closeDesktopMenu)
    return () => {
      window.removeEventListener('scroll', updateBar)
      desktop.removeEventListener('change', closeDesktopMenu)
    }
  }, [])

  const closeMenu = () => dialog.current?.close()

  return (
    <header className="pv-header">
      <div className="pv-header__inner" data-scrolled={scrolled}>
        <PreviewBrand />
        <div className="pv-header__actions">
          <PreviewNav />
          <LanguageSwitch />
        </div>
        <button className="pv-menu" type="button" aria-label={t('nav.menu')} aria-haspopup="dialog"
          aria-controls="preview-mobile-menu" onClick={() => dialog.current?.showModal()}>
          <FiMenu aria-hidden="true" />
        </button>
      </div>
      <dialog ref={dialog} className="pv-mobile-menu" id="preview-mobile-menu" aria-label={t('nav.label')}>
        <div className="pv-mobile-menu__bar">
          <PreviewBrand onClick={closeMenu} />
          <button type="button" className="pv-menu" aria-label={t('nav.close')} onClick={closeMenu}>
            <FiX aria-hidden="true" />
          </button>
        </div>
        <PreviewNav onNavigate={closeMenu} />
        <div className="pv-mobile-menu__footer"><LanguageSwitch /></div>
      </dialog>
    </header>
  )
}

function HeroSearch() {
  const { t } = useTranslation('homePreview')
  const navigate = useNavigate()
  const [focused, setFocused] = useState(false)
  const [phrase, setPhrase] = useState(0)
  const [length, setLength] = useState(1)
  const [erasing, setErasing] = useState(false)
  const hint = t(`hero.${examples[phrase].query}`)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (focused || reduced) return
    const complete = length >= hint.length
    const timer = window.setTimeout(() => {
      if (erasing && length <= 1) {
        setErasing(false)
        setPhrase(index => (index + 1) % examples.length)
      } else if (erasing) setLength(value => value - 1)
      else if (complete) setErasing(true)
      else setLength(value => value + 1)
    }, erasing ? 45 : complete ? 1500 : 95)
    return () => window.clearTimeout(timer)
  }, [focused, reduced, length, erasing, hint])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('q')
    navigate(searchUrl(typeof value === 'string' ? value.trim() : ''))
  }

  return (
    <div className="pv-search">
      <form action="/catalog" role="search" onSubmit={submit}>
        <FiSearch aria-hidden="true" />
        <input name="q" type="search" aria-label={t('hero.searchLabel')}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          placeholder={reduced ? hint : hint.slice(0, length)} />
        <button className="pv-button" type="submit">{t('translation:home.search')}<FiArrowRight aria-hidden="true" /></button>
      </form>
    </div>
  )
}

function CatalogShowcase() {
  const { t } = useTranslation('homePreview')
  return (
    <section className="pv-catalog pv-shell" id="preview-products" aria-labelledby="preview-products-title" tabIndex={-1}>
      <div className="pv-section-head">
        <h2 id="preview-products-title">{t('catalog.title')}</h2>
        <Link className="pv-text-link" to="/catalog">{t('catalog.all')}<FiArrowUpRight aria-hidden="true" /></Link>
      </div>
      <div className="pv-tiles">
        {categories.map(({ key, slug, Icon }) => (
          <Link className={`pv-tile pv-tile--${key}`} key={key} to={`/catalog?category=${slug}`}>
            <div className="pv-tile__art"><ParticleArt shape={key} /></div>
            <div className="pv-tile__heading">
              <Icon aria-hidden="true" /><h3>{t(`catalog.${key}.title`)}</h3>
              <FiArrowUpRight className="pv-tile__arrow" aria-hidden="true" />
            </div>
            <p>{t(`catalog.${key}.description`)}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

function BuyingGuide() {
  const { t } = useTranslation('homePreview')
  const [active, setActive] = useState(0)

  return (
    <section className="pv-guide pv-shell" id="preview-about" aria-labelledby="preview-about-title" tabIndex={-1}>
      <div className="pv-guide__copy">
        <h2 id="preview-about-title">{t('how.title')}</h2>
        <div className="pv-steps" role="group" aria-labelledby="preview-about-title">
          {steps.map(({ key }, index) => (
            <button className="pv-step" type="button" key={key} aria-pressed={active === index}
              aria-controls="preview-order" onClick={() => setActive(index)}>
              <span className="pv-step__number">{index + 1}</span>
              <span className="pv-step__copy">
                <span>{t(`how.${key}.title`)}</span>
                {active === index && <span className="pv-step__detail">{t(`how.${key}.description`)}</span>}
              </span>
              <FiChevronRight aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div className="pv-stage" id="preview-order">
        <div className="pv-ticket">
          <div className="pv-ticket__brand"><img src="/servicehub.svg" width="20" height="20" alt="" /><div>Service<span>Hub</span></div></div>
          <p className="pv-ticket__caption">{t('how.sample')}</p>
          <h3>{t('how.product')}</h3>
          <ol className="pv-ticket__timeline">
            {steps.map(({ key, status, Icon }, index) => (
              <li key={key} data-reached={index <= active} aria-current={index === active ? 'step' : undefined}>
                <span>{index < active ? <FiCheck aria-hidden="true" /> : <Icon aria-hidden="true" />}</span>
                {t(`how.${status}`)}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

function UseCases() {
  const { t } = useTranslation('homePreview')
  const [active, setActive] = useState(0)
  const example = examples[active]
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const element = section.current
    if (!element || reduced || paused) return
    let timer: number
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer)
      if (entry.isIntersecting) timer = window.setInterval(() => {
        if (!document.hidden && !element.querySelector('.pv-text-link:focus')) {
          setActive(index => (index + 1) % examples.length)
        }
      }, 2000)
    })
    observer.observe(element)
    return () => { observer.disconnect(); window.clearInterval(timer) }
  }, [paused, reduced])

  function move(direction: number) {
    setActive(index => (index + direction + examples.length) % examples.length)
  }

  return (
    <section className="pv-cases pv-shell" ref={section} id="preview-reviews" aria-labelledby="preview-cases-title" tabIndex={-1}>
      <h2 id="preview-cases-title">{t('cases.title')}</h2>
      <div className="pv-cases__body">
        <div id="preview-example" aria-live={paused || reduced ? 'polite' : 'off'} aria-atomic="true">
          <p className="pv-cases__text" key={example.key}>{t(`cases.${example.key}`)}</p>
        </div>
        <div className="pv-cases__actions">
          <Link className="pv-text-link" to={searchUrl(t(`hero.${example.query}`))}>{t('cases.find')}<FiArrowUpRight aria-hidden="true" /></Link>
          <div className="pv-cases__controls">
            {!reduced && <button type="button" aria-label={t(paused ? 'cases.play' : 'cases.pause')} onClick={() => setPaused(value => !value)}>
              {paused ? <FiPlay /> : <FiPause />}
            </button>}
            <button type="button" aria-label={t('cases.previous')} aria-controls="preview-example" onClick={() => move(-1)}><FiArrowLeft /></button>
            <span aria-hidden="true">{active + 1} / {examples.length}</span>
            <button type="button" aria-label={t('cases.next')} aria-controls="preview-example" onClick={() => move(1)}><FiArrowRight /></button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomePreview() {
  const { t, i18n } = useTranslation('homePreview')
  const { user } = useAuth()
  const seller = user?.role === 'seller'
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const sections = main.current?.querySelectorAll(':scope > section')
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.toggleAttribute('data-entered', entry.isIntersecting)
    }, { rootMargin: '0px 0px -5% 0px' })
    sections?.forEach(section => observer.observe(section))
    // Vite loads this route lazily, after the browser's initial fragment lookup.
    const { hash } = window.location
    if (hash.startsWith('#preview-')) {
      const target = document.getElementById(hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ behavior: 'instant' })
    }
    return () => observer.disconnect()
  }, [])

  return (
    <div className="pv" id="preview-top" lang={i18n.resolvedLanguage}>
      <PreviewHeader />
      <main ref={main}>
        <section className="pv-hero" aria-labelledby="preview-title">
          <HeroSky />
          <div className="pv-shell pv-hero__inner">
            <div className="pv-hero__copy">
              <h1 id="preview-title">{t('hero.first')}<br />{t('hero.second')}</h1>
              <p>{t('hero.description')}</p>
              <HeroSearch />
            </div>
          </div>
          <ul className="pv-promises">
            <li><FiZap />{t('hero.fast')}</li><li><FiShield />{t('hero.secure')}</li><li><FiLock />{t('hero.held')}</li>
          </ul>
        </section>
        <section className="pv-market pv-shell" aria-labelledby="preview-market-title">
          <div><h2 id="preview-market-title">{t('market.title')}</h2><p>{t('market.description')}</p></div>
          <div className="pv-market__art"><ParticleArt shape="hub" /></div>
        </section>
        <CatalogShowcase />
        <MarketplaceHighlights />
        <BuyingGuide />
        <UseCases />
        <section className="pv-seller" id="preview-seller" aria-labelledby="preview-seller-title" tabIndex={-1}>
          <ParticleField />
          <div className="pv-shell">
            <h2 id="preview-seller-title">{t('seller.title')}</h2>
            <p>{t('seller.description')}</p>
            <Link className="pv-button" to={seller ? '/seller/dashboard' : '/sellers/create'}>
              {t(seller ? 'seller.dashboard' : 'translation:footer.becomeSeller')}<FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer previewControls={<LanguageSwitch />} />
    </div>
  )
}
