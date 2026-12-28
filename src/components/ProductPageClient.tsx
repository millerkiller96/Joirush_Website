"use client";

import Link from "next/link";
import { ProductBuyButtons } from "@/components/ProductBuyButtons";
import { EtsyReviewsHub } from "@/components/EtsyReviewsHub";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { getProductGallery } from "@/data/product-galleries";
import {
  getDisplayName,
  formatPrice,
  calculateSavings,
  type Product,
} from "@/data/products";
import { site, reviews } from "@/data/site";
import Buy4Banner from "@/components/Buy4Banner";
import { ReviewStars } from "@/components/ReviewStars";
import { etsyCookieReviews, getEtsyCookieReviewAverage } from "@/data/etsy-cookie-reviews";

const reviewTotal = etsyCookieReviews.length;
const reviewAverage = getEtsyCookieReviewAverage().toFixed(1);

type ProductPageClientProps = {
  product: Product;
  related: Product[];
};

function getRelevantReviews() {
  return reviews.filter(
    (r) =>
      r.piece.toLowerCase().includes("cookie") ||
      r.piece.toLowerCase().includes("wall")
  );
}

// Two decorating guides per product, matched to the piece's style.
const styleGuideLinks: Record<Product["category"], { href: string; label: string }[]> = {
  classic: [
    { href: "/kitchen-wall-art/", label: "Kitchen wall art ideas: where to hang it" },
    { href: "/blog/dopamine-decor-ideas/", label: "Dopamine decor ideas for every room" },
  ],
  candy: [
    { href: "/colorful-wall-art/", label: "Colorful wall art and how to style it" },
    { href: "/blog/dopamine-decor-ideas/", label: "Dopamine decor ideas for every room" },
  ],
  statement: [
    { href: "/blog/maximalist-decor-ideas/", label: "Maximalist decor ideas for big walls" },
    { href: "/blog/whimsical-kitsch-decor-ideas/", label: "Whimsical and kitsch decor ideas" },
  ],
  seasonal: [
    { href: "/blog/christmas-cookie-wall-art-vs-prints/", label: "Christmas cookie wall art vs holiday prints" },
    { href: "/colorful-wall-art/", label: "Colorful wall art and how to style it" },
  ],
};

// Extra guide for specific pieces that have their own story post.
const productGuideLinks: Record<string, { href: string; label: string }[]> = {
  "jumbo-chocolate-chip-cookie": [
    {
      href: "/blog/chocolate-chip-cookie-wall-art-joirush-classic/",
      label: "The story behind the classic chocolate chip cookie",
    },
  ],
  "hot-pink-mm-cookie": [
    {
      href: "/pink-wall-art/",
      label: "Shop pink cookie wall art",
    },
    {
      href: "/blog/pink-kitchen-coquette-room-decor-cookie-wall-art/",
      label: "Pink kitchen and coquette room ideas",
    },
  ],
};

function FAQAccordion({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <div className="mt-16 border-t border-chocolate/10 pt-12">
      <h2 className="font-display text-3xl text-chocolate">Frequently Asked Questions</h2>
      <div className="mt-6 space-y-4">
        {faqs.map((faq, index) => (
          <details
            key={index}
            className="group rounded-xl border border-chocolate/10 bg-cream/50"
          >
            <summary className="flex cursor-pointer items-center justify-between p-4 font-medium text-chocolate">
              {faq.question}
              <span className="ml-4 text-pink transition-transform group-open:rotate-180">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M5 7.5L10 12.5L15 7.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </summary>
            <div className="px-4 pb-4 text-chocolate-mid">{faq.answer}</div>
          </details>
        ))}
      </div>
    </div>
  );
}

