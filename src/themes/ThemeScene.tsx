import type { ReactNode } from 'react';
import { useTheme } from './ThemeProvider';
import { asset } from './registry';
import { ParticleIcon } from './decor';

// The source artwork is used directly. Secondary screens use an illustrated sign with the
// same material, decorative motifs and lettering as their reference edition.
// Route-specific reference motifs for the detailed environments.
const sceneArt: Record<string,Record<string,string>> = {
  'sb-sunset': { memories:'themes/scrapbook/hero-full.jpg' },
  'rs-golden': { default:'themes/record-store/album-sunset.jpg' },
  'np-alpine': { weekly:'themes/national-park/campfire.jpg' },
  'ir-dolce': { weekly:'themes/italian-riviera/postcard.jpg', groceries:'themes/italian-riviera/poster.jpg' },
  'us-route66': { chores:'themes/americana/diner.jpg', groceries:'themes/americana/diner.jpg', weekly:'themes/americana/road-car.jpg' },
  'sa-mission': { default:'themes/space-age/hero-cosmic.jpg' },
};
const fallback: Record<string,string> = {
  'record-store':'themes/record-store/album-sunset.jpg',
  'art-deco':'themes/art-deco/hero-emerald.jpg',
};
export function ThemeScene({title,subtitle,right}:{title:string;subtitle?:string;right?:ReactNode}) {
  const {edition,family}=useTheme();
  const route = location.hash.replace(/^#\/?/, "").split("/")[0];
  const art=sceneArt[edition.id];
  const src=art?.[route] ?? art?.default ?? edition.hero?.src ?? fallback[edition.family];
  if(edition.family==='classic')return <header className="mb-4 flex items-center justify-between gap-3"><h1 className="display text-4xl">{title}</h1>{right}</header>;
  return <header className="theme-scene" data-family={family.id}>
    {src && <img className={`theme-scene-art ${edition.hero?.pixelated?'pixelated':''}`} src={asset(src)} alt="" decoding="async" style={{objectPosition:edition.hero?.focus??'50% 64%'}} />}
    <div className="theme-scene-shade"/>
    <div className="theme-scene-sign">
      <span className="theme-scene-symbol" aria-hidden="true"><ParticleIcon kind={family.particle} size={23}/></span>
      <h1>{title}</h1>
      {subtitle&&<p>{subtitle}</p>}
    </div>
    {right&&<div className="theme-scene-action">{right}</div>}
  </header>;
}
