import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import logo from '../assets/Zevorah-3A-logo-transparent.png'
import easypaisaLogo from '../assets/image.png'
import jazzcashLogo from '../assets/image copy.png'
import raastLogo from '../assets/image copy 2.png'
import cardLogo from '../assets/image copy 3.png'
import ThreeBottle from './ThreeBottle.jsx'
import { storeApi } from '../api/storeApi.js'
import '../styles/App.css'

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

function readOrderTracking() {
  try {
    const stored = sessionStorage.getItem('zevorah_order_tracking') ?? sessionStorage.getItem('zevorah_safepay_order')
    const tracking = JSON.parse(stored ?? 'null')
    return typeof tracking?.orderId === 'string' &&
      typeof tracking?.orderNumber === 'string' &&
      typeof tracking?.trackingToken === 'string'
      ? tracking
      : null
  } catch {
    return null
  }
}

function ProductCard({ product, cart, setCart, wishlist, setWishlist }) {
  const [quickView, setQuickView] = useState(false)
  const quantity = cart.find((item) => item.id === product.id)?.quantity ?? 0
  const wished = wishlist.includes(product.id)
  const price = Number(product.salePrice ?? product.price)
  function add() {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id)
        return found
        ? current.map((item) => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock, 25) } : item)
        : [...current, { ...product, quantity: 1 }]
    })
  }
  return (
    <article className="product-card">
      <button className={`wish-button ${wished ? 'active' : ''}`} onClick={() => setWishlist((items) => wished ? items.filter((id) => id !== product.id) : [...items, product.id])} aria-label="Toggle wishlist">♡</button>
      <Link to={`/product/${product.slug}`} className="product-image">
        {product.images?.[0] ? <img src={product.images[0]} alt={product.name} loading="lazy" /> : <div className="bottle-placeholder"><span>Z</span></div>}
      </Link>
      <div className="product-copy">
        <p className="eyebrow">{product.category}</p>
        <Link to={`/product/${product.slug}`}><h3>{product.name}</h3></Link>
        <p className="product-description">{product.description}</p>
        <p className={`availability ${product.stock > 0 ? '' : 'sold-out'}`}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</p>
        <div className="price-row"><strong>PKR {price.toLocaleString()}</strong>{product.salePrice && <del>PKR {Number(product.price).toLocaleString()}</del>}</div>
        <button className="add-button" onClick={add} disabled={product.stock < 1 || quantity >= Math.min(product.stock, 25)}>{product.stock < 1 ? 'Out of stock' : quantity >= Math.min(product.stock, 25) ? 'Maximum quantity in bag' : quantity ? `Add again · ${quantity} in bag` : 'Add to bag'}</button>
        <button className="quick-view-button" onClick={() => setQuickView(true)}>Quick view</button>
      </div>
      {quickView && <div className="modal-backdrop" role="presentation" onClick={() => setQuickView(false)}><section className="quick-view-modal" role="dialog" aria-modal="true" aria-label={`${product.name} quick view`} onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setQuickView(false)} aria-label="Close quick view">×</button><div className="modal-product-image">{product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <div className="bottle-placeholder"><span>Z</span></div>}</div><div><p className="eyebrow">{product.fragranceFamily || product.category}</p><h2>{product.name}</h2><p>{product.description}</p><strong>PKR {price.toLocaleString()}</strong><p>{product.stock > 0 ? `${product.stock} available` : 'Currently unavailable'}</p><Link className="primary-button" to={`/product/${product.slug}`} onClick={() => setQuickView(false)}>View details</Link></div></section></div>}
    </article>
  )
}

function ProductSection({ title, eyebrow, items, cart, setCart, wishlist, setWishlist }) {
  if (!items.length) return null
  return <section className="section"><div className="section-heading"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div><Link to="/shop">View all →</Link></div><div className="product-grid">{items.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} cart={cart} setCart={setCart} wishlist={wishlist} setWishlist={setWishlist} />)}</div></section>
}

function Header({ cart, wishlist }) {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const navigate = useNavigate()
  const location = useLocation()
  const [announcement, setAnnouncement] = useState('')
  const [serviceUnavailable, setServiceUnavailable] = useState(false)
  const [settingsReload, setSettingsReload] = useState(0)
  useEffect(() => {
    let active = true
    storeApi.settings()
      .then((settings) => {
        if (active) {
          setAnnouncement(settings.announcement ?? '')
          setServiceUnavailable(false)
        }
      })
      .catch(() => {
        if (active) {
          setAnnouncement('')
          setServiceUnavailable(true)
        }
      })
    return () => { active = false }
  }, [settingsReload])
  const active = (path) => location.pathname === path || (path === '/shop' && location.pathname.startsWith('/product/'))
  function submitSearch(event) {
    event.preventDefault()
    navigate(`/shop?search=${encodeURIComponent(search.trim())}`)
    setOpen(false)
    setSearchOpen(false)
  }
  return (
    <header className="site-header">
      <div className="announcement">{announcement || 'A scent that speaks you'}</div>
      <nav className="nav-shell">
        <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <Link className="brand" to="/"><img src={logo} alt="Zevorah" /><span>ZEVORAH</span></Link>
        <div className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink end to="/" onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/shop" className={active('/shop') ? 'active' : ''} onClick={() => setOpen(false)}>Shop</NavLink>
          <NavLink to="/collections" className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setOpen(false)}>Collections</NavLink>
          <NavLink to="/about" className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setOpen(false)}>About</NavLink>
          <NavLink to="/contact" className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setOpen(false)}>Contact</NavLink>
        </div>
        <div className="nav-actions">
          <button className={`nav-search-toggle ${searchOpen ? 'active' : ''}`} onClick={() => setSearchOpen((value) => !value)} aria-label="Open product search">⌕</button>
          <NavLink to="/wishlist" className={({ isActive }) => isActive ? 'active' : ''} aria-label="Wishlist">♡ {wishlist.length > 0 && <b>{wishlist.length}</b>}</NavLink>
          <NavLink to="/cart" className={({ isActive }) => isActive ? 'active' : ''} aria-label="Shopping cart">Bag {count > 0 && <b>{count}</b>}</NavLink>
        </div>
        {searchOpen && <form className="nav-search-form" onSubmit={submitSearch}><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search fragrances" placeholder="Search fragrances" /><button>Search</button></form>}
      </nav>
      {serviceUnavailable && <div className="store-api-error" role="alert">We can’t connect to the store service. Products and checkout may be unavailable. <button type="button" onClick={() => setSettingsReload((value) => value + 1)}>Retry</button></div>}
    </header>
  )
}

function Footer() {
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState('')
  async function subscribe(event) {
    event.preventDefault()
    try { await storeApi.subscribe({ email, consent: true }); setNotice('You are subscribed.'); setEmail('') }
    catch (error) { setNotice(error.response?.data?.message ?? 'Subscription could not be completed.') }
  }
  return (
    <footer>
      <div className="footer-brand"><img src={logo} alt="" /><h2>ZEVORAH</h2><p>A scent that speaks you.</p></div>
      <div><h3>Explore</h3><Link to="/shop">Shop</Link><Link to="/collections">Collections</Link><Link to="/about">Our story</Link></div>
      <div><h3>Customer care</h3><Link to="/track">Track order</Link><Link to="/contact">Contact</Link><Link to="/policies/shipping">Shipping</Link><Link to="/unsubscribe">Unsubscribe</Link></div>
      <div><h3>Stay connected</h3><p>Join our fragrance journal.</p><form className="newsletter" onSubmit={subscribe}><input aria-label="Email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" /><label className="consent"><input type="checkbox" required /> I agree to receive email updates.</label><button>Join</button></form>{notice && <small role="status">{notice}</small>}</div>
      <small>© {new Date().getFullYear()} Zevorah</small>
    </footer>
  )
}

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <section className="not-found-copy" aria-labelledby="not-found-title">
        <p className="eyebrow">A little detour</p>
        <h1 id="not-found-title">404</h1>
        <h2>This scent trail ends here.</h2>
        <p>The page you’re looking for may have moved. Let’s find you something lovely instead.</p>
        <div className="not-found-actions">
          <Link className="primary-button" to="/">Back to home</Link>
          <Link className="outline-button" to="/shop">Explore fragrances</Link>
        </div>
      </section>
      <div className="not-found-art" aria-hidden="true">
        <div className="not-found-orbit not-found-orbit-one" />
        <div className="not-found-orbit not-found-orbit-two" />
        <ThreeBottle />
        <span className="not-found-art-label">LOST IN THE NOTES · ZEVORAH</span>
      </div>
      <span className="not-found-watermark" aria-hidden="true">404</span>
    </main>
  )
}

