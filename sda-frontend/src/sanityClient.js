import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';

export const SANITY_PROJECT_ID = import.meta.env.VITE_SANITY_PROJECT_ID || 'lyp82evs';
export const SANITY_DATASET = import.meta.env.VITE_SANITY_DATASET || 'production';

export const sanityClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: '2024-07-01',
  useCdn: false,
});

const builder = imageUrlBuilder(sanityClient);

export function urlFor(source) {
  return builder.image(source);
}

export async function fetchBlogPosts(limit) {
  const slice = typeof limit === 'number' ? `[0...${limit}]` : '';
  return sanityClient.fetch(
    `*[_type == "post" && defined(slug.current)] | order(publishedAt desc)${slice} {
      _id,
      title,
      "slug": slug.current,
      category,
      excerpt,
      publishedAt,
      mainImage
    }`
  );
}

export async function fetchAllBrands() {
  return sanityClient.fetch(
    `*[_type == "brand"] | order(order asc, _createdAt asc) {
      _id,
      name,
      logo
    }`
  );
}

export async function fetchBlogPost(slug) {
  return sanityClient.fetch(
    `*[_type == "post" && slug.current == $slug][0] {
      _id,
      title,
      "slug": slug.current,
      category,
      excerpt,
      publishedAt,
      mainImage,
      body
    }`,
    { slug }
  );
}

export async function fetchCatalogByCategory(category) {
  return sanityClient.fetch(
    `{
      "products": *[_type == "product" && category == $category] | order(order asc, _createdAt asc) {
        _id,
        name,
        description,
        image,
        "datasheetUrl": datasheet.asset->url
      },
      "brands": *[_type == "brand" && $category in categories] | order(order asc, _createdAt asc) {
        _id,
        name,
        detail,
        logo
      }
    }`,
    { category }
  );
}

export async function fetchSolutionPanel(panelType) {
  return sanityClient.fetch(
    `*[_type == "solutionPanel" && panelType == $panelType][0] {
      _id,
      title,
      description,
      image
    }`,
    { panelType }
  );
}

export async function fetchHeroSlides() {
  return sanityClient.fetch(
    `*[_type == "heroSlide"] | order(order asc, _createdAt asc) {
      _id,
      heading,
      caption,
      image
    }`
  );
}

export async function fetchCertificates() {
  return sanityClient.fetch(
    `*[_type == "certificate"] | order(order asc, _createdAt asc) {
      _id,
      title,
      issuer,
      validity,
      region,
      image,
      "pdfUrl": pdfFile.asset->url
    }`
  );
}
