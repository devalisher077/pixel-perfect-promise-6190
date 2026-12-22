import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, CalendarDays, MapPin, ExternalLink, Sparkles } from 'lucide-react';
import { useAtlas } from '@/components/atlas/context';
import { FestivalModel } from '@/components/atlas/festival-model';
import { festivals, assetUrl, headMeta } from '@/data/atlas';

export const Route = createFileRoute('/festivals/$festivalId')({
  head: ({ params }) => {
    const festival = festivals.find((item) => item.id === params.festivalId);
    return headMeta(festival?.name.kk ?? 'Мереке', festival?.short.kk ?? 'AlemFest cultural atlas');
  },
  component: FestivalPage,
});

type PhotoAttribution = {
  author?: string;
  source?: string;
  license?: string;
  licenseUrl?: string;
  modified?: boolean;
};

function PhotoCredit({ photo }: { photo: PhotoAttribution }) {
  const { t } = useAtlas();
  const author = photo.author ?? t('providedPhoto');
  const license = photo.license ?? t('photoLicenseUnknown');

  return (
    <>
      {t('imageCredit')}{' · '}
      {photo.source ? <a href={photo.source} target="_blank" rel="noreferrer">{author}</a> : author}
      {' · '}
      {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{license}</a> : license}
      {photo.modified && <> · {t('imageChanged')}</>}
    </>
  );
}

function FestivalPage() {
  const { festivalId } = Route.useParams();
  const { t, lang } = useAtlas();
  const festival = festivals.find((item) => item.id === festivalId);

  if (!festival) {
    return (
      <main className="detail-page">
        <h1>{t('notFound')}</h1>
        <Link to="/" search={true}>{t('back')}</Link>
      </main>
    );
  }

  const { image, gallery } = festival;

  return (
    <main className="detail-page">
      <Link to="/" search={true} className="back-link"><ArrowLeft size={17}/>{t('back')}</Link>
      <p className="eyebrow">{t(festival.region)}</p>
      <h1>{festival.name[lang]}</h1>
      <p className="detail-subtitle">{festival.short[lang]}</p>

      <figure className={gallery?.length ? 'detail-photo detail-photo--uncropped' : 'detail-photo'}>
        <img
          src={assetUrl(image.path)}
          alt={image.alt[lang]}
          fetchPriority="high"
          width={image.width ?? 1100}
          height={image.height ?? 733}
        />
        <figcaption><PhotoCredit photo={image}/></figcaption>
      </figure>

      <div className="detail-content">
        <article>
          <p className="detail-description">{festival.description[lang]}</p>
          <h2><Sparkles size={23}/>{t('traditions')}</h2>
          <div className="tradition-list">
            {festival.traditions.map((tradition, index) => (
              <div key={index}>
                <span>0{index + 1}</span>
                <p>{tradition[lang]}</p>
              </div>
            ))}
          </div>
          <h2>{t('sources')}</h2>
          <div className="source-list">
            {festival.sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                {source.name}<ExternalLink size={16}/>
              </a>
            ))}
          </div>
        </article>
        <aside className="detail-facts">
          <div>
            <MapPin size={21}/>
            <h3>{t('where')}</h3>
            <p>{festival.place[lang]}</p>
          </div>
          <div>
            <CalendarDays size={21}/>
            <h3>{t('when')}</h3>
            <strong>{festival.date[lang]}</strong>
            <p>{festival.dateNote[lang]}</p>
          </div>
        </aside>
      </div>

      <FestivalModel key={festival.id} model={festival.model}/>

      {gallery && gallery.length > 0 && (
        <section className="festival-gallery" aria-labelledby="festival-gallery-title">
          <h2 id="festival-gallery-title">{t('gallery')}</h2>
          <div className="festival-gallery-grid">
            {gallery.map((photo) => (
              <figure key={photo.path}>
                <img src={assetUrl(photo.path)} alt={photo.alt[lang]} width={photo.width} height={photo.height} loading="lazy"/>
                <figcaption>
                  {photo.alt[lang]}
                  {photo.author && <small><PhotoCredit photo={photo}/></small>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
