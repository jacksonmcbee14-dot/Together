import type { ReactNode } from 'react';
import { useTheme } from './ThemeProvider';
import { asset } from './registry';
import { ParticleIcon } from './decor';

// The source artwork is used directly. Secondary screens use an illustrated sign with the
// same material, decorative motifs and lettering as their reference edition.
const fallback: Record<string,string> = {
  'record-store':'themes/record-store/album-rainbow.webp',
  'art-deco':'themes/art-deco/hero-emerald.webp',
};
export function ThemeScene({title,subtitle,right}:{title:string;subtitle?:string;right?:ReactNode}) {
  const {edition,family}=useTheme();
  const src=edition.hero?.src ?? fallback[edition.family];
  if(edition.family==='classic')return <header className="mb-4 flex items-center justify-between gap-3"><h1 className="display text-4xl">{title}</h1>{right}</header>;
  return <header className="theme-scene" data-family={family.id}>
    {src && <img className={`theme-scene-art ${edition.hero?.pixelated?'pixelated':''}`} src={asset(src)} alt="" decoding="async" style={{objectPosition:edition.hero?.focus??'50% 38%'}} />}
    <div className="theme-scene-shade"/>
    <div className="theme-scene-sign">
      <span className="theme-scene-symbol" aria-hidden="true"><ParticleIcon kind={family.particle} size={23}/></span>
      <h1>{title}</h1>
      {subtitle&&<p>{subtitle}</p>}
    </div>
    {right&&<div className="theme-scene-action">{right}</div>}
  </header>;
}
