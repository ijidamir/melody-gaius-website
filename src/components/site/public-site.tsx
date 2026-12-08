'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Instagram, Facebook, Linkedin, Youtube, Globe, Sun, Moon, Menu, X, ArrowUpRight, Play } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { SiteData, Program, SiteSection } from '@/lib/types';
import { assetById, sectionBySlug, sectionImage, published, safeExternalLink } from '@/lib/content-utils';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function useScrollY() {
  const [scroll, setScroll] = useState(0);
  useEffect(() => {
    const handler = () => setScroll(window.scrollY);
    handler(); window.addEventListener('scroll', handler, {passive:true});
    return () => window.removeEventListener('scroll', handler);
  }, []);
  return scroll;
}

function ThemeToggle() {
  const [theme, setTheme] = useState<'light'|'dark'>('dark');
  useEffect(() => {
    try {
      const stored = localStorage.getItem('melody-theme');
      const resolved = stored === 'light' ? 'light' : 'dark';
      document.documentElement.classList.toggle('light', resolved === 'light');
      setTheme(resolved);
    } catch { document.documentElement.classList.remove('light'); setTheme('dark'); }
  },[]);
  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next); document.documentElement.classList.toggle('light',next==='light');
    try {localStorage.setItem('melody-theme',next);} catch { /* storage disabled */ }
  }
  return <button type="button" onClick={toggle} aria-label={`Switch to ${theme==='dark'?'light':'dark'} mode`} title="Toggle colour theme" className="flex h-10 w-10 items-center justify-center rounded-full border border-current/20 transition-colors hover:bg-white/10">
    {theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}
  </button>;
}

// The four core footer profiles are shown even before their URLs are supplied.
// No visitor is sent to an invented or empty address.
const FOOTER_NETWORKS = ['WhatsApp', 'Instagram', 'Facebook', 'LinkedIn'] as const;

