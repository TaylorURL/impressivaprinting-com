// Ids are public URLs (/products/<id>), quote records and photo names, so they never change.
const SHIRT_PLACEMENTS = ['Left Chest', 'Full Front', 'Full Back', 'Sleeve', 'Neck Tag'];

export const SERVICES = [
  {
    id: 'screen-printing',
    name: 'Screen Printing',
    blurb: 'Bold ink prints for shirts, merch and events.',
    alt: 'Rincon Classics Garage design printed on a black shirt',
    intro:
      'Screen printing puts ink straight into the fabric, so colors stay strong and the print feels like part of the shirt. It suits larger runs of the same design.',
    uses: ['Company and crew shirts', 'Merch and giveaways', 'Teams, schools and events'],
    options: [
      'One color or full color',
      'Front, back, sleeve and chest prints',
      'Printed neck tags',
    ],
    placements: SHIRT_PLACEMENTS,
    garment: true,
    seoTitle: 'Screen Printing in Pasadena & Houston, TX',
    seoDescription:
      'Custom screen printing in Pasadena, TX for company shirts, merch, teams and events across Houston. Send your design and get a free quote.',
  },
  {
    id: 'embroidery',
    name: 'Embroidery',
    blurb: 'Stitched logos for polos, jackets and work shirts.',
    alt: 'Red semi truck being stitched on an embroidery machine',
    intro:
      'Your logo is stitched in thread on our own multi-needle machine. Embroidery holds up to daily wear and gives polos, jackets and work shirts a clean, professional look.',
    uses: ['Polos and work shirts', 'Jackets and hoodies', 'Hats and bags'],
    options: ['Left chest logos', 'Full back embroidery', 'Names and titles'],
    placements: ['Left Chest', 'Right Chest', 'Full Back', 'Sleeve'],
    garment: true,
    seoTitle: 'Custom Embroidery in Pasadena & Houston, TX',
    seoDescription:
      'Custom embroidery in Pasadena, TX for polos, jackets, work shirts and hats. Logos stitched in our own shop for Houston area businesses.',
  },
  {
    id: 'custom-hats',
    name: 'Custom Hats',
    blurb: 'Snapbacks, truckers and caps with your logo.',
    alt: 'Red and white snapback hat embroidered for Texas Choice Home Finance',
    intro:
      'Pick a hat from the wall in our shop and we stitch your logo on it. Snapbacks, trucker hats and caps come in many color combinations.',
    uses: ['Company hats', 'Bands, clubs and crews', 'Gifts and giveaways'],
    options: ['Front, side and back embroidery', 'Many hat styles and colors', 'Matching shirts'],
    placements: ['Front', 'Left Side', 'Right Side', 'Back'],
    garment: true,
    seoTitle: 'Custom Embroidered Hats in Pasadena & Houston',
    seoDescription:
      'Custom embroidered hats in Pasadena, TX. Snapbacks, truckers and caps stitched with your logo for Houston businesses, bands, clubs and crews.',
  },
  {
    id: 'shirts-hoodies',
    name: 'Custom Shirts & Hoodies',
    blurb: 'Your design on tees, long sleeves and hoodies.',
    alt: 'Black shirt with a Trampa Tendida map design printed on the back',
    intro:
      'Bring a finished design or just an idea. We print it on shirts and hoodies by screen print or direct-to-garment, which prints right onto the fabric with no minimum order.',
    uses: ['Brands and merch', 'Family events and reunions', 'Car and truck clubs'],
    options: [
      'Screen print or direct-to-garment',
      'No minimum on direct-to-garment',
      'Design help',
    ],
    placements: SHIRT_PLACEMENTS,
    garment: true,
    seoTitle: 'Custom Shirts & Hoodies in Pasadena, TX',
    seoDescription:
      'Custom shirts and hoodies printed in Pasadena, TX for brands, events and clubs in Houston. No minimum on direct-to-garment. Free quotes.',
  },
  {
    id: 'company-uniforms',
    name: 'Company Uniforms',
    blurb: 'Matching shirts, hats and jackets for your crew.',
    alt: 'Matching front and back shop shirts printed for El Chapulin Auto',
    intro:
      'Give your crew one clear look. We print or embroider your logo on shirts, polos, hats and jackets, and mix sizes in the same order so everyone is covered.',
    uses: ['Auto shops and contractors', 'Restaurants and retail', 'Trucking and landscaping'],
    options: [
      'Print and embroidery together',
      'Mixed sizes in one order',
      'Front, back and sleeve logos',
    ],
    placements: ['Left Chest', 'Right Chest', 'Full Back', 'Sleeve', 'Hat Front'],
    garment: true,
    seoTitle: 'Company Uniforms in Pasadena & Houston, TX',
    seoDescription:
      'Company uniforms printed and embroidered in Pasadena, TX. Matching shirts, polos, hats and jackets for Houston area crews. Get a free quote.',
  },
  {
    id: 'vehicle-wraps',
    name: 'Vehicle Wraps & Graphics',
    blurb: 'Logos, lettering and wraps for trucks, vans and cars.',
    alt: 'Large-format printer in the Pasadena shop printing vinyl graphics',
    intro:
      'Put your name, number and services on the truck you already drive. Graphics are designed and printed in our shop on a large-format Roland printer.',
    uses: ['Work trucks and vans', 'Trailers', 'Show trucks and cars'],
    options: ['Lettering and logos', 'Sized to your vehicle', 'Design help'],
    placements: ['Doors', 'Sides', 'Rear', 'Hood', 'Full Vehicle'],
    seoTitle: 'Vehicle Wraps & Graphics in Pasadena, TX',
    seoDescription:
      'Vehicle wraps, lettering and truck graphics in Pasadena, TX for businesses across Houston. Designed and printed in our shop. Free quotes.',
  },
  {
    id: 'stickers-decals',
    name: 'Stickers & Decals',
    blurb: 'Cut-to-shape stickers in any design.',
    alt: 'Sheet of Impressiva Printing stickers fresh off the printer',
    intro:
      'Turn your logo or artwork into stickers people keep. We design, print and cut them to shape for toolboxes, windows, laptops and packaging.',
    uses: ['Brand giveaways', 'Toolboxes and hard hats', 'Windows and packaging'],
    options: ['Cut to the shape of your art', 'Any size', 'Design help'],
    placements: [],
    seoTitle: 'Custom Stickers & Decals in Pasadena, TX',
    seoDescription:
      'Custom stickers and decals printed and cut to shape in Pasadena, TX. Logos, trucks and artwork for Houston brands and clubs. Free quotes.',
  },
  {
    id: 'banners-signs',
    name: 'Banners & Signs',
    blurb: 'Banners, backdrops and signs that get noticed.',
    alt: 'Printed logo backdrop banner behind a finished shirt and hat order',
    intro:
      'From a logo backdrop for your booth to a sign for your counter, we print banners and signs to the size you need. Tell us where it will hang and we help you size it.',
    uses: ['Grand openings and sales', 'Event booths and backdrops', 'Storefronts and offices'],
    options: ['Custom sizes', 'Logo backdrops', 'Design help'],
    placements: ['Indoor', 'Outdoor'],
    seoTitle: 'Banners & Signs in Pasadena & Houston, TX',
    seoDescription:
      'Custom banners, logo backdrops and business signs printed in Pasadena, TX for Houston storefronts, events and booths. Get a free quote.',
  },
  {
    id: 'window-graphics',
    name: 'Window Graphics',
    blurb: 'Turn storefront glass into advertising.',
    alt: 'Compa M storefront door and windows covered in printed graphics',
    intro:
      'Cover the glass with your logo, hours or a full printed scene. We designed and printed the storefront wrap for the El Compa M store, and yours starts the same way.',
    uses: ['Storefronts', 'Offices and salons', 'Restaurants'],
    options: ['Full window wraps', 'Logos, hours and lettering', 'Door graphics'],
    placements: ['Door', 'Windows', 'Full Storefront'],
    seoTitle: 'Window Graphics & Wraps in Pasadena, TX',
    seoDescription:
      'Storefront window graphics and window wraps printed in Pasadena, TX. Logos, hours and full-glass designs for Houston businesses. Free quotes.',
  },
  {
    id: 'cups-engraving',
    name: 'Custom Cups & Engraving',
    blurb: 'Tumblers engraved with a logo or a name.',
    alt: 'Pink stainless tumbler laser engraved with the Compa M crest',
    intro:
      'Laser engraving marks the cup itself, so there is no print to peel. Add a logo for your company or a name for a gift.',
    uses: ['Employee and client gifts', 'Weddings and birthdays', 'Merch'],
    options: ['Tumblers in several colors', 'Logos and names', 'Engraved card holders'],
    placements: ['One Side', 'Both Sides'],
    seoTitle: 'Custom Cups & Laser Engraving in Pasadena, TX',
    seoDescription:
      'Custom engraved cups and tumblers in Pasadena, TX. Laser engraved logos and names for Houston company gifts, weddings and merch. Free quotes.',
  },
  {
    id: 'cards-flyers',
    name: 'Business Cards & Flyers',
    blurb: 'Printed pieces that match your brand.',
    alt: 'Impressiva Printing flyer with shirt designs and contact details',
    intro:
      'Hand people something with your name on it. We design and print business cards and flyers that match your shirts, signs and trucks.',
    uses: ['New businesses', 'Sales calls and job sites', 'Events and promotions'],
    options: ['Design from scratch', 'One or two sides', 'Matched to your logo colors'],
    placements: ['One Side', 'Two Sides'],
    seoTitle: 'Business Cards & Flyers in Pasadena, TX',
    seoDescription:
      'Business cards and flyers designed and printed in Pasadena, TX for Houston area businesses. Matched to your logo and shirts. Free quotes.',
  },
];

export const serviceById = (id) => SERVICES.find((service) => service.id === id) || null;

export const serviceName = (id) => serviceById(id)?.name || 'Not sure yet';

export const serviceImage = (id) => `/services/${id}`;