function Home({ cart, setCart, wishlist, setWishlist }) {
  const [featured, setFeatured] = useState([])
  const [bestSellers, setBestSellers] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [categories, setCategories] = useState([])
  const [settings, setSettings] = useState({})
  const [reviews, setReviews] = useState([])
  useEffect(() => {
    storeApi.featured().then((data) => setFeatured(data.items ?? data)).catch(() => setFeatured([]))
    storeApi.bestSellers().then((data) => setBestSellers(data.items ?? data)).catch(() => setBestSellers([]))
    storeApi.newArrivals().then((data) => setNewArrivals(data.items ?? data)).catch(() => setNewArrivals([]))
    storeApi.categories().then(setCategories).catch(() => setCategories([]))
    storeApi.settings().then(setSettings).catch(() => setSettings({}))
    storeApi.featuredReviews().then(setReviews).catch(() => setReviews([]))
  }, [])
  const hero = settings.hero ?? {}
  const banner = settings.banners?.[0]
  return (
    <main>
      <section className="hero">
        <div className="hero-copy"><p className="eyebrow">{hero.eyebrow ?? 'The signature collection'}</p><h1>{hero.title ?? <>A Scent That<br />Speaks You</>}</h1><p>{hero.description ?? 'Discover fragrances composed for presence, memory and the moments that become yours.'}</p><Link className="primary-button" to={hero.ctaUrl ?? '/shop'}>{hero.ctaLabel ?? 'Shop Collection'}</Link></div>
        <div className="hero-art"><ThreeBottle /><div className="hero-art-caption"><span>THE ART OF PRESENCE</span><span>PARFUM · NO. 01</span></div></div>
      </section>
      {categories.length > 0 && <section className="category-section"><p className="eyebrow">Find your family</p><h2>Explore the collections</h2><div className="category-grid">{categories.slice(0, 4).map((category, index) => <Link key={category.id} to={`/shop?category=${encodeURIComponent(category.name)}`} className={`category-card category-${index % 4}`}><span>{category.name}</span><b>Discover →</b></Link>)}</div></section>}
      <ProductSection title="Bestselling scents" eyebrow="Loved by fragrance seekers" items={bestSellers} {...{ cart, setCart, wishlist, setWishlist }} />
      <ProductSection title="Just arrived" eyebrow="New to the house" items={newArrivals} {...{ cart, setCart, wishlist, setWishlist }} />
      <ProductSection title="Signature fragrances" eyebrow="Curated for you" items={featured} {...{ cart, setCart, wishlist, setWishlist }} />
      {banner && <section className="story-strip"><div><p className="eyebrow">{banner.eyebrow ?? 'The house of Zevorah'}</p><h2>{banner.title}</h2></div><p>{banner.description}</p>{banner.ctaUrl && <Link className="outline-button" to={banner.ctaUrl}>{banner.ctaLabel ?? 'Discover'}</Link>}</section>}
      {settings.about && <section className="story-strip"><div><p className="eyebrow">Our story</p><h2>{settings.about.title ?? 'The house of Zevorah'}</h2></div><p>{settings.about.content ?? settings.about.description}</p></section>}
      <section className="category-section why-section"><p className="eyebrow">The Zevorah point of view</p><h2>Made for your own signature</h2><div className="value-grid"><article><h3>Considered compositions</h3><p>Explore fragrance families and notes to find a scent that feels personal.</p></article><article><h3>Everyday expression</h3><p>Discover fragrances for the moments and moods that make up your day.</p></article><article><h3>Thoughtful discovery</h3><p>Browse a curated collection with clear product and delivery information.</p></article></div></section>
      {reviews.length > 0 && <section className="section"><div className="section-heading"><div><p className="eyebrow">Customer notes</p><h2>Words from our customers</h2></div></div><div className="review-grid">{reviews.slice(0, 3).map((review) => <blockquote key={review.id}><p>“{review.comment}”</p><footer>{review.customerName} · {'★'.repeat(review.rating)}</footer></blockquote>)}</div></section>}
      {settings.faqs?.length > 0 && <section className="faq-section"><p className="eyebrow">A little more information</p><h2>Frequently asked</h2>{settings.faqs.slice(0, 4).map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</section>}
      {settings.socialLinks && Object.values(settings.socialLinks).some(Boolean) && <section className="social-section"><p className="eyebrow">Follow along</p><h2>Find us online</h2>{Object.entries(settings.socialLinks).filter(([, url]) => url).map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}</section>}
    </main>
  )
}

function Shop({ cart, setCart, wishlist, setWishlist }) {
  const [data, setData] = useState({ items: [], meta: { total: 0, page: 1, pages: 0 } })
  const [categories, setCategories] = useState([])
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const family = params.get('family') ?? ''
  const category = params.get('category') ?? ''
  const sort = params.get('sort') ?? 'newest'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [minPrice, setMinPrice] = useState(params.get('minPrice') ?? '')
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') ?? '')
  const [availability, setAvailability] = useState(params.get('inStock') ?? '')
  useEffect(() => {
    let active = true
    storeApi.products({
      search: search || undefined, family: family || undefined, category: category || undefined,
      sort, page: params.get('page') ?? 1, minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined, inStock: availability || undefined,
    })    .then((result) => { if (active) { setData(result); setError('') } })
      .catch((err) => { if (active) setError(err.response?.data?.message ?? 'Products could not be loaded') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [search, family, category, sort, params, minPrice, maxPrice, availability])
  useEffect(() => { storeApi.categories().then(setCategories).catch(() => setCategories([])) }, [])
  function setFilter(key, value) {
    setLoading(true)
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setParams(next)
  }
  function applyPrice(event) {
    event.preventDefault()
    setLoading(true)
    const next = new URLSearchParams(params)
    if (minPrice) next.set('minPrice', minPrice); else next.delete('minPrice')
    if (maxPrice) next.set('maxPrice', maxPrice); else next.delete('maxPrice')
    next.delete('page')
    setParams(next)
  }
  function clearFilters() {
    setLoading(true)
    setMinPrice(''); setMaxPrice(''); setAvailability('')
    setParams(new URLSearchParams())
  }
  return (
    <main className="shop-page">
      <div className="page-heading"><p className="eyebrow">The collection</p><h1>Shop fragrances</h1></div>
      <div className="shop-layout">
        <aside><h3>Category</h3><button className={!category ? 'active' : ''} onClick={() => setFilter('category', '')}>All categories</button>{categories.map((item) => <button key={item.id} className={category === item.name ? 'active' : ''} onClick={() => setFilter('category', item.name)}>{item.name}</button>)}<h3>Fragrance family</h3>{['', 'Floral', 'Woody', 'Fresh', 'Oriental'].map((value) => <button key={value} className={family === value ? 'active' : ''} onClick={() => setFilter('family', value)}>{value || 'All families'}</button>)}<h3>Price range</h3><form className="price-filter" onSubmit={applyPrice}><input aria-label="Minimum price" type="number" min="0" placeholder="Min PKR" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} /><input aria-label="Maximum price" type="number" min="0" placeholder="Max PKR" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /><button>Apply</button></form><h3>Availability</h3><button className={availability === 'true' ? 'active' : ''} onClick={() => { const next = availability === 'true' ? '' : 'true'; setAvailability(next); setFilter('inStock', next) }}>In stock</button><button onClick={clearFilters}>Clear all filters</button></aside>
        <section>
          <div className="shop-toolbar"><span>{data.meta?.total ?? data.items?.length ?? 0} products</span><input value={search} onChange={(event) => setFilter('search', event.target.value)} placeholder="Search fragrances" /><select value={sort} onChange={(event) => setFilter('sort', event.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="priceAsc">Price: low to high</option><option value="priceDesc">Price: high to low</option><option value="popular">Popularity</option></select></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {loading ? <div className="product-grid">{Array.from({ length: 6 }, (_, index) => <div key={index} className="product-skeleton" />)}</div> : <div className="product-grid">{(data.items ?? []).map((product) => <ProductCard key={product.id} product={product} cart={cart} setCart={setCart} wishlist={wishlist} setWishlist={setWishlist} />)}</div>}
          {!loading && !data.items?.length && <div className="empty-state"><h2>No fragrances found</h2><p>Try another search or clear your filters.</p></div>}
          {data.meta?.pages > 1 && <div className="pagination"><button disabled={data.meta.page <= 1} onClick={() => setFilter('page', String(data.meta.page - 1))}>Previous</button><span>Page {data.meta.page} of {data.meta.pages}</span><button disabled={data.meta.page >= data.meta.pages} onClick={() => setFilter('page', String(data.meta.page + 1))}>Next</button></div>}
        </section>
      </div>
    </main>
  )
}

function ProductPage({ cart, setCart, wishlist, setWishlist }) {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [selectedImage, setSelectedImage] = useState(0)
  const [size, setSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [reviewMessage, setReviewMessage] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    storeApi.product(slug).then(async (item) => {
      if (!active) return
      setError(''); setProduct(item); setSelectedImage(0); setSize(item.sizes?.[0] ?? '')
      const [recommendations, productReviews] = await Promise.all([
        storeApi.products({ category: item.category, limit: 5 }).catch(() => ({ items: [] })),
        storeApi.reviews(item.id).catch(() => []),
      ])
      if (active) {
        setRelated((recommendations.items ?? []).filter((candidate) => candidate.id !== item.id).slice(0, 4))
        setReviews(productReviews)
      }
    }).catch(() => { if (active) { setProduct(null); setError('Product not found') } })
    return () => { active = false }
  }, [slug])
  if (error && (!product || product.slug === slug)) return <main className="empty-state"><h1>{error}</h1><Link className="primary-button" to="/shop">Back to shop</Link></main>
  if (!product || product.slug !== slug) return <main className="loading">Loading fragrance…</main>
  const wished = wishlist.includes(product.id)
  function add() { setCart((current) => { const found = current.find((item) => item.id === product.id && item.selectedSize === size); return found ? current.map((item) => item.id === product.id && item.selectedSize === size ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock, 25) } : item) : [...current, { ...product, selectedSize: size, quantity: Math.min(quantity, product.stock, 25) }] }) }
  return (
    <main className="detail-page">
      <div className="gallery"><div className="detail-image">{product.images?.[selectedImage] ? <img src={product.images[selectedImage]} alt={product.name} /> : <div className="bottle-placeholder"><span>Z</span></div>}</div>{product.images?.length > 1 && <div className="gallery-thumbs">{product.images.map((image, index) => <button className={index === selectedImage ? 'active' : ''} key={image} onClick={() => setSelectedImage(index)}><img loading="lazy" src={image} alt={`${product.name} view ${index + 1}`} /></button>)}</div>}</div>
      <div className="detail-copy"><p className="eyebrow">{product.brand} · {product.category} · {product.fragranceFamily}</p><h1>{product.name}</h1><p className="detail-price">PKR {Number(product.salePrice ?? product.price).toLocaleString()} {product.salePrice && <del>PKR {Number(product.price).toLocaleString()}</del>}</p><p>{product.description}</p><p className={product.stock > 0 ? 'availability' : 'availability sold-out'}>{product.stock > 0 ? `${product.stock} in stock` : 'Currently unavailable'}</p>{product.sizes?.length > 0 && <label className="size-picker">Size<select value={size} onChange={(event) => setSize(event.target.value)}>{product.sizes.map((option) => <option key={option}>{option}</option>)}</select></label>}<label className="quantity-picker">Quantity<input type="number" min="1" max={Math.min(product.stock, 25)} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(Number(event.target.value), Math.min(product.stock, 25))))} /></label>{[['Top notes', product.topNotes], ['Middle notes', product.middleNotes], ['Base notes', product.baseNotes]].map(([label, notes]) => notes?.length > 0 && <div className="notes" key={label}><strong>{label}</strong><span>{notes.join(' · ')}</span></div>)}{product.classification && <p className="classification">Classification: {product.classification}</p>}<div className="detail-actions"><button className="primary-button" disabled={!product.stock} onClick={add}>Add to bag</button><button className="outline-button" onClick={() => setWishlist((items) => wished ? items.filter((id) => id !== product.id) : [...items, product.id])}>{wished ? 'Saved' : 'Add to wishlist'} ♡</button></div></div>
      {reviews.length > 0 && <section className="product-reviews"><h2>Customer reviews</h2>{reviews.map((review) => <article key={review.id}><strong>{review.customerName} · {'★'.repeat(review.rating)}</strong><p>{review.comment}</p></article>)}</section>}
      <section className="review-form-section"><h2>Share your experience</h2><p>Reviews are limited to verified, delivered orders and are moderated before publication.</p><form onSubmit={async (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const formElement = event.currentTarget; try { await storeApi.review({ productId: product.id, customerName: form.get('name'), orderNumber: form.get('orderNumber'), phone: form.get('phone'), rating: Number(form.get('rating')), comment: form.get('comment') }); setReviewMessage('Thank you. Your review will appear after moderation.'); formElement.reset() } catch (err) { setReviewMessage(err.response?.data?.message ?? 'Review could not be submitted.') } }}><input name="name" required maxLength="120" placeholder="Your name" /><input name="orderNumber" required placeholder="Order number" /><input name="phone" required placeholder="Phone used for order" /><select name="rating" defaultValue="5"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select><textarea name="comment" required minLength="10" maxLength="2000" placeholder="Your review" /><button className="outline-button">Submit review</button></form>{reviewMessage && <p role="status">{reviewMessage}</p>}</section>
      {related.length > 0 && <section className="related-products"><h2>You may also like</h2><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} cart={cart} setCart={setCart} wishlist={wishlist} setWishlist={setWishlist} />)}</div></section>}
    </main>
  )
}

