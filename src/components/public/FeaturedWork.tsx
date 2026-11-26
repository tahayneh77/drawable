import { Link } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import ItemCard from './ItemCard';

export default function FeaturedWork() {
  const { config, items, loading } = useSiteData();
  const { featuredSection } = config;

  const featured = items
    .filter((i) => i.featured && i.status === 'published')
    .sort((a, b) => b.year - a.year)
    .slice(0, Math.max(1, featuredSection.limit || 5));

  const [lead, ...rest] = featured;

  return (
    <section id="work" className="scroll-mt-20 border-b border-line">
      <div className="container-ed py-20 lg:py-28">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">{featuredSection.eyebrow}</p>
            <h2 className="display mt-4 text-balance text-3xl leading-[1.05] sm:text-5xl">{featuredSection.title}</h2>
            {featuredSection.intro && <p className="mt-5 text-pretty text-lg text-muted">{featuredSection.intro}</p>}
          </div>
          <Link to="/archive" className="btn-outline shrink-0">
            Full archive · {items.length}
            <span aria-hidden>→</span>
          </Link>
        </div>

        {loading && !featured.length ? (
          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {[0, 1].map((k) => (
              <div key={k} className="aspect-[16/10] animate-pulse rounded-xl bg-ink/5" />
            ))}
          </div>
        ) : !lead ? (
          <p className="mt-14 text-muted">No featured work yet — mark items as Featured in the admin dashboard.</p>
        ) : (
          <div className="mt-14 grid gap-x-8 gap-y-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ItemCard item={lead} index={0} variant="large" />
            </div>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {rest.slice(0, 2).map((item, i) => (
                <ItemCard key={item.id} item={item} index={i + 1} />
              ))}
            </div>
            {rest.length > 2 && (
              <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:col-span-12 lg:grid-cols-3">
                {rest.slice(2).map((item, i) => (
                  <ItemCard key={item.id} item={item} index={i + 3} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
