import React from 'react';
import { products, catalogueCategories, collections, contact, media, factoryPhoto, type Product } from './data';
const Arrow=({diagonal=false}:{diagonal?:boolean})=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{diagonal?<path d="M6 18 18 6M6 6h12v12"/>:<path d="M3 12h17m-7-7 7 7-7 7"/>}</svg>;
const SearchIcon=()=> <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>;
const Brand=()=> <a href="#/" className="brand" aria-label="Y-MAC home"><img className="brand-logo" src="/media/ymac-logo-footer.png" alt="Y-MAC" width="112" height="38"/></a>;
const Eyebrow=({children}:{children:React.ReactNode})=><span className="eyebrow"><i/>{children}</span>;
const LinkButton=({href,children,light=false}:{href:string;children:React.ReactNode;light?:boolean})=><a className={`btn ${light?'btn-light':'btn-dark'}`} href={href}>{children}<Arrow/></a>;
function Photo({src,alt,className='',srcSet,sizes}:{src:string;alt:string;className?:string;srcSet?:string;sizes?:string}){const [failed,setFailed]=React.useState(false);React.useEffect(()=>setFailed(false),[src]);return failed||!src?<div className={`image-unavailable ${className}`} role="img" aria-label={alt+' — photo unavailable'}><span>Photo unavailable</span></div>:<img className={className} src={src} srcSet={srcSet} sizes={sizes} alt={alt} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>;}
const productPhoto = (id: string, small = false) => {
  const product = products.find(item => item.id === id);
  if (product?.useCustomImage) return small ? product.imageSmall || product.image : product.image;
  return media(`products/${id}${small ? '-small' : ''}.webp`);
};
const productPhotoSources = (id: string) => {
  const product = products.find(item => item.id === id);
  if (product?.useCustomImage && !product.imageSmall) return undefined;
  return `${productPhoto(id, true)} 480w, ${productPhoto(id)} 960w`;
};
const wishlistKey='ymac-wishlist';
const readWishlist=()=>{if(typeof window==='undefined')return [] as string[];try{const stored=JSON.parse(window.localStorage.getItem(wishlistKey)||'[]');return Array.isArray(stored)?stored.filter((id):id is string=>typeof id==='string'):[]}catch{return [] as string[]}};
const WishlistButton=({productId,productName,detail=false}:{productId:string;productName:string;detail?:boolean})=>{const [saved,setSaved]=React.useState(()=>readWishlist().includes(productId));React.useEffect(()=>{const sync=()=>setSaved(readWishlist().includes(productId));window.addEventListener('storage',sync);window.addEventListener('ymac-wishlist',sync);return()=>{window.removeEventListener('storage',sync);window.removeEventListener('ymac-wishlist',sync)}},[productId]);const toggle=()=>{const current=readWishlist();const next=current.includes(productId)?current.filter(id=>id!==productId):[...current,productId];window.localStorage.setItem(wishlistKey,JSON.stringify(next));setSaved(next.includes(productId));window.dispatchEvent(new Event('ymac-wishlist'))};return <button className={`wishlist-button${saved?' saved':''}${detail?' wishlist-button-detail':''}`} type="button" aria-pressed={saved} aria-label={`${saved?'Remove':'Add'} ${productName} ${saved?'from':'to'} wishlist`} title={saved?'Remove from wishlist':'Add to wishlist'} onClick={toggle}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg><span>{detail?(saved?'Saved to wishlist':'Add to wishlist'):''}</span></button>};
const ProductCard=({p,catalogue=false}:{p:Product;catalogue?:boolean})=><article className={catalogue ? "product-card" : "product-card reveal"}><a href={`#/product/${p.id}`} className="product-card-link"><div className="product-visual"><Photo src={productPhoto(p.id, true)} srcSet={productPhotoSources(p.id)} sizes="(max-width: 620px) 50vw, (max-width: 980px) 33vw, 25vw" alt={`${p.name}, style ${p.code}`}/><span className="product-code">{p.code}</span><span className="product-arrow">{catalogue&&<span>View Details</span>}<Arrow diagonal/></span></div><div className="product-info"><div><span className="micro">{p.category} / {p.kind}</span><h3>{p.name}</h3><span className="product-sub">{p.color || `Style ${p.code}`}</span></div></div></a><WishlistButton productId={p.id} productName={p.name}/></article>;
const PageHeading=({label,title,description}:{label:string;title:string;description:string})=><section className="page-heading wrap"><Eyebrow>{label}</Eyebrow><h1>{title}<span>.</span></h1><p>{description}</p></section>;
const ScrollToTop=()=>{const [visible,setVisible]=React.useState(false);React.useEffect(()=>{const onScroll=()=>setVisible(window.scrollY>420);onScroll();window.addEventListener('scroll',onScroll,{passive:true});return()=>window.removeEventListener('scroll',onScroll)},[]);return <button className={`scroll-top${visible?' visible':''}`} type="button" aria-label="Scroll to top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg></button>};
const christmasSnow=Array.from({length:28},(_,index)=>({id:index,left:index%2===0,offset:(index*37)%100,delay:-((index*1.37)%9),duration:7+(index%6)}));
const sriLankaDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Colombo',
  month: 'numeric',
  day: 'numeric',
});

const seasonalOccasions = [
  { dates: ['12/24', '12/25'], symbols: ['❄'], christmas: true },
  { dates: ['12/31', '1/1'], symbols: ['🎆', '✨'], christmas: false },
  { dates: ['2/4'], symbols: ['🇱🇰', '✨'], christmas: false },
  { dates: ['4/13', '4/14'], symbols: ['🌸', '☀️'], christmas: false },
];

const getSeasonalOccasion = (date = new Date()) => {
  const localDate = sriLankaDate.format(date);
  return seasonalOccasions.find(({ dates }) => dates.includes(localDate));
};