function Cart({ cart, setCart }) {
  const navigate = useNavigate()
  const subtotal = cart.reduce((sum, item) => sum + Number(item.salePrice ?? item.price) * item.quantity, 0)
  function change(id, size, quantity) {
    setCart((items) => {
      if (quantity <= 0) return items.filter((item) => !(item.id === id && (item.selectedSize ?? '') === size))
      return items.map((item) => {
        if (item.id !== id || (item.selectedSize ?? '') !== size) return item
        return { ...item, quantity: Math.min(quantity, Number(item.stock ?? 25), 25) }
      })
    })
  }
  return <main className="cart-page"><div className="page-heading"><p className="eyebrow">Your selection</p><h1>Shopping bag</h1></div>{cart.length ? <div className="cart-layout"><div>{cart.map((item) => <article className="cart-line" key={`${item.id}-${item.selectedSize ?? ''}`}><div className="cart-thumb">{item.images?.[0] ? <img src={item.images[0]} alt="" loading="lazy" /> : 'Z'}</div><div><h3>{item.name}</h3><p>{item.selectedSize && `${item.selectedSize} · `}PKR {Number(item.salePrice ?? item.price).toLocaleString()}</p></div><div className="quantity"><button aria-label={`Remove one ${item.name}`} onClick={() => change(item.id, item.selectedSize ?? '', item.quantity - 1)}>−</button><span>{item.quantity}</span><button aria-label={`Add one ${item.name}`} disabled={item.quantity >= Math.min(Number(item.stock ?? 25), 25)} onClick={() => change(item.id, item.selectedSize ?? '', item.quantity + 1)}>+</button></div></article>)}</div><aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>PKR {subtotal.toLocaleString()}</strong></div><div><span>Delivery</span><strong>Confirmed at checkout</strong></div><div className="summary-total"><span>Subtotal</span><strong>PKR {subtotal.toLocaleString()}</strong></div><button className="primary-button checkout-entry-button" onClick={() => navigate('/checkout')}><img src={logo} alt="" />Secure checkout</button></aside></div> : <div className="empty-state"><h2>Your bag is empty</h2><Link className="primary-button" to="/shop">Explore the collection</Link></div>}</main>
}

