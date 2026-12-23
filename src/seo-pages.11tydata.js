// Métadonnées des pages SEO générées : title, description, fil d'Ariane, FAQ
// (schéma FAQPage), schéma Service et date de modification pour le sitemap.
export default {
  eleventyComputed: {
    title: (d) => d.seo.title,
    description: (d) => d.seo.description,
    fil: (d) => d.seo.fil,
    faq: (d) => d.seo.faq,
    slugUtm: (d) => d.seo.cta.slug,
    schemaExtra: (d) => (d.seo.schema ? [d.seo.schema] : []),
    lastmod: (d) => d.seo.lastmod,
    famille: (d) => d.seo.famille,
    simulateur: (d) => !!d.seo.sim,
    // Barème dans un fichier mis en cache, pas recopié dans des centaines de pages.
    baremeExterne: () => true,
  },
};