function WhatsAppIcon({size = 19}: {size?: number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.198.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.76-1.653-2.057-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.173.198-.297.297-.495.099-.198.05-.372-.025-.52-.074-.148-.669-1.612-.916-2.206-.242-.579-.487-.5-.67-.51-.173-.009-.371-.011-.57-.011-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.874 1.213 3.073c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.693.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.413-.074-.124-.272-.198-.57-.347m-5.422 7.61h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.74.981.998-3.648-.235-.374a9.865 9.865 0 0 1-1.51-5.26c.003-5.45 4.438-9.884 9.89-9.884a9.823 9.823 0 0 1 6.99 2.895 9.825 9.825 0 0 1 2.891 6.993c-.003 5.45-4.438 9.885-9.888 9.889m8.413-18.3A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.333.157 11.893a11.83 11.83 0 0 0 1.588 5.934L.057 24l6.3-1.652a11.9 11.9 0 0 0 5.69 1.448h.005c6.554 0 11.89-5.333 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413Z"/>
  </svg>;
}

const iconSet: Record<string, typeof Instagram> = {
  instagram: Instagram, facebook: Facebook, linkedin: Linkedin, youtube: Youtube,
};
function FooterSocialIcon({platform}: {platform:string}) {
  if (platform.toLowerCase() === 'whatsapp') return <WhatsAppIcon/>;
  const Icon = iconSet[platform.toLowerCase()] || Globe;
  return <Icon size={19}/>;
}
function RichHeading({text, focus}: {text:string;focus:string}) {
  const index = text.toLowerCase().indexOf(focus.toLowerCase());
  if (index === -1) return <>{text}</>;
  return <>{text.slice(0,index)}<em className="text-gold">{text.slice(index,index+focus.length)}</em>{text.slice(index+focus.length)}</>;
}
function videoEmbed(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.pathname.slice(1))}`;
    if (['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)) {
      const id = u.searchParams.get('v') || u.pathname.match(/^\/shorts\/([^/]+)/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (['vimeo.com','www.vimeo.com'].includes(u.hostname)) {
      const id = u.pathname.replace(/\//g,'');
      return /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch { return null; }
  return null;
}

export default function PublicSite({data}: {data: SiteData}) {
  const s = data.settings;
  const main = useRef<HTMLDivElement>(null);
  const y = useScrollY();
  const [mobileOpen,setMobileOpen] = useState(false);
  const [contactNotice,setContactNotice] = useState('');
  const [first,...rest] = s.name.split(' ');
  const getImage = (key:string, fallback:string) => sectionImage(data,key)?.url || fallback;
  const nav = [ ['Story','story'],['Impact','impact'],['Care','care'],['Counselling','counselling'],['Videos','videos'],['Connect','connect'] ];
  const heroLinks = published(data.hero_links).slice(0,2);
  const outreach = published(data.outreaches);
  const programs = published(data.programs);
  const partners = published(data.partners);
  const videos = published(data.outreach_videos);
  const publishedSocials = published(data.social_links);
  const footerSocials = [
    ...FOOTER_NETWORKS.map(platform => ({
      platform,
      url: publishedSocials.find(l => l.platform.trim().toLowerCase() === platform.toLowerCase())?.url || '',
    })),
    // Keep any other channels added by the owner in the CMS (e.g. YouTube).
    ...publishedSocials.filter(l => !FOOTER_NETWORKS.some(p => p.toLowerCase() === l.platform.trim().toLowerCase())),
  ];
  const story = sectionBySlug(data,'story');
  const impact = sectionBySlug(data,'impact');
  const care = sectionBySlug(data,'care');
  const counselling = sectionBySlug(data,'counselling');
  const videoSection = sectionBySlug(data,'videos');
  const partnerSection = sectionBySlug(data,'partners');
  const connect = sectionBySlug(data,'connect');

  function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!s.contact_email) {
      setContactNotice('The contact email has not been configured yet. Please try again later.');
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const message = String(formData.get('message') || '').trim();
    const subject = `Website enquiry from ${name}`;
    const body = [
      `Name: ${name}`,
      `Phone: ${phone || 'Not provided'}`,
      `Email: ${email}`,
      '',
      'Message:',
      message,
    ].join('\n');

    // Uses the public contact address configured in the admin dashboard.
    // The visitor's default email application opens with the message prepared.
    window.location.href = `mailto:${s.contact_email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setContactNotice('Your email application should open with your message ready to send.');
    form.reset();
  }

  useGSAP(() => {
    const motion = gsap.matchMedia();

    motion.add(
      {
        reduce: '(prefers-reduced-motion: reduce)',
        desktop: '(min-width: 768px)',
        mobile: '(max-width: 767px)',
      },
      (context) => {
        const conditions = context.conditions as { reduce: boolean; desktop: boolean; mobile: boolean };
        // Beyond the Plate timeline items; "is-in" lights each dot. The class is
        // removed again when the animation context is reverted.
        const careItems = gsap.utils.toArray<HTMLElement>('.care-item');
        const clearCareState = () => careItems.forEach((item) => item.classList.remove('is-in'));

        if (conditions.reduce) {
          careItems.forEach((item) => item.classList.add('is-in'));
          return clearCareState;
        }

        // Reveal only the elements already selected in the page markup.
        // Short travel and quick completion keep scrolling in the visitor's control.
        gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((element) => {
          gsap.fromTo(
            element,
            { autoAlpha: 0, y: conditions.mobile ? 12 : 16 },
            {
              autoAlpha: 1,
              y: 0,
              duration: conditions.mobile ? 0.68 : 0.82,
              ease: 'power3.out',
              clearProps: 'opacity,visibility,transform',
              scrollTrigger: {
                trigger: element,
                start: 'top 91%',
                once: true,
                fastScrollEnd: true,
              },
            },
          );
        });

        // Keep the hero atmosphere very restrained and remove scrub-heavy movement.
        const hero = main.current?.querySelector<HTMLElement>('.hero-parallax');
        if (hero && conditions.desktop) {
          gsap.fromTo(
            hero,
            { scale: 1.025 },
            {
              scale: 1.065,
              ease: 'none',
              scrollTrigger: {
                trigger: '#top',
                start: 'top top',
                end: 'bottom top',
                scrub: 0.25,
              },
            },
          );
        }

        // Regional Impact: set cards hidden before their individual scroll
        // triggers fire, then reveal visible cards in a short staggered batch.
        const impactCards = gsap.utils.toArray<HTMLElement>('.gsap-impact-card');
        if (impactCards.length) {
          gsap.set(impactCards, { autoAlpha: 0, y: conditions.mobile ? 18 : 24 });
          ScrollTrigger.batch(impactCards, {
            start: 'top 88%',
            once: true,
            interval: 0.14,
            batchMax: conditions.mobile ? 2 : 4,
            onEnter: (batch) => gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: conditions.mobile ? 0.72 : 0.84,
              stagger: conditions.mobile ? 0.1 : 0.13,
              ease: 'power3.out',
              overwrite: 'auto',
              clearProps: 'opacity,visibility,transform',
            }),
          });
        }

        // Beyond the Plate: alternating timeline. Each card has its own trigger,
        // so it appears only as the visitor reaches it. On desktop the cards slide
        // in from their own side (left, right, left...) and the centre line fills
        // as you scroll. On mobile the cards are plain and simply fade up.
        careItems.forEach((item, index) => {
          const card = item.querySelector<HTMLElement>('.gsap-care-card');
          const ring = item.querySelector<HTMLElement>('.care-dot-ring');
          if (!card) return;
          const fromLeft = index % 2 === 0;

          gsap.set(card, {
            autoAlpha: 0,
            x: conditions.desktop ? (fromLeft ? -64 : 64) : 0,
            y: conditions.desktop ? 0 : 26,
          });

          ScrollTrigger.create({
            trigger: item,
            start: 'top 82%',
            once: true,
            onEnter: () => {
              item.classList.add('is-in');
              gsap.to(card, {
                autoAlpha: 1,
                x: 0,
                y: 0,
                duration: 0.9,
                ease: 'power3.out',
                clearProps: 'opacity,visibility,transform',
              });
              if (ring && conditions.desktop) {
                gsap.fromTo(
                  ring,
                  { autoAlpha: 0.7, scale: 1 },
                  { autoAlpha: 0, scale: 2.6, duration: 1.2, ease: 'power3.out' },
                );
              }
            },
          });
        });

        // The centre line fills down to the card the visitor has reached.
        const careFill = main.current?.querySelector<HTMLElement>('.care-rail-fill');
        const careTimeline = main.current?.querySelector<HTMLElement>('.care-timeline');
        if (careFill && careTimeline && conditions.desktop) {
          gsap.fromTo(
            careFill,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: careTimeline,
                start: 'top 62%',
                end: 'bottom 62%',
                scrub: 0.4,
              },
            },
          );
        }

        // Image masks reveal in place; no sideways slide or oversized movement.
        gsap.utils.toArray<HTMLElement>('.gsap-media-frame').forEach((frame) => {
          gsap.fromTo(
            frame,
            { clipPath: 'inset(4% 2% 4% 2% round 18px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 18px)',
              duration: conditions.mobile ? 0.8 : 1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: frame,
                start: 'top 88%',
                once: true,
                fastScrollEnd: true,
              },
            },
          );
        });

        return clearCareState;
      },
    );

    return () => motion.revert();
  }, { scope: main, dependencies: [data], revertOnUpdate: true });

  return <div ref={main} className="min-h-screen overflow-x-clip bg-background font-sans text-foreground antialiased">
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${y>40?'border-b border-border bg-background/90 py-3 text-foreground shadow-sm backdrop-blur-xl':'py-6 text-white'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 md:px-6">
        <a href="#top" aria-label="Home" onClick={()=>setMobileOpen(false)} className="font-display text-[1.45rem] tracking-tight sm:text-2xl">{first} <span className="italic text-foreground/75">{rest.join(' ')}</span></a>
        <nav aria-label="Main navigation" className="hidden gap-7 text-sm md:flex">
          {nav.map(([label,id])=><a key={id} href={`#${id}`} className="nav-link transition-opacity hover:opacity-70">{label}</a>)}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <a href="#connect" className="hidden rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#1a1b1d] transition-all duration-500 hover:-translate-y-0.5 hover:bg-white/90 sm:block">Get in touch</a>
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-full border border-current/20 md:hidden" aria-label={mobileOpen?'Close navigation':'Open navigation'} aria-expanded={mobileOpen} onClick={()=>setMobileOpen(v=>!v)}>{mobileOpen?<X size={20}/>:<Menu size={20}/>}</button>
        </div>
      </div>
      <nav
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={`mobile-menu flex flex-col gap-1 border-t border-border bg-background px-6 text-foreground shadow-xl md:hidden ${mobileOpen ? 'is-open' : ''}`}
      >
        {nav.map(([label,id])=><a key={id} href={`#${id}`} className="rounded-xl px-3 py-3 text-sm hover:bg-card" onClick={()=>setMobileOpen(false)}>{label}</a>)}
        <a href="#connect" className="rounded-xl bg-white px-3 py-3 text-center text-sm font-semibold text-[#1a1b1d] sm:hidden" onClick={()=>setMobileOpen(false)}>Get in touch</a>
      </nav>
    </header>

    <section id="top" className="relative flex min-h-[780px] min-h-screen items-end overflow-hidden text-white">
      <img src={getImage('hero','/images/hero.jpg')} alt={sectionImage(data,'hero')?.alt_text || s.name} className="hero-parallax absolute inset-0 h-full w-full object-cover object-[30%_20%]" fetchPriority="high" />
      <div className="hero-layer absolute inset-0" />
      <div className="relative mx-auto w-full max-w-7xl px-6 pb-20 pt-44 hero-shadow sm:pb-24">
        <p className="text-xs uppercase tracking-[.26em] text-white/75 sm:tracking-[.35em]">{s.tagline}</p>
        <h1 className="mt-6 max-w-5xl font-display text-[clamp(3.9rem,10vw,8.5rem)] leading-[.97] tracking-tight"><RichHeading text={s.mission} focus="feeding" /></h1>
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-base leading-relaxed text-white/75 md:text-lg">{s.intro}</p>
          <div className="flex flex-wrap gap-3">
            {heroLinks.map((link,i)=>safeExternalLink(link.url)
              ? <a key={link.id} href={safeExternalLink(link.url)!} target="_blank" rel="noopener noreferrer" className={`pill inline-flex items-center gap-2 ${i===0?'pill-outline':'pill-gold'}`}>{link.label}<ArrowUpRight size={16}/></a>
              : <span key={link.id} aria-label={`${link.label}: website link pending`} title="Link will be added soon" className={`pill inline-flex items-center gap-2 opacity-65 ${i===0?'pill-outline':'pill-gold'}`}>{link.label}<ArrowUpRight size={16}/></span>)}
            {heroLinks.length===0 && <a href="#impact" className="pill pill-gold">See the impact ↓</a>}
          </div>
        </div>
      </div>
    </section>

    <section className="border-y border-border"><div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-border md:grid-cols-4">
      {[...outreach.map(o=>[o.stat,o.location]),[String(partners.length),'Partner organisations']].slice(0,4).map(([n,l],i)=><div key={i} className="gsap-reveal px-6 py-10"><p className="font-display text-3xl text-gold md:text-4xl">{n}</p><p className="mt-2 text-sm text-muted-foreground">{l}</p></div>)}
    </div></section>

    <section id="story" className="section-target mx-auto grid max-w-7xl gap-16 px-6 py-24 md:grid-cols-2 md:py-32">
      <div className="md:sticky md:top-28 md:h-fit gsap-reveal"><p className="text-xs uppercase tracking-[.35em] text-primary">{story?.eyebrow || 'Her story'}</p><h2 className="mt-6 font-display text-5xl leading-tight md:text-7xl">{story?.heading || 'Faith, food & healing.'}</h2>
        <div className="gsap-media-frame gsap-media-frame--left mt-10 overflow-hidden rounded-2xl"><img src={getImage('story','/images/counsel.jpg')} alt={sectionImage(data,'story')?.alt_text || 'Counseling session'} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-[1.5s] hover:scale-105" /></div>
      </div>
      <div className="space-y-16 md:space-y-20 md:pt-40">{[[sectionBySlug(data,'story_about')?.heading||'About',s.about],[sectionBySlug(data,'story_recognition')?.heading||'Recognition',s.recognition],[sectionBySlug(data,'story_counseling')?.heading||'Counseling',s.counseling]].map(([title,body],i)=><div key={title} className="gsap-reveal"><span className="font-display text-xl italic text-primary">0{i+1}</span><h3 className="mt-2 font-display text-4xl">{title}</h3><p className="mt-5 text-lg leading-relaxed text-muted-foreground">{body}</p></div>)}</div>
    </section>

    <section id="impact" className="section-target relative px-6 pb-28 md:pb-32">
      <div className="mx-auto max-w-7xl">
        <div className="gsap-reveal mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <h2 className="font-display text-5xl md:text-7xl">{impact?.heading || 'Regional impact'}</h2>
          <p className="max-w-sm text-muted-foreground">{impact?.description}</p>
        </div>

        {outreach.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {outreach.map((o) => {
              const m = assetById(data, o.media_id);
              return (
                <article key={o.id} className="gsap-impact-card group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-lg transition-[border-color,box-shadow] duration-500 hover:border-primary/50 hover:shadow-2xl">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img src={m?.url || '/images/feeding.jpg'} alt={m?.alt_text || o.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" />
                    {o.location && <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-[0.68rem] uppercase tracking-widest text-white backdrop-blur">{o.location}</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    {o.date_label && <p className="text-xs uppercase tracking-[.18em] text-primary">{o.date_label}</p>}
                    <h3 className="mt-3 font-display text-2xl leading-tight md:text-[1.7rem]">{o.title}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{o.description}</p>
                    {o.stat && <p className="mt-7 border-t border-border pt-5 font-display text-3xl text-gold">{o.stat}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-sm text-muted-foreground">
            Regional impact stories will appear here soon.
          </div>
        )}
      </div>
    </section>

    <Care programs={programs} data={data} title={care?.heading || 'Beyond the plate.'} eyebrow={care?.eyebrow || 'Holistic care'} />

    <Counselling section={counselling} data={data} />

    <section id="videos" className="section-target mx-auto max-w-7xl px-6 py-28 md:py-32"><div className="gsap-reveal mb-12 max-w-3xl"><p className="text-xs uppercase tracking-[.35em] text-primary">{videoSection?.eyebrow || 'Stories in motion'}</p><h2 className="mt-5 font-display text-5xl md:text-7xl">{videoSection?.heading || 'Impact in motion'}</h2><p className="mt-5 max-w-xl text-lg text-muted-foreground">{videoSection?.description}</p></div>
      {videos.length ? <div className="grid gap-7 md:grid-cols-2">{videos.map(v=>{const asset=assetById(data,v.video_media_id);const thumb=assetById(data,v.thumbnail_media_id);const embed=videoEmbed(v.video_url);return <article key={v.id} className="gsap-reveal overflow-hidden rounded-2xl border border-border bg-card">
        {embed ? <div className="aspect-video"><iframe title={v.title} className="h-full w-full" src={embed} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
          : asset?.url ? <video controls preload="none" className="aspect-video w-full bg-black object-contain" poster={thumb?.url} src={asset.url} />
          : <div className="flex aspect-video items-center justify-center bg-black/30"><Play size={44} className="text-primary" /></div>}
        <div className="p-7"><h3 className="font-display text-3xl">{v.title}</h3><p className="mt-3 text-muted-foreground">{v.description}</p></div></article>})}</div>
       : <div className="gsap-reveal flex min-h-44 items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">Outreach films and stories will appear here soon.</div>}
    </section>

    <section className="border-y border-border py-16"><p className="mb-8 text-center text-xs uppercase tracking-[.35em] text-muted-foreground">{partnerSection?.eyebrow || 'In partnership with'}</p>
      {partners.length>0&&<div className="flex overflow-hidden"><div className="marquee flex shrink-0 gap-16 pr-16">{[...partners,...partners,...partners,...partners].map((p,i)=><span key={`${p.id}-${i}`} className="whitespace-nowrap font-display text-4xl text-foreground/70 md:text-5xl">{safeExternalLink(p.url)?<a href={safeExternalLink(p.url)!} rel="noopener noreferrer" target="_blank" className="hover:text-primary">{p.name}</a>:p.name}<span className="ml-16 text-primary">✦</span></span>)}</div></div>}
    </section>

    <section id="connect" className="section-target relative overflow-hidden px-6 py-24 md:py-32">
      <img src={getImage('connect','/images/feeding.jpg')} alt={sectionImage(data,'connect')?.alt_text || ''} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-[0.12]"/>
      <div className="absolute inset-0 bg-fade"/>
      <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-20">
        <div className="gsap-reveal pt-2 text-left">
          <p className="text-xs uppercase tracking-[.35em] text-primary">{connect?.eyebrow || 'Get in touch'}</p>
          <h2 className="mt-5 max-w-xl font-display text-5xl leading-tight md:text-7xl">{connect?.heading || "Let's start a conversation."}</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">{connect?.description || 'Have a question, want to collaborate, or learn more about the work? Send a message using the form and we will be glad to hear from you.'}</p>
          {s.contact_email && <a href={`mailto:${s.contact_email}`} className="motion-link mt-8 inline-flex items-center gap-2 text-sm text-foreground underline decoration-primary underline-offset-8">{s.contact_email}<ArrowUpRight size={16}/></a>}
        </div>

        <form onSubmit={handleContactSubmit} className="gsap-reveal rounded-2xl border border-border bg-card/90 p-6 shadow-2xl backdrop-blur-md sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="admin-label">Full name</label>
              <input id="contact-name" name="name" type="text" autoComplete="name" required maxLength={120} placeholder="Your full name" className="admin-input" />
            </div>
            <div>
              <label htmlFor="contact-phone" className="admin-label">Phone number</label>
              <input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="Your phone number" className="admin-input" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="contact-email" className="admin-label">Email address</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" className="admin-input" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="contact-message" className="admin-label">Your message</label>
              <textarea id="contact-message" name="message" required rows={6} maxLength={5000} placeholder="Tell us how we can help..." className="admin-input min-h-36 resize-y" />
            </div>
          </div>
          <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">Your details will be included in the message addressed to the foundation.</p>
            <button type="submit" disabled={!s.contact_email} className="admin-button admin-primary min-w-40 px-6 py-3">
              Send message <ArrowUpRight size={16}/>
            </button>
          </div>
          {!s.contact_email && <p className="mt-4 text-sm text-amber-600">The foundation's contact email needs to be added in the admin dashboard before this form can be used.</p>}
          {contactNotice && <p role="status" aria-live="polite" className="mt-4 text-sm text-muted-foreground">{contactNotice}</p>}
        </form>
      </div>
    </section>

    <footer className="border-t border-border px-6 py-10 sm:py-12">
      <div className="mx-auto grid max-w-7xl gap-7 text-center text-sm text-muted-foreground lg:grid-cols-[1fr_auto] lg:text-left">
        <div>
          <a href="#top" className="font-display text-2xl text-foreground">{s.name}</a>
          <p className="mt-2  text-sm">{s.tagline}</p>
          <p className="mt-3 text-xs">© {new Date().getFullYear()} {s.name}. All rights reserved.</p>
          <p className="mt-1 text-xs">{s.footer_location || 'Nigeria'}</p>
          <p className="mt-3 text-xs"><a href="/privacy" className="underline underline-offset-4 transition-colors hover:text-primary">Privacy Policy</a></p>
        </div>
        <div className="flex flex-col items-center gap-5 lg:items-end">
          <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-x-5 gap-y-3 sm:gap-x-7">
            {nav.map(([label,id])=><a key={id} href={`#${id}`} className="transition-colors hover:text-primary">{label}</a>)}
          </nav>
          <div className="flex flex-wrap items-center justify-center gap-3" aria-label="Social media channels">
            {footerSocials.map(({platform,url}) => {
              const href = safeExternalLink(url);
              const className = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border transition-colors';
              return href
                ? <a key={platform} href={href} target="_blank" rel="noopener noreferrer" title={platform} aria-label={`Visit ${platform}`} className={`${className} text-foreground hover:border-primary hover:text-primary`}><FooterSocialIcon platform={platform}/></a>
                : <span key={platform} aria-label={`${platform} link coming soon`} title={`${platform} — link not configured yet`} className={`${className} cursor-not-allowed text-muted-foreground opacity-55`}><FooterSocialIcon platform={platform}/></span>;
            })}
          </div>
        </div>
      </div>
    </footer>
  </div>;
}

// Aviv Safe Place: the counselling practice. The heading, label and introduction are editable in the
// admin dashboard (Aviv Safe Place), along with one photo per service card. The card wording is fixed.
// If no photo has been chosen for a card, the default image below is used.
const AVIV_URL = 'https://avivsafeplace.com';
const AVIV_SERVICES = [
  { key: 'family', label: 'For families', title: 'Family', text: 'Care for the relationships that matter most, for families working towards restoration.', format: ['Online video call', '60 minutes'], image: '/images/counsel.jpg' },
  { key: 'teenagers', label: 'For teenagers', title: 'Teenagers', text: 'A safe space where teenagers can be heard and supported.', format: ['Online video call', '60 minutes'], image: '/images/widows.jpg' },
  { key: 'couples', label: 'For couples', title: 'Couples', text: 'Relationship guidance for couples, online or in person.', format: ['Online or on-site', '60 minutes'], image: '/images/feeding.jpg' },
];
const AVIV_VALUES = [
  ['Emotional safety', 'Space for your feelings. Room for your story.'],
  ['Family & connection', 'Holding care for the relationships that matter.'],
  ['Hope & restoration', 'A compassionate outlook, one step at a time.'],
];
const AVIV_STEPS = ['Choose a service', 'Pick a time', 'Pay securely through Paystack', 'Receive your video link and calendar invite by email'];

function Counselling({ section, data }: { section?: SiteSection; data: SiteData }) {
  const eyebrow = section?.eyebrow || 'Counselling practice';
  const heading = section?.heading || 'Aviv Safe Place';
  const description = section?.description || 'Founded by Melody, Aviv Safe Place is a counselling service offering emotional support for individuals, families, teenagers and couples. Sessions are held by online video call, with on-site sessions also available for couples.';
  return (
    <section id="counselling" className="section-target mx-auto max-w-7xl px-6 py-24 md:py-32">
      <div className="gsap-reveal grid gap-6 md:grid-cols-[1.1fr_.9fr] md:items-end md:gap-16">
        <div>
          <p className="text-xs uppercase tracking-[.35em] text-primary">{eyebrow}</p>
          <h2 className="mt-5 font-display text-5xl leading-tight md:text-7xl">{heading}</h2>
          <p className="mt-5 text-xl tracking-tight text-muted-foreground md:text-2xl">Heart healed, family restored.</p>
        </div>
        <p className="text-lg leading-relaxed text-muted-foreground">{description}</p>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {AVIV_SERVICES.map((svc) => {
          const photo = sectionImage(data, `counselling_${svc.key}`);
          return (
          <article key={svc.title} className="gsap-reveal group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-lg transition-[border-color,box-shadow] duration-500 hover:border-primary/50 hover:shadow-2xl">
            <div className="relative aspect-[4/3] overflow-hidden">
              <img src={photo?.url || svc.image} alt={photo?.alt_text || svc.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" />
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[.18em] text-primary">{svc.label}</p>
              <h3 className="mt-3 font-display text-2xl leading-tight md:text-[1.7rem]">{svc.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{svc.text}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {svc.format.map((f) => <span key={f} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{f}</span>)}
              </div>
            </div>
          </article>
          );
        })}
      </div>

      <div className="gsap-reveal mt-5 grid overflow-hidden rounded-2xl border border-border md:grid-cols-3 md:divide-x md:divide-border">
        {AVIV_VALUES.map(([title, text]) => (
          <div key={title} className="border-t border-border p-7 first:border-t-0 md:border-t-0">
            <h4 className="font-display text-lg">{title}</h4>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      <div className="gsap-reveal mt-16">
        <p className="text-xs uppercase tracking-[.3em] text-primary">How a session works</p>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AVIV_STEPS.map((step, i) => (
            <li key={step} className="border-t-2 border-foreground/20 pt-5 text-[0.95rem]">
              <span className="mb-2 block text-xs tracking-[.15em] text-muted-foreground">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      <div className="gsap-reveal mt-14 flex flex-wrap items-center gap-x-8 gap-y-5">
        <a href={AVIV_URL} target="_blank" rel="noopener noreferrer" className="pill pill-gold inline-flex items-center gap-2">Visit Aviv Safe Place<ArrowUpRight size={16} /></a>
        <p className="max-w-md text-sm text-muted-foreground">If you are in immediate danger, contact local emergency services. The Aviv Safe Place contact form is not an emergency service.</p>
      </div>
    </section>
  );
}

function Care({ programs, data, title, eyebrow }: {programs: Program[];data:SiteData;title:string;eyebrow:string}) {
  return (
    <section id="care" className="section-target bg-card">
      <div className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div className="gsap-reveal mb-14 max-w-3xl md:mb-20">
          <p className="text-xs uppercase tracking-[.35em] text-primary">{eyebrow}</p>
          <h2 className="mt-5 font-display text-5xl md:text-7xl">{title}</h2>
        </div>

        {programs.length > 0 ? (
          // Alternating timeline: cards sit left, right, left, right... of a centre
          // line on desktop. On mobile the line and dots are hidden and the cards
          // stack as plain full-width cards.
          <div className="care-timeline relative grid gap-6 md:gap-16">
            <div aria-hidden="true" className="absolute inset-y-0 left-1/2 hidden w-0.5 -translate-x-1/2 rounded-full bg-foreground/20 md:block" />
            <div aria-hidden="true" className="care-rail-fill absolute inset-y-0 left-1/2 hidden w-0.5 -translate-x-1/2 rounded-full bg-foreground [transform:scaleY(0)] md:block" />
            {programs.map((program, index) => {
              const img = assetById(data, program.media_id);
              const onLeft = index % 2 === 0;
              return (
                <div key={program.id} className="care-item group/item relative md:grid md:grid-cols-[1fr_64px_1fr] md:items-start">
                  <span aria-hidden="true" className="care-dot relative z-10 hidden h-[18px] w-[18px] rounded-full border-2 border-foreground/25 bg-card shadow-[0_0_0_7px_var(--card)] transition-[background-color,border-color,transform] duration-500 group-[.is-in]/item:scale-110 group-[.is-in]/item:border-foreground group-[.is-in]/item:bg-foreground md:col-start-2 md:row-start-1 md:mt-[2.2rem] md:block md:justify-self-center">
                    <span className="care-dot-ring pointer-events-none absolute -inset-0.5 rounded-full border-2 border-foreground opacity-0" />
                  </span>
                  <span aria-hidden="true" className={`absolute top-[calc(2.2rem+8px)] hidden h-0.5 w-[23px] bg-foreground/20 transition-colors duration-700 group-[.is-in]/item:bg-foreground md:block ${onLeft ? 'left-[calc(50%-32px)]' : 'left-[calc(50%+9px)]'}`} />
                  <article className={`gsap-care-card group/card relative overflow-hidden rounded-2xl border border-border bg-background shadow-lg transition-[border-color,box-shadow] duration-500 hover:border-primary/50 hover:shadow-2xl md:row-start-1 ${onLeft ? 'md:col-start-1' : 'md:col-start-3'}`}>
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img src={img?.url || '/images/counsel.jpg'} alt={img?.alt_text || program.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.035]" />
                      <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-[0.68rem] uppercase tracking-widest text-white backdrop-blur">Programme {String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <div className="p-6">
                      <p className="text-xs uppercase tracking-[.18em] text-primary">{eyebrow}</p>
                      <h3 className="mt-3 font-display text-2xl leading-tight md:text-[1.7rem]">{program.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{program.description}</p>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-muted-foreground">Programme information will appear here soon.</p>
        )}
      </div>
    </section>
  );
}
