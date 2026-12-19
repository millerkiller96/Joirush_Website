import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPageClient } from "@/components/ProductPageClient";
import {
  getDisplayName,
  formatPrice,
  getProduct,
  getRelatedProducts,
  products,
} from "@/data/products";
import { site } from "@/data/site";
import { siteUrl, getAbsoluteUrl, getImageUrl, offerShippingDetails, offerReturnPolicy } from "@/lib/seo";
import { getProductGallery } from "@/data/product-galleries";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Piece not found" };

  const productUrl = getAbsoluteUrl(`/product/${product.slug}/`);
  const imageUrl = getImageUrl(product.image);

  // Keep titles short enough to show in full on search results: names that already
  // carry a subtitle stand alone, shorter names get a brief handmade cookie art suffix.
  const baseName = product.name.replace(/\s*\|\s*JOIRUSH$/, "");
  const seoTitle = product.seoTitle
    ? { absolute: product.seoTitle }
    : product.name.includes("|")
    ? { absolute: product.name }
    : `${product.name} | Handmade Cookie Art`;

  const seoDescription = product.metaDescription
    ? `${product.metaDescription} ${formatPrice(product.price)} with free U.S. shipping.`
    : `${product.tagline} Handmade spray foam cookie wall art by cookie artist Erynn. ${formatPrice(product.price)} with free U.S. shipping.`;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: [
      "jumbo cookie wall art",
      "cookie art",
      "sugar cookie art",
      "cookie artist",
      "art cookies",
      "cookie canvas",
      product.name.toLowerCase(),
      "faux food wall art",
      "handmade cookie wall art Florida",
      product.category === "candy" ? "candy cookie art" : "chocolate chip cookie art",
    ],
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title: `${baseName} | Cookie Art by ${site.name}`,
      description: product.metaDescription
        ? seoDescription
        : `${product.tagline} Handmade ${product.size} sugar cookie wall sculpture by cookie artist Erynn. ${formatPrice(product.price)} with free U.S. shipping.`,
      type: "website",
      url: productUrl,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `Cookie art: ${product.shortName} sugar cookie wall sculpture by cookie artist Erynn`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${baseName} | Cookie Art by ${site.name}`,
      description: product.metaDescription
        ? seoDescription
        : `${product.tagline} ${formatPrice(product.price)} with free U.S. shipping.`,
      images: [imageUrl],
    },
  };
}

function ProductJsonLd({ product }: { product: NonNullable<ReturnType<typeof getProduct>> }) {
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: getDisplayName(product),
    description: product.description || product.metaDescription || product.tagline,
    sku: product.slug,
    image: getProductGallery(product.slug, product.image).map((image) => getImageUrl(image.src)),
    brand: {
      "@type": "Brand",
      name: site.name,
    },
    category:
      product.slug === "cookie-ice-cream-sandwich"
        ? "3D Dessert Wall Art Sculpture"
        : "Cookie Art",
    additionalProperty: [
      { "@type": "PropertyValue", name: "Art Type", value: "Sugar Cookie Wall Sculpture" },
      { "@type": "PropertyValue", name: "Artist", value: "Erynn" },
      { "@type": "PropertyValue", name: "Style", value: "Faux Food Wall Art" },
      { "@type": "PropertyValue", name: "Weight", value: "2 to 4 lbs" },
      ...(product.slug === "cookie-ice-cream-sandwich"
        ? [{ "@type": "PropertyValue", name: "Decor Style", value: "Fake Food Wall Decor" }]
        : []),
    ],
    offers: {
      "@type": "Offer",
      // The offer points at the canonical product page; checkout links stay on the buttons.
      url: getAbsoluteUrl(`/product/${product.slug}/`),
      priceCurrency: "USD",
      price: product.price,
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: site.name,
      },
      shippingDetails: offerShippingDetails,
      hasMerchantReturnPolicy: offerReturnPolicy,
    },
    // No aggregateRating: shop wide Etsy totals are not reviews of this product,
    // and republished Etsy reviews are self serving for Google review snippets.
    material: product.materials,
    size: product.size,
    manufacturer: {
      "@type": "Organization",
      name: site.name,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Daytona Beach",
        addressRegion: "FL",
        addressCountry: "US",
      },
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: product.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Cookies",
        item: getAbsoluteUrl("/catalogue/"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.shortName,
        item: getAbsoluteUrl(`/product/${product.slug}/`),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
    </>
  );
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const related = getRelatedProducts(product.slug);

  return (
    <>
      <ProductJsonLd product={product} />
      <ProductPageClient product={product} related={related} />
    </>
  );
}
