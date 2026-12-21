import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, Globe2 } from 'lucide-react';
import { useAtlas } from '@/components/atlas/context';
import { headMeta, festivals } from '@/data/atlas';
export const Route=createFileRoute('/about')({head:()=>headMeta('AlemFest туралы','AlemFest — мәдениеттерді жақындастыратын білім беру атласы.'),component:About});
function About(){const {t}=useAtlas();return <main className="about-page"><Link to="/" search={p=>p} className="back-link"><ArrowLeft size={17}/>{t('back')}</Link><div className="about-icon"><Globe2 size={48}/></div><p className="eyebrow">AlemFest</p><h1>{t('about')}</h1><p>{t('aboutText')}</p><h2>{t('sources')}</h2><div className="source-list">{Array.from(new Map(festivals.flatMap(f=>f.sources).map(s=>[s.url,s])).values()).map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a>)}</div></main>;}
