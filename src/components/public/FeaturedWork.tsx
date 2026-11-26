import { Link } from 'react-router-dom';
import { useSiteData } from '../../lib/siteData';
import ItemCard from './ItemCard';
import Section from './Section';

/** Featured + published items only, so the home page stays curated. */
export default function FeaturedWork() {
  const { config, items, loading } = useSiteData();
  const { featuredSection } = config;

  const featured = items
    .filter((i) => i.featured && i.status === 'published')
    .sort((a, b) => b.year - a.year)
    .slice(0, Math.max(1, featuredSection.limit || 5));

  const [lead, ...rest] = featured;

  return (
    <Section
      id="work"
      eyebrow={featuredSection.eyebrow}
      title={featuredSection.title}
      intro={featuredSection.intro}
      aside={
        <Link to="/archive" className="btn-outline">
          Full archive · {items.length} <span aria-hidden>→</span>
        </Link>
      }
    >
      {loading && !featured.length ? (
        <div className="grid gap-8 md:grid-cols-2">
          {[0, 1].map((k) => (
            <div key={k} className="aspect-[16/10] animate-pulse rounded-2xl bg-ink/5" />
          ))}
        </div>
      ) : !lead ? (
        <p className="text-muted">No featured work yet — mark items as Featured in the admin dashboard.</p>
      ) : (
        <div className="grid gap-x-8 gap-y-14 lg:grid-cols-12">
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
    </Section>
  );
}