const SeasonalDecor=()=>{
  const [occasion, setOccasion] = React.useState(getSeasonalOccasion);
  React.useEffect(() => {
    const refresh = () => setOccasion(getSeasonalOccasion());
    const timer = window.setInterval(refresh, 1000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  if (!occasion) return null;
  return <div className="christmas-decor" aria-hidden="true"><div className="christmas-snow">{christmasSnow.map(flake=><i className={flake.left?'snow-left':'snow-right'} style={{'--snow-delay':`${flake.delay}s`,'--snow-duration':`${flake.duration}s`} as React.CSSProperties} key={flake.id}>{occasion.symbols[flake.id % occasion.symbols.length]}</i>)}</div>{occasion.christmas && <div className="santa-flight"><svg viewBox="0 0 430 118" role="presentation"><path className="flight-reins" d="M132 62C205 50 260 35 405 25M132 65c85 5 172-2 273-36"/><g className="flight-sleigh"><path d="M20 66c7-18 31-25 55-14l52 8 8 34H45C28 91 20 82 20 66Z" fill="#ed2939"/><path d="M31 92h111c-8 14-22 18-39 18H51" fill="none" stroke="#f5c342" strokeWidth="5" strokeLinecap="round"/><path d="M49 45c2-24 24-35 43-18l-10 10c-9-7-19-5-33 8Z" fill="#ed2939"/><circle cx="91" cy="26" r="5" fill="#fff"/><circle cx="64" cy="48" r="14" fill="#f4c7a7"/><path d="M50 54c9 13 24 14 31-1-2 18-27 22-31 1Z" fill="#fff"/><path d="M73 61 98 43" stroke="#f4c7a7" strokeWidth="7" strokeLinecap="round"/><path d="M25 62c-4-22 12-36 31-31 4 10 1 23-8 32Z" fill="#c79a56"/></g>{[190,265,340].map((x,index)=><g className="flight-reindeer" style={{animationDelay:`-${index*.18}s`}} transform={`translate(${x} 23)`} key={x}><path d="M6 15c-7-9-4-16 4-12m0 10C9 2 16 0 18 8" fill="none" stroke="#c88b52" strokeWidth="3" strokeLinecap="round"/><path d="M11 18c9-12 29-7 34 6l-7 21H17C3 40 1 28 11 18Z" fill="#c88b52"/><path d="m21 44-7 24m22-24 8 21m-3-37 18-5" stroke="#c88b52" strokeWidth="6" strokeLinecap="round"/><circle cx="61" cy="22" r="8" fill="#c88b52"/><circle cx="66" cy="20" r="1.7" fill="#102b4b"/><circle cx="70" cy="25" r="2.5" fill={index===2?'#ed2939':'#8e552f'}/><circle className="flight-bell" cx="42" cy="47" r="4" fill="#f5c342"/></g>)}</svg></div>}</div>;
};
const HeaderSearch=()=>{const [open,setOpen]=React.useState(false);const [q,setQ]=React.useState('');const input=React.useRef<HTMLInputElement>(null);React.useLayoutEffect(()=>{if(open)input.current?.focus({preventScroll:true})},[open]);const submit=(e:React.FormEvent)=>{e.preventDefault();if(!open){setOpen(true);return}const query=q.trim();if(!query)return;if(!location.hash.startsWith('#/catalogue'))location.hash='/catalogue';let attempts=0;const apply=()=>{const target=document.querySelector<HTMLInputElement>('.catalogue-page .search input');if(!target&&attempts++<12){window.setTimeout(apply,40);return}if(target){const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;setter?.call(target,query);target.dispatchEvent(new Event('input',{bubbles:true}));if(matchMedia('(max-width: 620px)').matches){input.current?.blur();target.closest('.search')?.scrollIntoView({block:'center'})}else target.focus()}};apply();setOpen(false);setQ('')};return <form className={`header-search${open?' open':''}`} role="search" onSubmit={submit} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);setQ('')}}}><input ref={input} type="search" enterKeyHint="search" disabled={!open} aria-label="Search products" placeholder="Search products..." value={q} onChange={e=>setQ(e.target.value)}/><button className="search-link" type="submit" aria-label={open?'Search catalogue':'Open search'}><SearchIcon/><span>{open?'Go':'Search'}</span></button>{open&&<button className="search-dismiss" type="button" aria-label="Close search" onClick={()=>{setOpen(false);setQ('')}}>&times;</button>}</form>};
const HeaderWishlist=()=>{const [open,setOpen]=React.useState(false);const [ids,setIds]=React.useState<string[]>(readWishlist);const root=React.useRef<HTMLDivElement>(null);React.useEffect(()=>{const sync=()=>setIds(readWishlist());const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('storage',sync);window.addEventListener('ymac-wishlist',sync);document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);return()=>{window.removeEventListener('storage',sync);window.removeEventListener('ymac-wishlist',sync);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}},[]);const saved=products.filter(product=>ids.includes(product.id));const remove=(id:string)=>{const next=readWishlist().filter(savedId=>savedId!==id);window.localStorage.setItem(wishlistKey,JSON.stringify(next));setIds(next);window.dispatchEvent(new Event('ymac-wishlist'))};return <div className={`header-wishlist${open?' open':''}`} ref={root}><button className="header-wishlist-toggle" aria-label={`Wishlist, ${saved.length} saved items`} type="button" aria-expanded={open} aria-controls="header-wishlist-panel" onClick={()=>setOpen(value=>!value)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg><span>Wish Items</span><b aria-label={`${saved.length} saved items`}>{saved.length}</b></button><div id="header-wishlist-panel" className="header-wishlist-panel" aria-hidden={!open}><div className="wishlist-panel-head"><div><span>YOUR SAVED STYLES</span><strong>Wishlist</strong></div><b aria-live="polite">{saved.length}</b><button className="wishlist-close" type="button" aria-label="Close wishlist" onClick={()=>{setOpen(false);root.current?.querySelector("button")?.focus({preventScroll:true})}}>&times;</button></div>{saved.length?<div className="wishlist-panel-list">{saved.map(product=><div className="wishlist-panel-item" key={product.id}><a href={`#/product/${product.id}`} onClick={()=>setOpen(false)}><img src={productPhoto(product.id)} alt=""/><span><small>{product.category} / {product.kind}</small><strong>{product.name}</strong>{product.color ? <em>{product.color}</em> : String(product.name)!==String(product.code) && <em>Style {product.code}</em>}</span></a><button type="button" title="Remove item" aria-label={`Remove ${product.name} from wishlist`} onClick={()=>remove(product.id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg></button></div>)}</div>:<div className="wishlist-panel-empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg><strong>No saved items yet</strong><span>Tap the heart on a product to keep it here.</span><a href="#/catalogue" onClick={()=>setOpen(false)}>Explore catalogue <Arrow/></a></div>}</div></div>};
type FooterIconName='mail'|'phone'|'pin'|'shoe'|'factory'|'calendar'|'layers'|'locations';
const FooterIcon=({name}:{name:FooterIconName})=>{const paths:Record<FooterIconName,React.ReactNode>={
  mail:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
  phone:<path d="M7.2 3.5 10 7.8 7.9 10c1.1 2.4 2.8 4.1 5.2 5.2l2.2-2.1 4.2 2.8c.5.3.7.9.5 1.4-.7 2.1-2.3 3.2-4.6 3.2C9 20.5 3.5 15 3.5 8.1c0-2.2 1.1-3.8 3.2-4.6.2-.1.4-.1.5 0Z"/>,
  pin:<><path d="M20 10c0 5.5-8 11-8 11S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  shoe:<path d="M3 15.5c3.8-.1 6.7-1.7 8.7-4.7l1.7-2.6 2.1 5.1 4.8 1.5c.6.2 1 .7 1 1.3v1.4c0 .8-.7 1.5-1.5 1.5H5c-1.1 0-2-.9-2-2v-1.5Z"/>,
  factory:<><path d="M3 21V9l6 3V8l6 4V4h4v17"/><path d="M1 21h22M7 17h2m3 0h2m3 0h2"/></>,
  calendar:<><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2M7 2v3m10-3v3"/></>,
  layers:<><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
  locations:<><path d="M9.5 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Zm12 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z"/><path d="M1 21c.4-4.1 2-6 5-6s4.6 1.9 5 6m2 0c.4-4.1 2-6 5-6s4.6 1.9 5 6"/></>
};return <svg className="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>};
const SocialIcon=({name}:{name:'facebook'|'instagram'|'tiktok'|'whatsapp'})=>{const paths={facebook:<path d="M14 8h3V4h-3c-3 0-5 2-5 5v2H6v4h3v6h4v-6h3l1-4h-4V9c0-.7.3-1 1-1Z"/>,instagram:<><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></>,tiktok:<><path d="M14 4v10.5a4.5 4.5 0 1 1-4-4.47"/><path d="M14 4c.7 2.2 2.2 3.7 4.5 4"/></>,whatsapp:<><path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.2Z"/><path d="M8.2 7.5c.3-.3.8-.2 1 .2l1 2-1 1c.7 1.6 1.8 2.7 3.4 3.4l1-1 2 1c.4.2.5.7.2 1-1 1.2-2.3 1.5-3.9.8a9 9 0 0 1-4.7-4.7c-.6-1.5-.3-2.8 1-3.7Z"/></>};return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>};
const cookiePreferenceKey = 'ymac_cookie_preference';

function CookiePreferences() {
  const [open, setOpen] = React.useState(() =>
    !document.cookie.split(';').some(cookie => cookie.trim().startsWith(`${cookiePreferenceKey}=`))
  );
  const reopenButton = React.useRef<HTMLButtonElement>(null);

  function savePreference(preference: 'all' | 'essential') {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${cookiePreferenceKey}=${preference}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
    const focusWasInside = document.activeElement?.closest('.cookie-banner');
    setOpen(false);
    if (focusWasInside) reopenButton.current?.focus({ preventScroll: true });
  }

  return <>
    <div className="wrap cookie-footer">
      <button ref={reopenButton} type="button" aria-expanded={open} onClick={() => setOpen(value => !value)}>
        Cookie preferences
      </button>
    </div>
    {open && <section className="cookie-banner" aria-labelledby="cookie-banner-title">
      <div>
        <h2 id="cookie-banner-title">Cookie preferences</h2>
        <p>We use a cookie to remember your choice. You can update your preferences anytime from the footer.</p>
      </div>
      <div className="cookie-banner-actions">
        <button type="button" onClick={() => savePreference('essential')}>Essential only</button>
        <button type="button" onClick={() => savePreference('all')}>Accept all</button>
      </div>
    </section>}
  </>;
}

const FooterContact = () => <><a className="footer-contact-line" href={`mailto:${contact.email}`}><span><FooterIcon name="mail"/></span><em>{contact.email}</em></a><div className="footer-contact-line footer-phone-line"><span><FooterIcon name="phone"/></span><p><a href={`tel:${contact.mobile}`}>+94 77 003 8414</a><i>/</i><a href={`tel:${contact.phone}`}>+94 11 243 6372</a></p></div><a className="footer-contact-line footer-address-line" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`} target="_blank" rel="noreferrer"><span><FooterIcon name="pin"/></span><em>{contact.address}</em></a></>;

const MobileFooter = () => (
  <div className="mobile-footer wrap">
    <div className="mobile-footer-top">
      <Brand/>
      <a href="https://wa.me/94770038414" target="_blank" rel="noreferrer"><SocialIcon name="whatsapp"/>WhatsApp</a>
    </div>
    <nav aria-label="Footer navigation">
      <a href="#/catalogue">Catalogue</a>
      <a href="#/about">About us</a>
      <a href="#/contact">Contact</a>
    </nav>
    <details>
      <summary>Call, email or visit us</summary>
      <div className="footer-contact-simple"><FooterContact/></div>
    </details>
  </div>
);

const Footer=()=> <footer className="footer">
  <MobileFooter/>
  <div className="wrap footer-grid footer-grid-simple">
    <div className="footer-brand-simple"><a href="#/" aria-label="Y-MAC home"><img src="/media/ymac-logo-footer.png" alt="Y-MAC" width="224" height="76"/></a></div>
    <div className="footer-simple-column"><h4>Navigation</h4><a href="#/about">About Us</a><a href="#/catalogue">Catalog</a></div>
    <div className="footer-simple-column footer-socials"><h4>Social</h4><span><SocialIcon name="facebook"/>Facebook</span><span><SocialIcon name="instagram"/>Instagram</span><span><SocialIcon name="tiktok"/>TikTok</span><a href="https://wa.me/94770038414" target="_blank" rel="noreferrer"><SocialIcon name="whatsapp"/>WhatsApp</a></div>
    <div className="footer-simple-column footer-contact-simple"><h4>Contact</h4><FooterContact/></div>
  </div>
  <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Y-MAC Footwear · Supun Group of Companies. All rights reserved.</span><a href="https://it.supuncompanies.com/" target="_blank" rel="noreferrer">Developed by <strong>IT Solutions at Supun</strong> <Arrow diagonal/></a></div>
  <SeasonalDecor/>
  <CookiePreferences/>
</footer>;
function HeroVideo() {
  const video = React.useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: number | undefined;
    const scheduleVideo = () => {
      timer = window.setTimeout(() => setEnabled(true), 300);
    };
    if (document.readyState === 'complete') scheduleVideo();
    else window.addEventListener('load', scheduleVideo, { once: true });
    return () => {
      window.removeEventListener('load', scheduleVideo);
      window.clearTimeout(timer);
    };
  }, []);

  function toggleVideo() {
    if (!enabled) setEnabled(true);
    else if (video.current?.paused) void video.current.play().catch(() => {});
    else video.current?.pause();
  }

  return <>
    <video
      ref={video}
      className={`hero-video${loaded ? ' loaded' : ''}`}
      src={enabled ? media('hero.mp4') : undefined}
      autoPlay={enabled}
      muted
      loop
      playsInline
      preload="none"
      poster={media('hero-poster.jpg')}
      aria-hidden="true"
      onLoadedData={() => setLoaded(true)}
      onPlaying={() => { setPlaying(true); setLoaded(true); }}
      onPause={() => setPlaying(false)}
    />
    <button className="video-control" type="button" aria-label={playing ? 'Pause background video' : 'Play background video'} onClick={toggleVideo}>
      {playing ? 'Ⅱ' : '▶'}
    </button>
  </>;
}
const showcaseCategories=['All','Men','Women','Kids'] as const;
const FeaturedShowcase=()=>{
  const [category,setCategory]=React.useState<(typeof showcaseCategories)[number]>('All');
  const [active,setActive]=React.useState(0);
  const [paused,setPaused]=React.useState(false);
  const gestureStart=React.useRef<{x:number;y:number}|null>(null);
  const wheelLocked=React.useRef(false);
  const suppressClick=React.useRef(false);
  const items=products.filter(product=>category==='All'||product.category===category).slice(0,8);
  React.useEffect(()=>{if(paused||items.length<2)return;const timer=window.setInterval(()=>setActive(current=>(current+1)%items.length),4200);return()=>window.clearInterval(timer)},[paused,items.length]);
  const selectCategory=(next:(typeof showcaseCategories)[number])=>{setActive(0);setCategory(next)};
  const move=(direction:number)=>setActive(current=>(current+direction+items.length)%items.length);
  const onWheel=(event:React.WheelEvent)=>{if(Math.abs(event.deltaX)<18&&Math.abs(event.deltaY)<18)return;if(wheelLocked.current)return;event.preventDefault();wheelLocked.current=true;move((Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY)>0?1:-1);window.setTimeout(()=>{wheelLocked.current=false},450)};
  const startGesture=(x:number,y:number)=>{gestureStart.current={x,y};setPaused(true)};
  const endGesture=(x:number,y:number)=>{const start=gestureStart.current;gestureStart.current=null;setPaused(false);if(!start)return;const dx=x-start.x;const dy=y-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2){suppressClick.current=true;move(dx<0?1:-1)}};
  return <section className="featured-showcase"><div className="wrap"><div className="featured-showcase-head reveal"><div><Eyebrow>02 / THE COLLECTION</Eyebrow><h2>Discover our footwear<span>.</span></h2></div><LinkButton href="#/catalogue">View all products</LinkButton></div><div className="showcase-filters" role="group" aria-label="Filter featured footwear">{showcaseCategories.map(item=><button type="button" className={category===item?'active':''} aria-pressed={category===item} onClick={()=>selectCategory(item)} key={item}>{item==='All'?'All footwear':item}</button>)}</div><div className="showcase-carousel" onClickCapture={e=>{if(suppressClick.current){e.preventDefault();e.stopPropagation();suppressClick.current=false}}} onWheel={onWheel} onPointerDown={e=>startGesture(e.clientX,e.clientY)} onPointerUp={e=>endGesture(e.clientX,e.clientY)} onPointerCancel={()=>{gestureStart.current=null;setPaused(false)}} onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>{setPaused(false);gestureStart.current=null}} onFocusCapture={()=>setPaused(true)} onBlurCapture={()=>setPaused(false)}><button className="showcase-control showcase-previous" type="button" aria-label="Previous product" onClick={()=>move(-1)}><Arrow/></button><div className="showcase-stage" aria-live="polite" key={category}>{items.map((product,index)=>{let offset=(index-active+items.length)%items.length;if(offset>items.length/2)offset-=items.length;const position=offset===0?'is-active':offset===-1?'is-previous':offset===1?'is-next':'is-hidden';return <a href={`#/product/${product.id}`} className={`showcase-card ${position} showcase-theme-${products.indexOf(product)%6}`} key={product.id} aria-hidden={offset!==0} tabIndex={offset===0?0:-1}><div className="showcase-card-visual">{position !== 'is-hidden' && <Photo src={productPhoto(product.id, true)} srcSet={productPhotoSources(product.id)} sizes="(max-width: 760px) 80vw, 50vw" alt={`${product.name}, style ${product.code}`}/>}<span className="showcase-code">{product.code}</span></div><div className="showcase-card-copy"><span>{product.category} / {product.kind}</span><h3>{product.name}</h3><p>{product.color||`Style ${product.code}`}</p><i><Arrow diagonal/></i></div></a>})}</div><button className="showcase-control showcase-next" type="button" aria-label="Next product" onClick={()=>move(1)}><Arrow/></button></div><div className="showcase-gesture-hint" aria-hidden="true"><span>Swipe or scroll</span><i>↔</i></div><div className="showcase-dots" aria-label="Choose featured product">{items.map((product,index)=><button type="button" className={index===active?'active':''} aria-label={`Show ${product.name}`} aria-current={index===active?'true':undefined} onClick={()=>setActive(index)} key={product.id}/>)}</div></div></section>;
};
const partnerCompanies=[{name:'Richmass',slug:'richmass',logo:'/media/partners/richmass.svg'},{name:'Al Gamil',slug:'al-gamil',logo:'/media/partners/al-gamil.svg'},{name:'Bata Sri Lanka',slug:'bata',logo:'/media/partners/bata.svg'},{name:'Thilakawardhana Textiles',slug:'thilakawardhana',logo:'/media/partners/thilakawardhana.svg'},{name:'ZUZI The Clothing Store',slug:'zuzi',logo:'/media/partners/zuzi.svg'},{name:'KANDY',slug:'kandy',logo:'/media/partners/kandy.svg'},{name:'Thilakma',slug:'thilakma',logo:'/media/partners/thilakma.svg'},{name:'Inter Fashion',slug:'inter-fashion',logo:'/media/partners/inter-fashion.svg'}] as const;
const Partners = () => (
  <section className="partners-section partners-marquee-section">
    <div className="wrap">
      <div className="partners-heading">
        <h2>Trusted by leading businesses<span>.</span></h2>
      </div>
      <div className="partners-marquee" tabIndex={0} role="region" aria-label="Partner logos">
        <div className="partners-marquee-track">
          {[false, true].map(duplicate => (
            <ul className="partners-marquee-row" key={String(duplicate)} aria-hidden={duplicate || undefined}>
              {partnerCompanies.map(company => (
                <li key={company.slug}>
                  <img src={company.logo} alt={company.name} decoding="async" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  </section>
);
const AnimatedNumber=({end,suffix='',delay=0}:{end:number;suffix?:string;delay?:number})=>{const ref=React.useRef<HTMLElement>(null);const [value,setValue]=React.useState(0);const [active,setActive]=React.useState(false);React.useEffect(()=>{const node=ref.current;if(!node)return;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setValue(end);setActive(true);return}let frame=0;const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;observer.disconnect();setActive(true);const started=performance.now()+delay;const tick=(now:number)=>{const progress=Math.min(1,Math.max(0,(now-started)/1500));const eased=1-Math.pow(1-progress,3);setValue(Math.round(end*eased));if(progress<1)frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick)},{threshold:.45});observer.observe(node);return()=>{observer.disconnect();cancelAnimationFrame(frame)}},[end,delay]);return <strong ref={ref} className={active?'counting':''}>{value}{suffix}</strong>};
const AnimatedStats=()=> <section className="section wrap stats"><div><AnimatedNumber end={2004}/><p>Our journey began</p></div><div><AnimatedNumber end={300} suffix="+" delay={120}/><p>Skilled professionals</p></div><div><AnimatedNumber end={6} delay={240}/><p>Manufacturing facilities</p></div></section>;
function Home(){return <><section className="hero"><HeroVideo/><div className="hero-shade"/><div className="hero-content wrap"><Eyebrow>EST. 2004 · SRI LANKA</Eyebrow><h1>Comfort in<br/>every <em>step.</em></h1><p>Explore footwear for men, women and kids, crafted with care in Sri Lanka.</p><div className="hero-actions"><a className="hero-primary" href="#/catalogue">Explore Collections <Arrow/></a><a className="hero-secondary" href="#/about">Discover Our Story <span aria-hidden="true">▶</span></a></div></div><div className="hero-curve" aria-hidden="true"/><div className="hero-highlights wrap"><div><FooterIcon name="factory"/><strong>Crafted in Sri Lanka</strong></div><div><FooterIcon name="calendar"/><strong>20+ Years of Experience</strong></div><div><FooterIcon name="layers"/><strong>OEM &amp; ODM Capabilities</strong></div></div></section><section className="section wrap"><div className="section-head reveal"><div><Eyebrow>01 / EXPLORE</Eyebrow><h2>The collections<span>.</span></h2></div></div><div className="collection-grid">{collections.map(c=><a key={c.name} className={`collection-card ${c.name.toLowerCase()} reveal`} href={`#/catalogue/${c.name}`}><span className="collection-no">/ {c.number}</span><Photo src={c.image} alt={`${c.name} footwear collection`}/><div className="collection-text"><span>{c.tag}</span><h3>{c.name}’s collection</h3></div><span className="collection-arrow"><Arrow diagonal/></span></a>)}</div></section><FeaturedShowcase/><section className="story"><div className="story-visual"><img src={factoryPhoto} loading="lazy" alt="Footwear production at Y-MAC"/><span>THE ART OF MAKING / 01</span></div><div className="story-content"><Eyebrow>03 / OUR HERITAGE</Eyebrow><h2>Built with<br/>purpose<span>.</span></h2><p>From Sri Lanka's first PU sole manufacturing company to a footwear production partner, Y-MAC brings together experience, design and manufacturing under one roof.</p><LinkButton href="#/manufacturing" light>Explore manufacturing</LinkButton></div></section><AnimatedStats/><Partners/><section className="contact-strip"><div className="wrap"><div><Eyebrow>LET'S CONNECT</Eyebrow><h2>Great things start<br/>with a conversation.</h2></div><LinkButton href="#/contact" light>Get in touch</LinkButton></div></section></>}
interface CatalogueState{q:string;kind:string;sort:string;page:number}
class Catalogue extends React.Component<{category:string},CatalogueState>{state:CatalogueState={q:'',kind:'All',sort:'featured',page:1};private goToPage=(page:number)=>this.setState({page},()=>document.querySelector('.result-count')?.scrollIntoView({behavior:'smooth',block:'start'}));render(){const {category}=this.props;const {q,kind,sort,page}=this.state;const found=products.filter(p=>(category==='All'||p.category===category)&&(kind==='All'||p.kind===kind)&&`${p.code} ${p.category} ${p.kind} ${p.name} ${p.color||''}`.toLowerCase().includes(q.trim().toLowerCase()));if(sort==='code')found.sort((a,b)=>a.code.localeCompare(b.code));if(sort==='name')found.sort((a,b)=>a.name.localeCompare(b.name));const pageCount=Math.ceil(found.length/12);const safePage=Math.min(page,pageCount||1);const visible=found.slice((safePage-1)*12,safePage*12);return <div className="catalogue-page"><section className="catalogue-hero"><div className="wrap catalogue-hero-inner"><div className="catalogue-hero-copy"><Eyebrow>THE Y-MAC COLLECTION</Eyebrow><h1>{category==='All'?<>Every step starts <em>here</em><span>.</span></>:<>{category}’s collection<span>.</span></>}</h1><p>Explore our footwear range. Search by product code, collection or footwear type.</p></div><div className="catalogue-hero-product" aria-hidden="true"><img src={media('catalogue-hero.jpg')} alt="" fetchPriority="high"/></div></div></section><section className="wrap catalogue"><div className="filter-bar"><div className="tabs" aria-label="Collection">{['All', ...catalogueCategories].map(c=><a key={c} className={category===c?'active':''} href={c==='All'?'#/catalogue':`#/catalogue/${encodeURIComponent(c)}`}>{c}</a>)}</div><label className="search"><SearchIcon/><input aria-label="Search catalogue" placeholder="Search products..." value={q} onChange={e=>this.setState({q:e.target.value,page:1})}/>{q&&<button aria-label="Clear search" onClick={()=>this.setState({q:'',page:1})}>×</button>}</label></div><div className="filter-bottom"><div className="type-tabs">{['All','Shoes','Sandals','Slippers'].map(k=><button key={k} className={kind===k?'selected':''} onClick={()=>this.setState({kind:k,page:1})}>{k==='All'?'All types':k}</button>)}</div><label>Sort: <select value={sort} onChange={e=>this.setState({sort:e.target.value,page:1})}><option value="featured">Featured</option><option value="code">Product code</option><option value="name">Name A–Z</option></select></label></div><p className="result-count" aria-live="polite">{found.length} {found.length === 1 ? 'product' : 'products'}</p>{found.length?<div className="products-grid">{visible.map(p=><ProductCard key={p.id} p={p} catalogue/>)}</div>:<div className="empty"><h2>No matching products</h2><p>Try another search or clear the filters.</p><button className="btn btn-dark" onClick={()=>this.setState({q:'',kind:'All',page:1})}>Clear filters</button></div>}{pageCount>1&&<nav className="pagination" aria-label="Product pages">
  <button className="pagination-arrow previous" type="button" aria-label="Previous page" disabled={safePage===1} onClick={()=>this.goToPage(safePage-1)}><Arrow/></button>
  <select className="page-picker" aria-label="Choose product page" value={safePage} onChange={e=>this.goToPage(Number(e.target.value))}>
    {Array.from({length:pageCount},(_,i)=><option key={i+1} value={i+1}>Page {i+1} of {pageCount}</option>)}
  </select>
  {Array.from({length:pageCount},(_,i)=>i+1).map(n=><button key={n} type="button" className={safePage===n?'active':''} aria-current={safePage===n?'page':undefined} onClick={()=>this.goToPage(n)}>{n}</button>)}
  <button className="pagination-arrow" type="button" aria-label="Next page" disabled={safePage===pageCount} onClick={()=>this.goToPage(safePage+1)}><Arrow/></button>
</nav>}</section></div>}}
function ProductDetail({ p }: { p: Product }) {
  const photos = [productPhoto(p.id), ...(p.gallery || [])].filter(Boolean);
  const [photoIndex, setPhotoIndex] = React.useState(0);
  const drag = React.useRef<{ id: number; x: number } | null>(null);
  const count = photos.length;
  const current = count ? photoIndex % count : 0;
  const movePhoto = (step: number) => {
    if (count > 1) setPhotoIndex(previous => (previous + step + count) % count);
  };

  function startDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (count < 2 || event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
    drag.current = { id: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const distance = event.clientX - pointer.x;
    if (Math.abs(distance) < 44) return;
    movePhoto(distance < 0 ? 1 : -1);
    pointer.x = event.clientX;
  }

  return <section className="wrap detail"><div className="breadcrumb"><a href="#/catalogue">Catalogue</a> / <a href={`#/catalogue/${p.category}`}>{p.category}</a> / {p.code}</div><div className="detail-grid"><div
      className={`detail-visual${count > 1 ? ' detail-gallery-interactive' : ''}`}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onLostPointerCapture={() => { drag.current = null; }}
      onDragStart={event => event.preventDefault()}
    >
      <Photo src={photos[current] || ''} alt={`${p.name}, style ${p.code}${count > 1 ? `, photo ${current + 1} of ${count}` : ''}`} />
      {count > 1 && (
        <div className="detail-gallery-controls" aria-label="Product photo controls">
          <button type="button" aria-label="Previous photo" onClick={() => movePhoto(-1)}>‹</button>
          <div><span aria-live="polite">{current + 1} / {count}</span><small>Drag or swipe</small></div>
          <button type="button" aria-label="Next photo" onClick={() => movePhoto(1)}>›</button>
        </div>
      )}
      <span>Y-MAC / STYLE {p.code}</span>
    </div>
    <div className="detail-copy">
      <div className="detail-product-heading">
        <span className="detail-style">Style {p.code}</span>
        <h1>{p.name === p.code ? `${p.category} / ${p.kind}` : p.name}</h1>
        {p.name !== p.code && <p className="detail-category">{p.category} / {p.kind}</p>}
      </div>
      {p.description && <p className="detail-intro">{p.description}</p>}
      {(p.color || p.size || p.material) && (
        <section className="detail-specs" aria-labelledby="detail-specs-heading">
          <h2 id="detail-specs-heading">Specifications</h2>
          <dl>
            {p.color && <div><dt>Colour</dt><dd>{p.color}</dd></div>}
            {p.size && <div><dt>Sizes</dt><dd>{p.size}</dd></div>}
            {p.material && (
              <div className="detail-material">
                <dt>Materials &amp; components</dt>
                <dd>
                  <ul className="detail-material-list">
                    {p.material.split(/\/|\r?\n/).map(part => part.trim()).filter(Boolean).map((part, index) => (
                      <li key={`${part}-${index}`}>{part}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}
      <div className="detail-actions">
        <LinkButton href="#/contact">Contact Y-MAC</LinkButton>
        <WishlistButton productId={p.id} productName={p.name} detail/>
      </div>
    </div>
  </div>
  <div className="section related"><div className="section-head"><div><Eyebrow>KEEP EXPLORING</Eyebrow><h2>More from the collection<span>.</span></h2></div></div><div className="products-grid">{products.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4).map(x=><ProductCard key={x.id} p={x}/>)}</div></div></section>
}
const aboutLocations=['Kotahena','Ambathale','Horana · 3 facilities','Kaduwela'];
const aboutReasons=['End-to-end manufacturing — from design to delivery','OEM & ODM solutions — custom or ready-to-launch styles','Flexible MOQs for growing and established brands','Craftsmanship built around precision and durability','Reliable global delivery and export-ready production'];
const aboutCapabilities=[
  {icon:'locations' as FooterIconName,value:'300+',title:'Skilled professionals',copy:'An experienced team across production, design and quality.'},
  {icon:'factory' as FooterIconName,value:'Complete',title:'Production equipment',copy:'Stitching, cutting, moulding and finishing under one roof.'},
  {icon:'shoe' as FooterIconName,value:'Sri Lanka’s first',title:'PU plant',copy:'A pioneering foundation strengthened by modern technology.'},
  {icon:'layers' as FooterIconName,value:'3-step',title:'Quality control',copy:'Careful inspection before every order is dispatched.'}
];
function About(){return <div className="about-page">
  <section className="about-hero"><div className="wrap about-hero-inner"><div className="about-hero-copy reveal"><Eyebrow>ABOUT Y-MAC / EST. 2004</Eyebrow><h1>We move brands<br/><em>forward.</em></h1><p>Every shoe we craft is designed to move your brand ahead—one considered step at a time.</p><a className="about-hero-link" href="#about-story">Discover our story <Arrow/></a></div><div className="about-hero-card reveal"><span>20+</span><strong>Years of<br/>footwear expertise</strong><small>Designed and made in Sri Lanka</small></div></div></section>

  <section id="about-story" className="wrap about-story"><div className="about-story-visual reveal"><Photo src={factoryPhoto} alt="Footwear production at Y-MAC"/><div><span>01</span><p>Precision, care<br/>and craftsmanship.</p></div></div><div className="about-story-copy reveal"><Eyebrow>WHO WE ARE</Eyebrow><h2>From a first step to a lasting legacy<span>.</span></h2><p className="about-lead">Founded in 2004 by MFM Kaleel, Chairman of Supun Group of Companies, Y-MAC became Sri Lanka’s first PU sole manufacturing company.</p><p>For over two decades, we have helped businesses bring their footwear lines to life with precision, care and craftsmanship. Today, we are a trusted production partner for leading regional retailers—and we are ready to take Sri Lankan manufacturing to the world.</p><LinkButton href="#/manufacturing">Explore our capabilities</LinkButton></div></section>

  <section className="about-purpose"><div className="wrap"><div className="about-purpose-head reveal"><Eyebrow>WHAT GUIDES US</Eyebrow><h2>Built with purpose<span>.</span></h2></div><div className="about-purpose-grid"><article className="reveal"><span>01 / VISION</span><h3>Confidence in every step.</h3><p>To become a globally recognised leader in footwear manufacturing by delivering innovative, high-quality products that inspire confidence and comfort.</p></article><article className="reveal"><span>02 / MISSION</span><h3>Better, at every stage.</h3><ul><li>Reliable, scalable manufacturing for international brands.</li><li>High standards in product quality, service and sustainability.</li><li>Continuous innovation through technology, design and local craftsmanship.</li></ul></article></div></div></section>

  <section className="wrap about-footprint"><div className="about-section-title reveal"><div><Eyebrow>OUR FOOTPRINT</Eyebrow><h2>Built to scale.<br/>Designed for quality<span>.</span></h2></div><p>Seven manufacturing facilities across four strategic locations give us the flexibility to support both growing labels and established retail partners.</p></div><div className="about-location-grid">{aboutLocations.map((location,index)=><article className="reveal" key={location}><span>{String(index+1).padStart(2,'0')}</span><FooterIcon name="pin"/><div><h3>{location}</h3><p>Manufacturing location</p></div></article>)}</div></section>

  <section className="about-choose"><div className="wrap"><div className="about-choose-copy reveal"><Eyebrow>THE Y-MAC ADVANTAGE</Eyebrow><div><h2>Why brands choose<br/>Y-MAC<span>.</span></h2><p>One experienced team, a complete production ecosystem and a clear focus on getting your footwear market-ready.</p></div></div><ol>{aboutReasons.map((reason,index)=><li className="reveal" key={reason}><span>{String(index+1).padStart(2,'0')}</span><p>{reason}</p><i><Arrow diagonal/></i></li>)}</ol></div></section>

  <section className="wrap about-capabilities"><div className="about-section-title reveal"><div><Eyebrow>OUR CAPABILITIES</Eyebrow><h2>Everything it takes<br/>to make it real<span>.</span></h2></div><p>From the first sketch to shelf-ready footwear, our in-house teams keep every detail aligned.</p></div><div className="about-capability-grid">{aboutCapabilities.map(item=><article className="reveal" key={item.title}><span><FooterIcon name={item.icon}/></span><strong>{item.value}</strong><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div></section>

  <section className="about-solutions"><div className="wrap"><div className="about-solutions-head reveal"><Eyebrow>MANUFACTURING SOLUTIONS</Eyebrow><h2>Your design—or ours<span>.</span></h2></div><div className="about-solution-grid"><article className="reveal"><span>OEM</span><h3>Bring your own design.</h3><p>Share your tech packs or samples and we will manage the journey from prototyping through full-scale production.</p></article><article className="reveal"><span>ODM</span><h3>Start with our collection.</h3><p>Select from existing styles and customise the branding, colours or materials to create a product that feels distinctly yours.</p></article></div><div className="about-production reveal"><div><small>LEAD TIME</small><strong>30–45 days</strong><p>Depending on order volume</p></div><div><small>MINIMUM ORDER</small><strong>From 500 pairs</strong><p>Per style and colour</p></div><div><small>SIZE RANGE</small><strong>40–44 standard</strong><p>Custom 45 & 46 on request</p></div></div></div></section>

  <section className="about-cta"><div className="wrap reveal"><Eyebrow>LET’S BUILD SOMETHING GREAT</Eyebrow><h2>From idea to<br/>final delivery<span>.</span></h2><p>Launching your first line or scaling an established brand? We are ready to shape your next bestseller.</p><div><LinkButton href="#/contact" light>Start a conversation</LinkButton><a href="mailto:supunaerosoft318@gmail.com">supunaerosoft318@gmail.com</a></div></div></section>
</div>}
const manufacturingLocations=[
  {name:'Kotahena',detail:'Manufacturing facility',query:'Kotahena, Colombo, Sri Lanka',lat:6.9480164,lng:79.8598246},
  {name:'Ambathale',detail:'Manufacturing facility',query:'Ambatale, Sri Lanka',lat:6.9374104,lng:79.9448314},
  {name:'Horana',detail:'3 manufacturing facilities',query:'Horana, Sri Lanka',lat:6.7166471,lng:80.0619529},
  {name:'Kaduwela',detail:'Manufacturing facility',query:'Kaduwela, Sri Lanka',lat:6.9357027,lng:79.9843311}
];
function AboutLocationsMap(){const [active,setActive]=React.useState(0);const selected=manufacturingLocations[active];const mapUrl=`https://www.google.com/maps?output=embed&ll=${selected.lat},${selected.lng}&z=13`;const directionsUrl=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.query)}`;return <div className="about-v2-map-block reveal"><div className="about-v2-map-tabs" role="tablist" aria-label="Manufacturing locations">{manufacturingLocations.map((location,index)=><button type="button" role="tab" aria-selected={active===index} className={active===index?'active':''} onClick={()=>setActive(index)} key={location.name}><b>{String(index+1).padStart(2,'0')}</b><FooterIcon name="pin"/><span><strong>{location.name}</strong><small>{location.detail}</small></span></button>)}</div><div className="about-v2-map"><iframe key={selected.name} src={mapUrl} title={`${selected.name} manufacturing location map`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/><div className="about-v2-map-label"><span><FooterIcon name="pin"/></span><div><small>SELECTED LOCATION</small><strong>{selected.name}, Sri Lanka</strong></div><a href={directionsUrl} target="_blank" rel="noreferrer">Open map <Arrow diagonal/></a></div></div></div>}
function AboutV2(){return <div className="about-v2">
  <section className="about-v2-hero"><div className="wrap"><div className="about-v2-hero-copy reveal"><span>ABOUT Y-MAC FOOTWEAR</span><h1>Made in Sri Lanka.<br/><em>Ready for the world.</em></h1><p>We help footwear brands move from idea to finished product with dependable manufacturing, experienced people and careful quality control.</p></div><div className="about-v2-hero-image reveal"><Photo src={factoryPhoto} alt="Y-MAC footwear manufacturing team"/><div><strong>Since 2004</strong><span>Footwear manufacturing</span></div></div></div></section>
  <section id="about-v2-story" className="about-v2-story wrap"><div className="about-v2-heading reveal"><span>WHO WE ARE</span><h2>Crafting every step<br/>with purpose.</h2></div><div className="about-v2-story-copy reveal"><p className="lead">At Y-MAC, every shoe we craft is designed to move your brand ahead, one step at a time.</p><p>Founded in 2004 by MFM Kaleel, Chairman of Supun Group of Companies, Y-MAC became Sri Lanka’s first PU sole manufacturing company. For more than 20 years, we have helped businesses bring their footwear lines to life with precision, care and craftsmanship.</p><p>Today, we are a trusted production partner for recognised regional retailers and are opening our manufacturing expertise to brands around the world.</p></div></section>
  <section className="about-v2-purpose"><div className="wrap"><article className="reveal"><span>OUR VISION</span><h3>A trusted global manufacturing partner.</h3><p>To become a globally recognised leader in footwear manufacturing by delivering innovative, high-quality products that inspire confidence and comfort in every step.</p></article><article className="reveal"><span>OUR MISSION</span><h3>Quality from idea to delivery.</h3><ul><li>Reliable and scalable solutions for international brands</li><li>High standards in quality, service and sustainability</li><li>Continuous innovation through technology and local craft</li></ul></article></div></section>
  <section className="about-v2-scale wrap"><div className="about-v2-section-head reveal"><span>OUR MANUFACTURING NETWORK</span><h2>Built to scale. Designed for quality.</h2><p>Seven facilities across four locations give us the flexibility to support growing labels and established retail partners.</p></div><AboutLocationsMap/></section>
  <section className="about-v2-advantage"><div className="wrap"><div className="about-v2-advantage-head reveal"><h2>One partner for every stage</h2><p>From the first sketch to export-ready production, our teams keep your product moving with care, consistency and clear communication.</p></div><div className="about-v2-benefits">{aboutReasons.map(reason=><article className="reveal" key={reason}><i aria-hidden="true">✓</i><p>{reason}</p></article>)}</div></div></section>
  <section className="about-v2-capabilities wrap"><div className="about-v2-section-head reveal"><span>WHAT WE BRING</span><h2>People, technology and control.</h2></div><div className="about-v2-capability-grid">{aboutCapabilities.map(item=><article className="reveal" key={item.title}><FooterIcon name={item.icon}/><strong>{item.value}</strong><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div></section>
  <section className="about-v2-solutions"><div className="wrap"><div className="about-v2-section-head reveal"><span>MANUFACTURING SOLUTIONS</span><h2>Choose the model that fits your brand.</h2></div><div className="about-v2-solution-grid"><article className="reveal"><b>OEM</b><div><h3>Your design, expertly produced.</h3><p>Send us your tech packs or samples. We handle prototyping, sourcing and full-scale production.</p></div></article><article className="reveal"><b>ODM</b><div><h3>Our styles, made distinctly yours.</h3><p>Choose an existing design and customise its branding, colours and materials.</p></div></article></div><div className="about-v2-production reveal"><div><span>Lead time</span><strong>30–45 days</strong></div><div><span>Minimum order</span><strong>From 500 pairs</strong></div><div><span>Sizes</span><strong>40–44 standard</strong></div></div></div></section>
  <section className="about-v2-cta"><div className="wrap reveal"><div><span>START YOUR NEXT FOOTWEAR LINE</span><h2>Let’s build something great together.</h2></div><LinkButton href="#/contact" light>Talk to our team</LinkButton></div></section>
</div>}
function Blog(){React.useEffect(()=>{location.hash='/'},[]);return null}
function Manufacturing(){return <><PageHeading label="OUR CAPABILITIES" title="Designed to deliver" description="From the initial concept to finished footwear, discover Y-MAC’s manufacturing capabilities."/><section className="wrap editorial"><div className="editorial-image"><img src={factoryPhoto} alt="Y-MAC footwear production facility"/></div><div><Eyebrow>MADE IN SRI LANKA</Eyebrow><h2>From concept to creation<span>.</span></h2><p>Y-MAC offers in-house design, cutting, stitching, molding, finishing and quality control. Manufacturing locations include Kotahena, Ambathale, Kaduwela and three facilities in Horana.</p></div></section><section className="wrap section principles"><article><Eyebrow>01 / OEM</Eyebrow><h2>Your design.</h2><p>Original equipment manufacturing supports production from your own designs and samples.</p></article><article><Eyebrow>02 / ODM</Eyebrow><h2>Our expertise.</h2><p>Original design manufacturing offers existing styles that can be adapted to your brand.</p></article></section><section className="wrap section"><div className="section-head"><h2>Our process<span>.</span></h2></div><div className="process-grid">{['Design','Material selection','Production','Quality inspection'].map((x,i)=><article key={x}><span>0{i+1}</span><h3>{x}</h3></article>)}</div></section></>}
function Contact(){const mapQuery=encodeURIComponent(contact.address);return <div className="contact-page"><section className="contact-hero"><div className="wrap"><Eyebrow>CONTACT Y-MAC</Eyebrow><h1>Let’s start a<br/><span>conversation.</span></h1><p>Talk to our team about Y-MAC footwear collections, product information and manufacturing enquiries.</p></div></section><section className="wrap contact-layout"><div className="contact-details-panel"><div className="contact-intro"><Eyebrow>GET IN TOUCH</Eyebrow><h2>We’re here to help<span>.</span></h2><p>Choose the most convenient way to reach our Colombo team.</p></div><div className="contact-methods"><a href={`mailto:${contact.email}`}><span className="contact-method-icon"><FooterIcon name="mail"/></span><span><small>Email</small><strong>{contact.email}</strong></span><Arrow diagonal/></a><div className="contact-method-row"><a href={`tel:${contact.mobile}`}><span className="contact-method-icon"><FooterIcon name="phone"/></span><span><small>Mobile</small><strong>+94 77 003 8414</strong></span></a><a href={`tel:${contact.phone}`}><span className="contact-method-icon"><FooterIcon name="phone"/></span><span><small>Office</small><strong>+94 11 243 6372</strong></span></a></div><a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer"><span className="contact-method-icon"><FooterIcon name="pin"/></span><span><small>Visit us</small><strong>{contact.address}</strong></span><Arrow diagonal/></a></div><div className="contact-quick-actions"><a href="https://wa.me/94770038414" target="_blank" rel="noreferrer">Message on WhatsApp <Arrow diagonal/></a><a href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`} target="_blank" rel="noreferrer">Get directions <Arrow diagonal/></a></div></div><div className="contact-map"><iframe title="Y-MAC Footwear location in Kotahena, Colombo" src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/><div className="contact-map-label"><span><FooterIcon name="pin"/></span><div><small>Y-MAC FOOTWEAR</small><strong>Kotahena, Colombo 13</strong></div></div></div></section></div>}
function readRoute(){return location.hash.replace(/^#\/?/,'').split('/').filter(Boolean)}
interface AppState{route:string[];menu:boolean}
export class App extends React.Component<Record<string,never>,AppState>{state:AppState={route:readRoute(),menu:false};private observer?:IntersectionObserver;private onHash=()=>{this.setState({route:readRoute(),menu:false});window.scrollTo(0,0)};private onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')this.setState({menu:false})};componentDidMount(){window.addEventListener('hashchange',this.onHash);window.addEventListener('keydown',this.onKey);this.reveal()}componentDidUpdate(){this.reveal()}componentWillUnmount(){window.removeEventListener('hashchange',this.onHash);window.removeEventListener('keydown',this.onKey);this.observer?.disconnect()}private reveal(){this.observer?.disconnect();if(!('IntersectionObserver' in window))return;this.observer=new IntersectionObserver(items=>{items.forEach(item=>{if(item.isIntersecting){item.target.classList.add('visible');this.observer?.unobserve(item.target)}})},{threshold:0.08});document.querySelectorAll('.reveal:not(.visible)').forEach(el=>this.observer?.observe(el))}render(){const {route,menu}=this.state;const page=route[0]||'home';const p=products.find(x=>x.id===route[1]);const nav=[['Home','#/','home'],['Catalog','#/catalogue','catalogue'],['Blog','#/blog','blog'],['About Us','#/about','about']];let content:React.ReactNode;switch(page){case 'home':content=<Home/>;break;case 'catalogue':{const category=catalogueCategories.find(name => encodeURIComponent(name) === route[1] || name === route[1]) ?? 'All';content=<Catalogue key={category} category={category}/>;break}case 'product':content=p?<ProductDetail p={p}/>:<PageHeading label="NOT FOUND" title="Product not found" description="Return to the catalogue using the navigation above."/>;break;case 'blog':content=<Blog/>;break;case 'about':content=<AboutV2/>;break;case 'manufacturing':content=<Manufacturing/>;break;case 'contact':content=<Contact/>;break;default:content=<PageHeading label="NOT FOUND" title="Page not found" description="Use the navigation to continue exploring."/>}return <><a className="skip" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus()}}>Skip to content</a><header className={`header ${page==='home'?'header-home':''} ${page==='catalogue'?'header-catalogue':''}`}><div className="wrap header-inner"><Brand/><nav id="site-nav" className={menu?'nav open':'nav'} aria-label="Main navigation">{nav.map(([name,href,id])=><a key={id} href={href} aria-current={(page===id||(id==='catalogue'&&page==='product'))?'page':undefined} onClick={()=>this.setState({menu:false})}>{name}</a>)}</nav><div className="header-actions"><HeaderSearch/><HeaderWishlist/><button className="menu-toggle" aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} aria-controls="site-nav" onClick={()=>this.setState({menu:!menu})}>{menu?'×':'☰'}</button></div></div></header><main id="main-content" tabIndex={-1} key={route.join('/')}>{content}</main><Footer/><ScrollToTop/></>}}