export function ProductPageClient({ product, related }: ProductPageClientProps) {
  const { savings, percent } = calculateSavings(product.price, product.compareAtPrice);
  const relevantReviews = getRelevantReviews().slice(0, 2);
  const productReviewCount = etsyCookieReviews.filter((r) => r.productSlug === product.slug).length;
  const galleryImages = getProductGallery(product.slug, product.image);
  // Alt text uses the name before any " | " qualifier, e.g. "Jumbo M&M Cookie Wall Art".
  const galleryName = getDisplayName(product);

  const upsellProduct = {
    slug: product.slug,
    name: product.name,
    shortName: product.shortName,
    image: product.image,
    price: product.price,
    etsyUrl: product.etsyUrl,
    stripeUrl: product.stripeUrl,
    stripeUpsellUrl: product.stripeUpsellUrl,
    upsellPairPrice: product.upsellPairPrice,
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 py-12 pb-28 md:px-8 md:py-16 md:pb-32">
        <nav aria-label="Breadcrumb" className="text-sm text-chocolate-soft">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-pink">
                Home
              </Link>
            </li>
            <li>/</li>
            <li>
              <Link href="/catalogue/" className="hover:text-pink">
                Cookies
              </Link>
            </li>
            <li>/</li>
            <li className="text-chocolate">{product.shortName}</li>
          </ol>
        </nav>

        <div className="product-layout mt-6 grid items-start gap-10">
          <ProductGallery images={galleryImages} name={galleryName} />

          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-pink">
              Looks good enough to eat
            </p>

            <h1 className="mt-3 font-display text-4xl text-chocolate md:text-5xl">
              {galleryName}
            </h1>

            <Link
              href={productReviewCount > 0 ? `/reviews/#${product.slug}` : "/reviews/"}
              data-product-rating
              className="group mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-hot"
              aria-label={`Rated ${reviewAverage} out of 5 from ${reviewTotal} Etsy reviews. Read the reviews`}
            >
              <span className="flex items-center gap-1.5">
                <ReviewStars rating={Number(reviewAverage)} className="h-5 w-5" />
                <span className="font-semibold text-chocolate">{reviewAverage}</span>
              </span>
              <span className="text-sm font-semibold text-chocolate underline decoration-caramel/50 underline-offset-4 group-hover:decoration-pink-hot">
                {reviewTotal} Etsy reviews
                {productReviewCount > 0 && `, ${productReviewCount} for this cookie`}
              </span>
              <span className="text-sm text-chocolate-soft">
                {site.stats.sales}+ sold, {site.stats.years} years on Etsy
              </span>
            </Link>

            <div className="mt-5">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-success-dark">
                  {formatPrice(product.price)}
                </span>
                <span className="text-xl font-semibold text-red-700 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              </div>
              <p className="mt-1 inline-block rounded-full bg-success/10 px-3 py-1 text-sm font-semibold text-success-dark">
                Save {formatPrice(savings)} ({percent}% off)
              </p>
            </div>

            {relevantReviews.length > 0 && (
            <div className="mt-5 rounded-2xl bg-cream-deep/60 p-4">
                <div className="space-y-3">
                  {relevantReviews.map((review, idx) => (
                    <blockquote key={idx} className="border-l-2 border-caramel/30 pl-3 text-sm italic text-chocolate-mid">
                      "{review.quote.length > 120 ? review.quote.slice(0, 120) + "..." : review.quote}"
                      <footer className="mt-1 text-sm font-medium not-italic text-chocolate-soft">
                        {review.name}
                      </footer>
                    </blockquote>
                  ))}
                </div>
            </div>
            )}

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 text-base text-chocolate">
              <span className="flex items-center gap-2 font-semibold">
                <svg className="h-5 w-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Ships in {site.shippingTime}
              </span>
              <span className="flex items-center gap-2 font-semibold">
                <svg className="h-5 w-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Free U.S. shipping
              </span>
              <span className="flex items-center gap-2 font-semibold">
                <svg className="h-5 w-5 text-caramel" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Ships from {site.shipsFrom}
              </span>
              <span className="flex items-center gap-2 font-semibold">
                <svg className="h-5 w-5 text-pink" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
                {product.materials}
              </span>
              <span className="flex items-center gap-2 font-semibold">
                <svg className="h-5 w-5 text-chocolate-soft" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
                {product.size}
              </span>
            </div>

            <Buy4Banner className="mt-6" />

            <ProductBuyButtons product={upsellProduct} />

            <div className="mt-8">
              <p className="text-lg leading-relaxed text-chocolate-mid">{product.description}</p>
              {product.slug === "cookie-ice-cream-sandwich" && (
                <p className="mt-4 text-lg leading-relaxed text-chocolate-mid">
                  This 20 by 20 inch sculpture is handmade{" "}
                  <Link href="/dessert-wall-art/" className="font-medium text-pink hover:underline">
                    dessert wall art
                  </Link>{" "}
                  and{" "}
                  <Link href="/faux-food-wall-art/" className="font-medium text-pink hover:underline">
                    fake food wall decor
                  </Link>{" "}
                  that never melts.
                </p>
              )}
              {product.slug === "hot-pink-mm-cookie" && (
                <p className="mt-4 text-lg leading-relaxed text-chocolate-mid">
                  See more{" "}
                  <Link href="/pink-wall-art/" className="font-medium text-pink hover:underline">
                    pink cookie wall art
                  </Link>
                  , or read ideas for a{" "}
                  <Link
                    href="/blog/pink-kitchen-coquette-room-decor-cookie-wall-art/"
                    className="font-medium text-pink hover:underline"
                  >
                    pink kitchen and coquette room
                  </Link>
                  .
                </p>
              )}
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-chocolate">Details</h3>
              <ul className="mt-3 space-y-2 text-chocolate-mid">
                {product.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2">
                    <svg className="mt-1 h-4 w-4 flex-shrink-0 text-success" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {detail}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 rounded-xl border border-chocolate/10 bg-cream/30 p-4">
              <h3 className="font-semibold text-chocolate">Learn More</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/blog/what-is-cookie-art-sugar-cookie-wall-sculptures-explained/" className="text-pink hover:underline">
                    What is cookie art? Sugar cookie wall sculptures explained →
                  </Link>
                </li>
                <li>
                  <Link href="/blog/jumbo-cookie-wall-art-size-guide/" className="text-pink hover:underline">
                    Size guide: how big is each cookie? →
                  </Link>
                </li>
                <li>
                  <Link href="/blog/how-to-hang-jumbo-cookie-wall-art/" className="text-pink hover:underline">
                    How to hang jumbo cookie wall art →
                  </Link>
                </li>
                <li>
                  <Link href="/blog/cookie-wall-art-for-home-collectors/" className="text-pink hover:underline">
                    Cookie wall art buying guide for collectors →
                  </Link>
                </li>
                <li>
                  <Link href="/blog/spray-foam-cookie-wall-art-how-theyre-made/" className="text-pink hover:underline">
                    How spray foam cookie sculptures are made →
                  </Link>
                </li>
                <li>
                  <Link href="/blog/cookie-canvas-vs-3d-cookie-wall-sculptures/" className="text-pink hover:underline">
                    Cookie canvas vs 3D wall sculptures →
                  </Link>
                </li>
                <li>
                  <Link href="/blog/faux-cookie-wall-decor-ready-made-vs-diy/" className="text-pink hover:underline">
                    Faux cookie wall decor: ready made vs DIY →
                  </Link>
                </li>
                {[...styleGuideLinks[product.category], ...(productGuideLinks[product.slug] ?? [])].map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-pink hover:underline">
                      {link.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-28 md:px-8 md:pb-32">
        <EtsyReviewsHub product={product.shortName} />

        <section className="mt-16">
          <h2 className="font-display text-3xl text-chocolate">Can&apos;t stop at just one?</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>

        <FAQAccordion faqs={product.faqs} />
      </div>
    </>
  );
}