function Checkout({ cart, setCart }) {
  const [searchParams] = useSearchParams()
  const paymentCancelled = searchParams.get('payment') === 'cancelled'
  const cancelledOrderId = searchParams.get('orderId')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [paymentChoice, setPaymentChoice] = useState(() => paymentCancelled ? 'CARD' : 'COD')
  const paymentMethod = paymentChoice === 'COD' ? 'COD' : 'SAFEPAY'
  const [couponCode, setCouponCode] = useState('')
  const [coupon, setCoupon] = useState(null)
  const [couponMessage, setCouponMessage] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const [shippingPolicy, setShippingPolicy] = useState(null)
  const [shippingError, setShippingError] = useState('')
  const [shippingLoading, setShippingLoading] = useState(true)
  const [cartSyncing, setCartSyncing] = useState(() => cart.length > 0)
  const [cartSyncError, setCartSyncError] = useState('')
  const [idempotencyKey] = useState(() => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`)
  const subtotal = cart.reduce((sum, item) => sum + Number(item.salePrice ?? item.price) * item.quantity, 0)
  useEffect(() => {
    if (!cart.length) return

    let active = true
    Promise.all(cart.map(async (item) => {
      try {
        const current = await storeApi.product(item.slug)
        return { ...current, selectedSize: item.selectedSize, quantity: item.quantity }
      } catch {
        return null
      }
    })).then((freshItems) => {
      if (!active) return
      const missingProducts = freshItems.filter((item) => !item).length
      const availableItems = freshItems.filter(Boolean)
      const insufficientStock = availableItems.filter((item) => Number(item.stock) < item.quantity)
      if (!missingProducts && !insufficientStock.length) {
        setCart((current) => {
          const needsRefresh = current.some((item) => {
            const fresh = availableItems.find((candidate) => candidate.id === item.id && candidate.selectedSize === item.selectedSize)
            return !fresh || Number(item.price) !== Number(fresh.price) ||
              Number(item.salePrice ?? 0) !== Number(fresh.salePrice ?? 0) ||
              Number(item.stock) !== Number(fresh.stock)
          })
          if (!needsRefresh) return current
          return current.map((item) => {
            const fresh = availableItems.find((candidate) => candidate.id === item.id && candidate.selectedSize === item.selectedSize)
            return fresh ? { ...fresh, quantity: item.quantity } : item
          })
        })
      }
      if (missingProducts || insufficientStock.length) {
        setCartSyncError(missingProducts
          ? 'A product in your bag is no longer available. Review your bag before checkout.'
          : 'One or more quantities exceed current stock. Review your bag before checkout.')
      } else {
        setCartSyncError('')
      }
    }).catch(() => {
      if (active) setCartSyncError('Current prices and stock could not be checked. Please try again before placing the order.')
    }).finally(() => {
      if (active) setCartSyncing(false)
    })
    return () => { active = false }
  }, [cart, setCart])
  useEffect(() => {
    let active = true
    storeApi.settings()
      .then((settings) => {
        if (active) {
          setShippingPolicy(settings.shipping ?? null)
          setShippingError('')
        }
      })
      .catch((err) => {
        if (active) setShippingError(err.response?.data?.message ?? 'Delivery charges could not be loaded. Please try again.')
      })
      .finally(() => { if (active) setShippingLoading(false) })
    return () => { active = false }
  }, [])
  const shippingFee = Number(shippingPolicy?.fee)
  const freeShippingThreshold = shippingPolicy?.freeShippingThreshold
  const validShippingPolicy = shippingPolicy &&
    Number.isFinite(shippingFee) && shippingFee >= 0 &&
    (freeShippingThreshold == null || freeShippingThreshold === '' ||
      (Number.isFinite(Number(freeShippingThreshold)) && Number(freeShippingThreshold) >= 0))
  const shipping = validShippingPolicy
    ? (freeShippingThreshold != null && freeShippingThreshold !== '' && subtotal >= Number(freeShippingThreshold) ? 0 : shippingFee)
    : null
  async function applyCoupon() {
    setCouponMessage('')
    setCouponLoading(true)
    try { const validated = await storeApi.validateCoupon({ code: couponCode, subtotal }); setCoupon(validated); setCouponMessage(`Discount applied: PKR ${validated.discount.toLocaleString()}`) }
    catch (err) { setCoupon(null); setCouponMessage(err.response?.data?.message ?? 'Coupon is invalid.') }
    finally { setCouponLoading(false) }
  }
  async function submit(event) {
    event.preventDefault()
    if (loading || cartSyncing || cartSyncError || shippingLoading || shipping === null) return
    setLoading(true); setError('')
    const form = new FormData(event.currentTarget)
      const input = Object.fromEntries([...form.entries()].filter(([key]) => key !== 'paymentChoice'))
    try {
      const response = await storeApi.checkout({ ...input, paymentMethod, idempotencyKey, couponCode: coupon?.code, items: cart.map((item) => ({ productId: item.id, quantity: item.quantity, size: item.selectedSize ?? item.sizes?.[0] ?? '' })) })
      sessionStorage.setItem('zevorah_order_tracking', JSON.stringify({
        orderId: response.order.id,
        orderNumber: response.order.orderNumber,
        trackingToken: response.trackingToken,
      }))
      sessionStorage.removeItem('zevorah_safepay_order')
      if (response.checkoutUrl) {
        window.location.assign(response.checkoutUrl)
        return
      }
      setCart([]); setResult(response)
    } catch (err) { setError(err.response?.data?.message ?? 'We could not place your order.') } finally { setLoading(false) }
  }
  if (result) return <main className="confirmation"><p className="eyebrow">Cash on delivery · Order placed</p><h1>Thank you for your order</h1><p>Your order number is <strong>{result.order.orderNumber}</strong>.</p><div className="confirmation-summary"><h2>Order summary</h2>{result.order.items.map((item) => <p key={`${item.productId}-${item.size}`}>{item.name} · {item.size} × {item.quantity} <strong>PKR {Number(item.lineTotal).toLocaleString()}</strong></p>)}<p>Subtotal <strong>PKR {Number(result.order.subtotal).toLocaleString()}</strong></p><p>Shipping <strong>PKR {Number(result.order.shippingFee).toLocaleString()}</strong></p><p>Discount <strong>− PKR {Number(result.order.discount).toLocaleString()}</strong></p><p>Total due on delivery <strong>PKR {Number(result.order.total).toLocaleString()}</strong></p><p>Payment method: Cash on Delivery</p></div><p>Keep this secure tracking token; it is required to view order progress.</p><code>{result.trackingToken}</code><Link className="primary-button" to="/track">Track order</Link></main>
  if (!cart.length) return <main className={paymentCancelled ? 'confirmation payment-result' : 'empty-state'}>{paymentCancelled ? <><p className="eyebrow">Safepay payment cancelled</p><h1>Payment wasn’t completed</h1><p>Your order was cancelled and no payment was confirmed.</p>{cancelledOrderId && <p>Order reference: <strong>{cancelledOrderId}</strong></p>}<p>If your bank shows a charge, contact us so we can check it.</p><Link className="primary-button" to="/shop">Return to shop</Link></> : <><h1>Your bag is empty</h1><Link className="primary-button" to="/shop">Return to shop</Link></>}</main>
  return <main className="checkout-page"><div className="page-heading"><p className="eyebrow">Secure checkout</p><h1>Checkout</h1></div>{paymentCancelled && <section className="payment-cancellation" role="status"><p className="eyebrow">Safepay payment cancelled</p><h2>Payment wasn’t completed</h2><p>Your order was cancelled and no payment was confirmed. Your bag is still saved, so you can try again.</p>{cancelledOrderId && <p>Order reference: <strong>{cancelledOrderId}</strong></p>}</section>}<div className="checkout-layout"><form className="checkout-form" onSubmit={submit}><label>Full name<input name="customerName" autoComplete="name" required maxLength="160" /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" pattern="[+0-9(). -]{7,30}" required maxLength="30" /></label><label>Email <span>(optional)</span><input name="email" type="email" autoComplete="email" maxLength="254" /></label><label>City<input name="city" autoComplete="address-level2" required maxLength="100" /></label><label>Address<textarea name="address" autoComplete="street-address" required maxLength="2000" /></label><label>Postal code<input name="postalCode" autoComplete="postal-code" maxLength="20" /></label><label>Order notes<textarea name="customerNotes" maxLength="1000" /></label><fieldset className="payment-methods"><legend>Choose how to pay</legend><p className="payment-methods-note">Choose a payment method. Online payments continue through our secure payment page.</p><div className="payment-choice-grid"><label className={`payment-option ${paymentChoice === 'COD' ? 'selected' : ''}`}><input type="radio" name="paymentChoice" value="COD" checked={paymentChoice === 'COD'} onChange={() => setPaymentChoice('COD')} /><span className="payment-choice-mark payment-cod-mark">COD</span><span className="payment-option-copy"><strong>Cash on delivery</strong><small>Pay when your order arrives.</small></span></label>{[['CARD','Debit / credit card','Visa and Mastercard','card'],['EASYPAISA','Easypaisa','Pay online with Easypaisa','easypaisa'],['JAZZCASH','JazzCash','Pay online with JazzCash','jazzcash'],['RAAST','Raast','Pay online with Raast','raast']].map(([value, label, description, logoType]) => { const paymentLogo = { card: cardLogo, easypaisa: easypaisaLogo, jazzcash: jazzcashLogo, raast: raastLogo }[logoType]; return <label key={value} className={`payment-option ${paymentChoice === value ? 'selected' : ''}`}><input type="radio" name="paymentChoice" value={value} checked={paymentChoice === value} onChange={() => setPaymentChoice(value)} /><span className={`payment-choice-mark payment-logo payment-logo-${logoType}`} aria-hidden="true"><img src={paymentLogo} alt="" /></span><span className="payment-option-copy"><strong>{label}</strong><small>{description}</small></span></label> })}</div><small className="payment-methods-footnote">Your payment details are entered on the secure payment page.</small></fieldset>{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button checkout-submit" disabled={loading || cartSyncing || Boolean(cartSyncError) || shippingLoading || shipping === null}><img src={logo} alt="" />{loading ? 'Preparing secure checkout…' : cartSyncing ? 'Checking prices and stock…' : shippingLoading ? 'Loading delivery charges…' : shipping === null ? 'Checkout temporarily unavailable' : paymentMethod === 'SAFEPAY' ? 'Continue to secure payment' : 'Place COD order'}</button><div className="checkout-trust"><span>Secure checkout</span><span>Protected payment</span><span>Carefully packed</span></div></form><aside className="order-summary"><h2>Your order</h2>{cart.map((item) => <p key={`${item.id}-${item.selectedSize ?? ''}`}>{item.name} × {item.quantity}<strong>PKR {(Number(item.salePrice ?? item.price) * item.quantity).toLocaleString()}</strong></p>)}{cartSyncError && <p className="form-error" role="alert">{cartSyncError} <Link to="/cart">Return to your bag</Link>.</p>}<form className="coupon-form" onSubmit={(event) => { event.preventDefault(); applyCoupon() }}><input value={couponCode} onChange={(event) => { setCouponCode(event.target.value); setCoupon(null); setCouponMessage('') }} placeholder="Coupon code" /><button className="outline-button" disabled={couponLoading || !couponCode.trim()}>{couponLoading ? 'Checking…' : 'Apply'}</button></form>{couponMessage && <p role="status">{couponMessage}</p>}{shippingError && <p className="form-error" role="alert">{shippingError}</p>}{!shippingLoading && !shippingError && shipping === null && <p className="form-error" role="alert">Delivery rates have not been configured by the store yet. Please contact us before placing an order.</p>}<p>Subtotal <strong>PKR {subtotal.toLocaleString()}</strong></p><p>Delivery <strong>{shipping === null ? shippingLoading ? 'Loading…' : 'Unavailable' : `PKR ${shipping.toLocaleString()}`}</strong></p><p>Discount <strong>− PKR {(coupon?.discount ?? 0).toLocaleString()}</strong></p><p className="summary-total">Total <strong>{shipping === null ? '—' : `PKR ${(subtotal + shipping - (coupon?.discount ?? 0)).toLocaleString()}`}</strong></p></aside></div></main>
}

function PaymentResult({ setCart }) {
  const [params] = useSearchParams()
  const orderId = params.get('orderId')
  const redirectUnverified = params.get('payment') === 'unverified'
  const [tracking] = useState(readOrderTracking)
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const hasValidTracking = Boolean(orderId && tracking && tracking.orderId === orderId)
  const isChecking = checking || (hasValidTracking && !order && !error)

  useEffect(() => {
    let active = true
    if (!hasValidTracking) return () => { active = false }

    storeApi.track(tracking.orderNumber, tracking.trackingToken)
      .then((result) => {
        if (!active) return
        setOrder(result)
        setError('')
        if (result.paymentStatus === 'PAID') {
          setCart([])
        }
      })
      .catch(() => {
        if (active) setError('Payment status could not be checked. Please try again.')
      })
      .finally(() => { if (active) setChecking(false) })

    return () => { active = false }
  }, [hasValidTracking, tracking, refresh, setCart])

  return <main className="confirmation payment-result">
    <p className="eyebrow">Safepay checkout</p>
    <h1>{order?.paymentStatus === 'PAID' ? 'Payment confirmed' : 'Payment processing'}</h1>
    {order && <p>Order <strong>{order.orderNumber}</strong> · Payment status: <strong>{order.paymentStatus}</strong></p>}
    {redirectUnverified && <p className="payment-notice" role="status">The return link could not be verified. Your order will only show as paid after Safepay confirms it.</p>}
    {!hasValidTracking && <p className="form-error" role="alert">We could not match this return to a saved order. Use your order number and tracking token to check its status.</p>}
    {!redirectUnverified && order?.paymentStatus !== 'PAID' && <p>We are waiting for Safepay’s verified confirmation. Do not retry the payment unless Safepay shows it was unsuccessful.</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {order?.paymentStatus !== 'PAID' && <button className="outline-button" disabled={isChecking} onClick={() => { setError(''); setChecking(true); setRefresh((value) => value + 1) }}>{isChecking ? 'Checking…' : 'Check payment status'}</button>}
    {order?.paymentStatus === 'PAID' && <Link className="primary-button" to="/track">Track order</Link>}
  </main>
}

function Track() {
  const [savedTracking, setSavedTracking] = useState(readOrderTracking)
  const [number, setNumber] = useState(savedTracking?.orderNumber ?? '')
  const [token, setToken] = useState(savedTracking?.trackingToken ?? '')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!savedTracking) return
    let active = true
    storeApi.track(savedTracking.orderNumber, savedTracking.trackingToken)
      .then((result) => { if (active) { setOrder(result); setError('') } })
      .catch(() => { if (active) setError('Saved order details could not be loaded. Check the order number and token below.') })
    return () => { active = false }
  }, [savedTracking])

  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true)
    try { setOrder(await storeApi.track(number, token)) } catch { setOrder(null); setError('No matching order was found.') } finally { setLoading(false) }
  }
  const autoChecking = Boolean(savedTracking && !order && !error)
  function forgetOrder() {
    sessionStorage.removeItem('zevorah_order_tracking')
    sessionStorage.removeItem('zevorah_safepay_order')
    setSavedTracking(null)
    setNumber('')
    setToken('')
    setOrder(null)
  }
  return <main className="track-page"><div className="page-heading"><p className="eyebrow">Order care</p><h1>Track your order</h1></div>{autoChecking && <p role="status">Loading your latest order…</p>}<form onSubmit={submit}><input name="number" value={number} onChange={(event) => setNumber(event.target.value)} placeholder="Order number" required /><input name="token" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Secure tracking token" required /><button className="primary-button" disabled={loading}>{loading ? 'Checking…' : 'Track order'}</button>{savedTracking && <button type="button" className="outline-button" onClick={forgetOrder}>Forget this order</button>}</form>{error && <p className="form-error" role="alert">{error}</p>}{order && <div className="tracking-result"><p>Order {order.orderNumber}</p><h2>{order.status}</h2><p>Payment: {order.paymentStatus}</p><ol className="order-timeline">{order.history.map((event) => <li key={event.id}><strong>{event.toStatus}</strong><span>{new Date(event.createdAt).toLocaleString()}</span></li>)}</ol></div>}</main>
}

function SimplePage({ title, children }) {
  return <main className="simple-page"><p className="eyebrow">Zevorah</p><h1>{title}</h1><div>{children}</div></main>
}

function CollectionsPage() {
  const [categories, setCategories] = useState([])
  useEffect(() => { storeApi.categories().then(setCategories).catch(() => setCategories([])) }, [])
  return <main className="category-section collections-page"><p className="eyebrow">Explore by character</p><h1>Collections</h1>{categories.length ? <div className="category-grid">{categories.map((category, index) => <Link key={category.id} to={`/shop?category=${encodeURIComponent(category.name)}`} className={`category-card category-${index % 4}`}><span>{category.name}</span><b>{category.description || 'Explore collection'} →</b></Link>)}</div> : <div className="empty-state"><p>Collections are being prepared.</p><Link className="primary-button" to="/shop">Browse all fragrances</Link></div>}</main>
}

function AboutPage() {
  const [about, setAbout] = useState(null)
  useEffect(() => { storeApi.settings().then((settings) => setAbout(settings.about ?? null)).catch(() => setAbout(null)) }, [])
  return <SimplePage title={about?.title ?? 'Our story'}><p>{about?.content ?? about?.description ?? 'Zevorah brings together a considered collection of fragrances for personal expression.'}</p></SimplePage>
}

function ContactPage() {
  const [message, setMessage] = useState('')
  const [contact, setContact] = useState({})
  useEffect(() => { storeApi.settings().then((settings) => setContact(settings.contact ?? {})).catch(() => setContact({})) }, [])
  async function submit(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = Object.fromEntries(new FormData(event.currentTarget))
    try { await storeApi.contact(form); setMessage('Your message has been received.'); formElement.reset() }
    catch (error) { setMessage(error.response?.data?.message ?? 'Your message could not be sent.') }
  }
  return <main className="contact-page"><div className="page-heading"><p className="eyebrow">We are here to help</p><h1>Contact</h1></div>{contact.email && <p className="contact-detail">{contact.email}</p>}<form className="contact-form" onSubmit={submit}><label>Your name<input name="customerName" required maxLength="120" /></label><label>Email<input name="email" type="email" required maxLength="254" /></label><label>Subject<input name="subject" required maxLength="180" /></label><label>Message<textarea name="message" required minLength="10" maxLength="4000" /></label><button className="primary-button">Send message</button>{message && <p role="status">{message}</p>}</form></main>
}

function PolicyPage() {
  const { policy } = useParams()
  const [content, setContent] = useState('')
  useEffect(() => { storeApi.settings().then((settings) => setContent(settings.policies?.[policy] ?? '')).catch(() => setContent('')) }, [policy])
  return <SimplePage title={policy.replaceAll('-', ' ')}><p>{content || 'Please contact us for information about this policy.'}</p></SimplePage>
}

function UnsubscribePage() {
  const [notice, setNotice] = useState('')
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const email = new FormData(form).get('email')
    try { await storeApi.unsubscribe({ email }); setNotice('If this email was subscribed, it has been unsubscribed.'); form.reset() }
    catch (error) { setNotice(error.response?.data?.message ?? 'We could not process the unsubscribe request.') }
  }
  return <main className="simple-page"><p className="eyebrow">Email preferences</p><h1>Unsubscribe</h1><p>Enter the email address you no longer want to receive updates at.</p><form className="unsubscribe-form" onSubmit={submit}><input name="email" type="email" required placeholder="Email address" /><button className="primary-button">Unsubscribe</button></form>{notice && <p role="status">{notice}</p>}</main>
}

function Wishlist({ wishlist, cart, setCart, setWishlist }) {
  const [products, setProducts] = useState([])
  useEffect(() => { storeApi.products({ limit: 50 }).then((data) => setProducts((data.items ?? []).filter((product) => wishlist.includes(product.id)))).catch(() => setProducts([])) }, [wishlist])
  return <main className="shop-page"><div className="page-heading"><p className="eyebrow">Saved for later</p><h1>Wishlist</h1></div>{products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} cart={cart} setCart={setCart} wishlist={wishlist} setWishlist={setWishlist} />)}</div> : <div className="empty-state"><h2>No saved fragrances</h2><Link className="primary-button" to="/shop">Explore fragrances</Link></div>}</main>
}

function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem('zevorah_admin_token') || '')
  const [tab, setTab] = useState('Overview')
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [orderStatus, setOrderStatus] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [editingProduct, setEditingProduct] = useState(null)
  const [imageDraft, setImageDraft] = useState('')
  const [uploadingImages, setUploadingImages] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  useEffect(() => {
    if (!token) return
    let active = true
    const loaders = {
      Overview: () => Promise.all([
        storeApi.adminDashboard(token),
        storeApi.adminGet(token, 'analytics'),
        storeApi.adminGet(token, 'orders'),
      ]).then(([dashboard, analytics, orders]) => ({ dashboard, analytics, orders: orders.items ?? [] })),
      Products: () => storeApi.adminProducts(token).then((value) => ({ products: value.items ?? [] })),
      Categories: () => storeApi.adminGet(token, 'categories').then((categories) => ({ categories })),
      Orders: () => storeApi.adminGet(token, 'orders', { params: {
        search: query || undefined, status: orderStatus || undefined,
        paymentStatus: paymentStatus || undefined, from: fromDate || undefined, to: toDate || undefined,
      } }).then((orders) => ({ orders: orders.items ?? [] })),
      Customers: () => storeApi.adminGet(token, 'customers', { params: { search: query || undefined } }).then((customers) => ({ customers })),
      Inventory: () => Promise.all([storeApi.adminGet(token, 'inventory'), storeApi.adminGet(token, 'inventory/history')]).then(([inventory, history]) => ({ inventory, inventoryHistory: history })),
      Coupons: () => storeApi.adminGet(token, 'coupons').then((coupons) => ({ coupons })),
      Reviews: () => storeApi.adminGet(token, 'reviews').then((reviews) => ({ reviews })),
      Newsletter: () => storeApi.adminGet(token, 'newsletter').then((subscribers) => ({ subscribers })),
      Messages: () => storeApi.adminGet(token, 'contact').then((messages) => ({ messages })),
      Content: () => storeApi.settings().then((settings) => ({ settings })),
      Reports: () => Promise.all([storeApi.adminGet(token, 'analytics'), storeApi.adminGet(token, 'reports/sales')]).then(([analytics, report]) => ({ analytics, report })),
    }
    ;(loaders[tab] ?? loaders.Overview)()
      .then((result) => { if (active) { setData(result); setError('') } })
      .catch((err) => { if (active) setError(err.response?.data?.message ?? 'Unable to load this admin section') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, tab, query, orderStatus, paymentStatus, fromDate, toDate, reloadKey])

  async function refresh() {
    setLoading(true)
    setData({})
    setReloadKey((value) => value + 1)
  }
  async function perform(action, message = 'Changes saved') {
    setError(''); setNotice('')
    try { await action(); setNotice(message); await refresh(); return true }
    catch (err) { setError(err.response?.data?.message ?? 'Action could not be completed'); return false }
  }

  async function login(event) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const data = await storeApi.adminLogin({ email: form.get('email'), password: form.get('password') })
      sessionStorage.setItem('zevorah_admin_token', data.accessToken)
      setToken(data.accessToken)
    } catch (err) { setError(err.response?.data?.message ?? 'Login failed') }
  }
  async function saveProduct(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const product = Object.fromEntries(form.entries())
    product.price = Number(product.price)
    product.salePrice = product.salePrice ? Number(product.salePrice) : null
    product.stock = Number(product.stock)
    product.sizes = String(product.sizes).split(',').map((item) => item.trim()).filter(Boolean)
    product.images = String(product.images).split(/[\n,]+/).map((item) => item.trim()).filter(Boolean)
    for (const key of ['notes', 'topNotes', 'middleNotes', 'baseNotes']) product[key] = String(product[key] ?? '').split(',').map((item) => item.trim()).filter(Boolean)
    for (const key of ['active', 'featured', 'bestSeller']) product[key] = form.get(key) === 'on'
    product.lowStockThreshold = Number(product.lowStockThreshold || 5)
    const saved = await perform(() => editingProduct
      ? storeApi.adminPatch(token, `products/${editingProduct.id}`, product)
      : storeApi.adminPost(token, 'products', product), editingProduct ? 'Product updated' : 'Product created')
    if (!saved) return
    setEditingProduct(null)
    setImageDraft('')
    formElement.reset()
  }

  function exportCsv(rows, filename) {
    const fields = Object.keys(rows[0] ?? {})
    if (!fields.length) { setError('There are no records to export'); return }
    const csv = [fields.join(','), ...rows.map((row) => fields.map((key) => `"${String(row[key] ?? '').replaceAll('"', '""')}"`).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const anchor = document.createElement('a')
    anchor.href = url; anchor.download = filename; anchor.click()
    URL.revokeObjectURL(url)
  }

  const tabs = ['Overview', 'Products', 'Categories', 'Orders', 'Customers', 'Inventory', 'Coupons', 'Reviews', 'Newsletter', 'Messages', 'Content', 'Reports']
  if (!token) return <main className="admin-login"><form onSubmit={login}><h1>ZEVORAH Admin</h1>{error && <p className="form-error">{error}</p>}<input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required /><button className="primary-button">Sign in</button></form></main>
  return <main className="admin-page"><aside className="admin-sidebar"><img src={logo} alt="" /><h2>ZEVORAH</h2><nav>{tabs.map((name) => <button className={tab === name ? 'active' : ''} key={name} onClick={() => { setLoading(true); setTab(name) }}>{name}</button>)}</nav><Link to="/">View storefront</Link><button onClick={async () => { try { await storeApi.adminLogout(token) } catch (logoutError) { setError(logoutError.response?.data?.message ?? 'Could not revoke admin session; local session cleared.') } finally { sessionStorage.removeItem('zevorah_admin_token'); setToken('') } }}>Sign out</button></aside><section className="admin-content"><div className="admin-heading"><p className="eyebrow">Zevorah administration</p><h1>{tab}</h1></div>{error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}{loading && <p role="status">Loading {tab.toLowerCase()}…</p>}
    {tab === 'Overview' && data.dashboard && <><div className="admin-stats"><article><span>Delivered revenue</span><strong>PKR {Number(data.dashboard.deliveredRevenue).toLocaleString()}</strong></article><article><span>Total orders</span><strong>{data.dashboard.orderCount}</strong></article><article><span>Pending orders</span><strong>{data.dashboard.pendingOrders}</strong></article><article><span>Active products</span><strong>{data.dashboard.productCount}</strong></article><article><span>Unique customers</span><strong>{data.analytics?.uniqueCustomers ?? 0}</strong></article><article><span>Low stock</span><strong>{data.analytics?.lowStock?.length ?? 0}</strong></article></div><AdminOrders orders={data.orders ?? []} token={token} perform={perform} /></>}
    {tab === 'Products' && <><form key={editingProduct?.id ?? 'new-product'} className="admin-form" onSubmit={saveProduct}><h2>{editingProduct ? 'Edit product' : 'Add product'}</h2>{['name','sku','brand','description','category','price','salePrice','stock','sizes','fragranceFamily','topNotes','middleNotes','baseNotes','classification','lowStockThreshold'].map((field) => <label key={field}>{field}<input name={field} defaultValue={editingProduct?.[field] instanceof Array ? editingProduct[field].join(', ') : editingProduct?.[field] ?? ''} required={['name','sku','price'].includes(field)} type={['price','salePrice','stock','lowStockThreshold'].includes(field) ? 'number' : 'text'} step={['price','salePrice'].includes(field) ? '0.01' : undefined} /></label>)}<label className="image-url-field">Product image URLs<textarea name="images" value={imageDraft} onChange={(event) => setImageDraft(event.target.value)} placeholder="One Cloudinary URL per line" rows="4" /></label><div className="admin-image-previews" aria-live="polite">{imageDraft.split(/[\n,]+/).map((url) => url.trim()).filter(Boolean).map((url, index) => <figure key={`${url}-${index}`}><img src={url} alt={`Product image preview ${index + 1}`} loading="lazy" /><button type="button" aria-label={`Remove image ${index + 1}`} onClick={() => setImageDraft((current) => current.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean).filter((item, itemIndex) => itemIndex !== index).join('\n'))}>×</button></figure>)}</div><label><input type="checkbox" name="active" defaultChecked={editingProduct?.active ?? true} /> Active</label><label><input type="checkbox" name="featured" defaultChecked={editingProduct?.featured ?? false} /> Featured</label><label><input type="checkbox" name="bestSeller" defaultChecked={editingProduct?.bestSeller ?? false} /> Best seller</label><label className="image-upload-field">Upload product images<input type="file" accept="image/*" multiple disabled={uploadingImages} onChange={async (event) => { const input = event.currentTarget; const files = Array.from(input.files ?? []); if (!files.length) return; setUploadingImages(true); setError(''); try { const urls = await Promise.all(files.map((file) => storeApi.uploadProductImage(token, file))); setImageDraft((current) => [...current.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean), ...urls].join('\n')) } catch (err) { setError(err.response?.data?.message ?? 'Image upload failed') } finally { setUploadingImages(false); input.value = '' } }} />{uploadingImages && <small role="status">Uploading images…</small>}</label><button className="primary-button" disabled={uploadingImages}>{editingProduct ? 'Save product' : 'Create product'}</button>{editingProduct && <button type="button" className="outline-button" onClick={() => { setEditingProduct(null); setImageDraft('') }}>Cancel edit</button>}</form><div className="admin-table"><table><thead><tr><th>Name / SKU</th><th>Stock</th><th>Price</th><th>Active</th><th>Actions</th></tr></thead><tbody>{(data.products ?? []).map((product) => <tr key={product.id}><td>{product.name}<small>{product.sku}</small></td><td>{product.stock}</td><td>PKR {Number(product.salePrice ?? product.price).toLocaleString()}</td><td>{product.active ? 'Yes' : 'No'}</td><td><button onClick={() => { setEditingProduct(product); setImageDraft((product.images ?? []).join('\n')); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Edit</button><button onClick={() => perform(() => storeApi.adminPost(token, `products/${product.id}/archive`, {}), 'Product archived')}>Archive</button></td></tr>)}</tbody></table></div></>}
    {tab === 'Categories' && <><form className="admin-form" onSubmit={async (event) => { event.preventDefault(); const form = event.currentTarget; const input = Object.fromEntries(new FormData(form)); if (await perform(() => storeApi.adminPost(token, 'categories', input), 'Category created')) form.reset() }}><h2>Create a category</h2><input name="name" required placeholder="Category name" /><input name="slug" placeholder="Slug (optional)" /><input name="description" placeholder="Description" /><input name="imageUrl" placeholder="Category image URL" /><button className="primary-button">Save category</button></form><AdminTable rows={data.categories ?? []} columns={['name','slug','description','active']} actions={(row) => <button onClick={() => perform(() => storeApi.adminDelete(token, `categories/${row.id}`), 'Category deactivated')}>Deactivate</button>} /></>}
    {tab === 'Orders' && <><section className="order-filter-panel" aria-label="Filter orders"><div className="order-filter-heading"><div><p className="eyebrow">Order management</p><h2>Find an order</h2><p>Search customers, narrow by status, or choose a date range.</p></div></div><div className="order-filters"><label className="order-search-filter"><span>Search orders</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Order number, phone, or customer" /></label><label><span>Order status</span><select value={orderStatus} onChange={(event) => setOrderStatus(event.target.value)}><option value="">All statuses</option>{['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED','RETURNED'].map((value) => <option key={value}>{value}</option>)}</select></label><label><span>Payment status</span><select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)}><option value="">All payments</option>{['PENDING','PAID','FAILED','REFUNDED'].map((value) => <option key={value}>{value}</option>)}</select></label><label><span>From date</span><input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label><label><span>To date</span><input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></label></div></section><AdminOrders orders={data.orders ?? []} token={token} perform={perform} /></>}
    {tab === 'Customers' && <><label className="admin-search">Search customer <input value={query} onChange={(event) => setQuery(event.target.value)} /></label><AdminTable rows={data.customers ?? []} columns={['name','phone','email','city','orderCount','purchaseValue','lastOrderAt']} actions={(row) => <button onClick={() => { setQuery(row.phone); setTab('Orders') }}>View order history</button>} /></>}
    {tab === 'Inventory' && <><form className="admin-form compact" onSubmit={async (event) => { event.preventDefault(); const form = event.currentTarget; const input = Object.fromEntries(new FormData(form)); input.quantityChange = Number(input.quantityChange); if (await perform(() => storeApi.adminPost(token, 'inventory/adjust', input), 'Stock adjustment recorded')) form.reset() }}><h2>Adjust stock</h2><select name="productId" required defaultValue=""><option value="" disabled>Select a product</option>{(data.inventory?.items ?? []).map((item) => <option key={item.id} value={item.id}>{item.name} · current {item.stock}</option>)}</select><input name="quantityChange" type="number" step="1" required placeholder="Change (+/-)" /><input name="reason" required placeholder="Adjustment reason" /><button className="primary-button">Adjust inventory</button></form><AdminTable rows={data.inventory?.items ?? []} columns={['name','sku','stock','lowStockThreshold','active']} /><h2>Recent inventory history</h2><AdminTable rows={data.inventoryHistory ?? []} columns={['productId','quantityChange','stockAfter','reason','createdAt']} /></>}
    {tab === 'Coupons' && <><form className="admin-form compact" onSubmit={async (event) => { event.preventDefault(); const form = event.currentTarget; const input = Object.fromEntries(new FormData(form)); input.discountValue = Number(input.discountValue); input.minimumOrder = Number(input.minimumOrder || 0); input.usageLimit = input.usageLimit ? Number(input.usageLimit) : null; if (await perform(() => storeApi.adminPost(token, 'coupons', input), 'Coupon created')) form.reset() }}><h2>Create coupon</h2><input name="code" required placeholder="Code" /><select name="discountType"><option value="PERCENT">Percent</option><option value="FIXED">Fixed amount</option></select><input name="discountValue" type="number" min="0.01" step="0.01" required placeholder="Discount value" /><input name="minimumOrder" type="number" min="0" step="0.01" placeholder="Minimum order" /><input name="usageLimit" type="number" min="1" placeholder="Usage limit" /><input name="expiresAt" type="datetime-local" /><button className="primary-button">Create coupon</button></form><AdminTable rows={data.coupons ?? []} columns={['code','discountType','discountValue','minimumOrder','usedCount','usageLimit','expiresAt','active']} actions={(row) => <><button onClick={() => { const value = window.prompt('New discount value', row.discountValue); if (value !== null) perform(() => storeApi.adminPatch(token, `coupons/${row.id}`, { discountValue: Number(value) }), 'Coupon updated') }}>Edit value</button><button onClick={() => perform(() => storeApi.adminDelete(token, `coupons/${row.id}`), 'Coupon deleted')}>Delete</button></>} /></>}
    {tab === 'Reviews' && <AdminTable rows={data.reviews ?? []} columns={['productId','customerName','rating','comment','status','createdAt']} actions={(row) => <><button onClick={() => perform(() => storeApi.adminPatch(token, `reviews/${row.id}`, { status: 'APPROVED' }), 'Review approved')}>Approve</button><button onClick={() => perform(() => storeApi.adminPatch(token, `reviews/${row.id}`, { status: 'REJECTED' }), 'Review rejected')}>Reject</button><button onClick={() => perform(() => storeApi.adminDelete(token, `reviews/${row.id}`), 'Review deleted')}>Delete</button></>} />}
    {tab === 'Newsletter' && <><button className="outline-button" onClick={() => exportCsv(data.subscribers ?? [], 'zevorah-subscribers.csv')}>Export CSV</button><AdminTable rows={data.subscribers ?? []} columns={['email','consent','createdAt']} actions={(row) => <button onClick={() => perform(() => storeApi.adminDelete(token, `newsletter/${row.id}`), 'Subscriber removed')}>Remove</button>} /></>}
    {tab === 'Messages' && <AdminTable rows={data.messages ?? []} columns={['customerName','email','subject','message','read','createdAt']} actions={(row) => <><button onClick={() => perform(() => storeApi.adminPatch(token, `contact/${row.id}`, { read: !row.read }), 'Message updated')}>{row.read ? 'Mark unread' : 'Mark read'}</button><button onClick={() => perform(() => storeApi.adminDelete(token, `contact/${row.id}`), 'Message deleted')}>Delete</button></>} />}
    {tab === 'Content' && <form className="admin-form content-form" onSubmit={(event) => { event.preventDefault(); try { const settings = JSON.parse(new FormData(event.currentTarget).get('settings')); perform(() => storeApi.adminPatch(token, 'website/settings', settings), 'Website content saved') } catch { setError('Settings must be valid JSON') } }}><h2>Homepage, shipping and contact settings</h2><p>Update storefront content and policies. Configure checkout with a shipping object such as {"{\"fee\": 300, \"freeShippingThreshold\": 5000}"}.</p><textarea name="settings" defaultValue={JSON.stringify(data.settings ?? {}, null, 2)} rows="22" spellCheck="false" /><button className="primary-button">Save website content</button></form>}
    {tab === 'Reports' && <><h2>Sales trends</h2><div className="report-bars">{(data.analytics?.sales ?? []).map((row) => <div key={row.date} title={`${row.date}: PKR ${row.sales}`}><i style={{ height: `${Math.min(100, Number(row.sales) / Math.max(1, ...data.analytics.sales.map((item) => Number(item.sales))) * 100)}%` }} /><span>{new Date(row.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div>)}</div><AdminTable rows={data.report ?? []} columns={['date','orders','subtotal','shipping','discount','total']} /><button className="outline-button" onClick={() => exportCsv(data.report ?? [], 'zevorah-sales-report.csv')}>Export sales CSV</button></>}
  </section></main>
}

function AdminTable({ rows, columns, actions }) {
  return <div className="admin-table"><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}{actions && <th>Actions</th>}</tr></thead><tbody>{rows.map((row, index) => <tr key={row.id ?? row.phone ?? row.email ?? index}>{columns.map((column) => <td key={column}>{typeof row[column] === 'object' && row[column] !== null ? JSON.stringify(row[column]) : String(row[column] ?? '—')}</td>)}{actions && <td>{actions(row)}</td>}</tr>)}</tbody></table>{rows.length === 0 && <p className="admin-empty">No records yet.</p>}</div>
}

function AdminOrders({ orders, token, perform }) {
  const [selected, setSelected] = useState(null)
  const orderStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED']
  const paymentStatuses = ['PENDING', 'PAID', 'FAILED', 'REFUNDED']
  const statusClass = (value) => String(value ?? 'pending').toLowerCase().replace(/[^a-z]+/g, '-')
  async function view(order) {
    try { setSelected(await storeApi.adminGet(token, `orders/${order.id}/invoice`)) }
    catch (error) { window.alert(error.response?.data?.message ?? 'Order details could not be loaded') }
  }
  return <div className="admin-table admin-orders-table"><h2>Orders</h2><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Update order</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong>{order.orderNumber}</strong><small>{new Date(order.createdAt).toLocaleDateString()}</small><button className="order-details-button" onClick={() => view(order)}>View details &amp; invoice</button></td><td><strong>{order.customerName}</strong><small>{order.phone} · {order.city}</small></td><td className="admin-order-total">PKR {Number(order.total).toLocaleString()}</td><td><span className={`order-status-badge payment-${statusClass(order.paymentStatus)}`}>{order.paymentStatus}</span><small className="payment-method-label">{order.paymentMethod ?? 'COD'}</small><select aria-label={`Update payment status for ${order.orderNumber}`} className={`admin-status-select payment-${statusClass(order.paymentStatus)}`} disabled={order.paymentMethod === 'SAFEPAY'} value={order.paymentStatus} onChange={(event) => perform(() => storeApi.adminPatch(token, `orders/${order.id}/payment`, { status: event.target.value }), 'Payment status updated')}>{paymentStatuses.map((value) => <option key={value}>{value}</option>)}</select></td><td><span className={`order-status-badge order-${statusClass(order.status)}`}>{order.status}</span></td><td><label className="admin-status-control"><span>Change status</span><select aria-label={`Change order status for ${order.orderNumber}`} className={`admin-status-select order-${statusClass(order.status)}`} value={order.status} onChange={(event) => perform(() => storeApi.updateOrderStatus(token, order.id, event.target.value), 'Order status updated')}>{orderStatuses.map((value) => <option key={value}>{value}</option>)}</select></label><button className="admin-row-action" onClick={() => { const notes = window.prompt('Add or update internal notes', order.internalNotes ?? ''); if (notes !== null) perform(() => storeApi.adminPost(token, `orders/${order.id}/notes`, { notes }), 'Order notes saved') }}>Add note</button></td></tr>)}</tbody></table>{orders.length === 0 && <p className="admin-empty">No orders yet.</p>}{selected && <div className="modal-backdrop invoice-backdrop" onClick={() => setSelected(null)}><section className="order-detail-modal invoice-sheet" role="dialog" aria-modal="true" aria-label={`Invoice ${selected.orderNumber}`} onClick={(event) => event.stopPropagation()}><div className="invoice-actions"><button className="outline-button" onClick={() => setSelected(null)}>Close</button><button className="primary-button" onClick={() => window.print()}>Print invoice</button></div><header className="invoice-header"><div className="invoice-brand"><img src={logo} alt="Zevorah" /><div><strong>ZEVORAH</strong><span>A scent that speaks you</span></div></div><div className="invoice-heading"><p>Order invoice</p><h2>{selected.orderNumber}</h2><time>{new Date(selected.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</time></div></header><div className="invoice-status-row"><span className={`order-status-badge order-${statusClass(selected.status)}`}>Order · {selected.status}</span><span className={`order-status-badge payment-${statusClass(selected.paymentStatus)}`}>Payment · {selected.paymentStatus}</span><span className="invoice-method">Method · {selected.paymentMethod ?? 'COD'}</span></div><div className="invoice-address-grid"><section><h3>Customer</h3><strong>{selected.customerName}</strong><p>{selected.phone}</p><p>{selected.email ?? 'Email not provided'}</p></section><section><h3>Delivery address</h3><p>{selected.address}</p><p>{[selected.city, selected.postalCode].filter(Boolean).join(', ')}</p></section></div><section className="invoice-items-section"><h3>Order items</h3><table className="invoice-items"><thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>{(selected.items ?? []).map((item, index) => <tr key={`${item.productId}-${item.size}-${index}`}><td><strong>{item.name}</strong></td><td>{item.size || '—'}</td><td>{item.quantity}</td><td>PKR {Number(item.quantity ? item.lineTotal / item.quantity : item.lineTotal).toLocaleString()}</td><td>PKR {Number(item.lineTotal).toLocaleString()}</td></tr>)}</tbody></table></section><div className="invoice-bottom-grid"><section className="invoice-timeline"><h3>Order timeline</h3>{selected.history?.length ? <ol>{selected.history.map((entry) => <li key={entry.id}><span className={`order-status-dot order-${statusClass(entry.toStatus)}`} /><div><strong>{entry.toStatus}</strong><time>{new Date(entry.createdAt).toLocaleString()}</time></div></li>)}</ol> : <p>No status updates yet.</p>}</section><section className="invoice-totals"><p><span>Subtotal</span><strong>PKR {Number(selected.subtotal).toLocaleString()}</strong></p><p><span>Delivery</span><strong>PKR {Number(selected.shippingFee).toLocaleString()}</strong></p><p><span>Discount</span><strong>− PKR {Number(selected.discount).toLocaleString()}</strong></p><p className="invoice-grand-total"><span>Total</span><strong>PKR {Number(selected.total).toLocaleString()}</strong></p></section></div>{selected.internalNotes && <section className="invoice-notes"><h3>Order notes</h3><p>{selected.internalNotes}</p></section>}<footer className="invoice-footer">Thank you for choosing Zevorah. Keep this invoice for your records.</footer></section></div>}</div>
}

function App() {
  const [cart, setCart] = useState(() => readStorage('zevorah_cart', []))
  const [wishlist, setWishlist] = useState(() => readStorage('zevorah_wishlist', []))
  useEffect(() => localStorage.setItem('zevorah_cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('zevorah_wishlist', JSON.stringify(wishlist)), [wishlist])
  const productProps = useMemo(() => ({ cart, setCart, wishlist, setWishlist }), [cart, wishlist])
  return (
    <>
      <Routes>
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<><Header cart={cart} wishlist={wishlist} /><Routes><Route path="/" element={<Home {...productProps} />} /><Route path="/shop" element={<Shop {...productProps} />} /><Route path="/collections" element={<CollectionsPage />} /><Route path="/product/:slug" element={<ProductPage {...productProps} />} /><Route path="/cart" element={<Cart cart={cart} setCart={setCart} />} /><Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} />} /><Route path="/payment/result" element={<PaymentResult setCart={setCart} />} /><Route path="/wishlist" element={<Wishlist {...productProps} />} /><Route path="/track" element={<Track />} /><Route path="/about" element={<AboutPage />} /><Route path="/contact" element={<ContactPage />} /><Route path="/unsubscribe" element={<UnsubscribePage />} /><Route path="/policies/:policy" element={<PolicyPage />} /><Route path="*" element={<NotFoundPage />} /></Routes><Footer /></>} />
      </Routes>
    </>
  )
}

export default App
