/** GROQ projections that map Sanity documents to the website's content types. */
const image = `{ "src": asset->url, "alt": coalesce(alt, ""), "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, "illustrative": coalesce(illustrative, false) }`;

export const GROQ = {
  products: `*[_type == "product" && published == true]{
    "id": _id, "slug": slug.current, name, category, shortDescription, description, benefit,
    "images": images[]${image},
    "videoUrl": video.asset->url,
    material, printType, widthsMm, rollLengthsM, tapeColours, printColours, maxPrintColours,
    applications, customisation, moq, leadTime,
    "relatedWork": relatedWork[]->slug.current,
    "relatedProducts": relatedProducts[]->_id,
    designerPreset, featured, published, "isDemo": coalesce(isDemo, false), "order": coalesce(order, 100)
  }`,
  work: `*[_type == "work" && published == true && archived != true]{
    ref, "slug": lower(ref), title, brand, summary,
    "images": images[]${image},
    "videoUrl": video.asset->url,
    "productId": product->_id, category, industry, tapeColour, printColour, printConfig, material, widthMm,
    "relatedProducts": relatedProducts[]->_id,
    featured, published, publishingApproved, "isDemo": coalesce(isDemo, false), "order": coalesce(order, 100)
  }`,
  faqs: `*[_type == "faq"]{ "id": _id, question, answer, "order": coalesce(order, 100) }`,
  business: `*[_type == "businessSettings"][0]{
    name, tagline, description, whatsappNumber, phoneNumber, email, address, hours, mapsUrl, gstin,
    "social": coalesce(social, []), "logoUrl": logo.asset->url
  }`,
  home: `*[_type == "homePage"][0]{
    heroEyebrow, heroTitle, heroBody, heroNote, steps, capabilities,
    "industries": industries[]{ title, body, "image": image${image} },
    "production": production[]{ title, body, "image": image${image}, "videoUrl": video.asset->url },
    "testimonials": testimonials[verified == true]{ name, business, quote, product, rating, verified, "photo": photo${image} }
  }`,
};
