// Verbatim lines from official pages. Each text must appear in the cached copy of
// its source (research/raw), which tests/unit/data.test.ts enforces.
const q = (src, text) => ({ src, text });

export const Q = {
  // APHIS meat, poultry, seafood
  meatAffected: q('aphis_meat', 'USDA does not allow travelers to bring back most cattle, swine, sheep or goat meat or meat products from countries affected with certain serious livestock diseases'),
  meatCanned: q('aphis_meat', 'Travelers may bring back boneless meat in commercially packaged, labeled, and contained in unopened hermetically sealed containers or packages that are cooked by a commercial method after such packing to produce articles that are shelf-stable without refrigeration.'),
  poultryAffected: q('aphis_meat', 'USDA does not allow travelers to bring back most poultry meat or poultry meat products from countries affected with certain serious poultry diseases'),
  poultryPackaged: q('aphis_meat', 'Commercially packaged and labeled, cooked, shelf-stable poultry items from affected countries that are in unopened packages are allowed.'),
  poultryCooked: q('aphis_meat', 'Items that do not appear “thoroughly cooked throughout” will not be allowed without special certification and an import permit.'),
  seafood: q('aphis_meat', 'APHIS does not regulate the importation of most seafood items.'),
  seafoodBreaded: q('aphis_meat', 'We only regulate breaded seafood products, and only if the breading contains animal-origin ingredients (milk, eggs).'),

  // APHIS dairy and eggs
  dairyFmd: q('aphis_dairy', 'Most milk and dairy items from countries with foot-and-mouth disease (FMD) are not allowed.'),
  dairyInfant: q('aphis_dairy', 'Liquid milk and milk products for infants or small children are allowed in small quantities (enough for several days’ use)'),
  dairyPowder: q('aphis_dairy', 'Products containing powdered or dry milk (baby/infant formula, baking mixes, soup mixes, drink mixes) are allowed in small quantities, if they are properly labeled.'),
  dairyFinished: q('aphis_dairy', 'Commercially packaged and labeled, cooked, shelf-stable, fully finished food items in unopened packages are allowed.'),
  cheese: q('aphis_dairy', 'Solid hard or soft cheeses (as long as the cheese does not contain meat or pour like a liquid such as ricotta or cottage cheese)'),
  butter: q('aphis_dairy', 'Certain items may enter from any country.'),
  eggAffected: q('aphis_dairy', 'USDA does not allow travelers to bring back most eggs or egg products from countries affected with certain serious poultry diseases'),
  eggFinished: q('aphis_dairy', 'Commercially packaged and labeled, cooked, shelf-stable, fully finished food items from affected countries that are in unopened packages are allowed.'),
  eggCooked: q('aphis_dairy', 'Cooked eggs or egg products from affected countries will be inspected by U.S. Customs and Border Protection (CBP). Items appearing to be “thoroughly cooked throughout” will be allowed entry.'),
  eggFreshOnlyFree: q('aphis_dairy', 'Travelers may bring back fresh or preserved eggs from countries without these diseases'),
  moonPlain: q('aphis_dairy', 'Moon cakes that do not contain meat, egg, or egg yolk may enter.'),
  moonEggOk: q('aphis_dairy', 'Moon cakes containing egg or egg yolk that appear “thoroughly cooked throughout” are allowed.'),
  moonEggNo: q('aphis_dairy', 'Moon cakes containing egg or egg yolk that do not appear “thoroughly cooked throughout” are not allowed.'),
  moonMeat: q('aphis_dairy', 'Moon cakes that contain meat are not allowed.'),

  // APHIS coffee, tea, honey, nuts, spices
  tea: q('aphis_tea', 'Travelers are permitted to bring without restriction any quantity of products composed solely of tea leaves (Camellia sinensis: includes black tea, green tea, oolong, dark tea, white tea, yellow tea).'),
  herbalCitrus: q('aphis_tea', 'Herbal tea products containing citrus (Rutaceae) leaves, flowers, bark, roots, peel, or fruit are enterable if the product is commercially packaged and ready to be boiled, steeped, or microwaved in liquid, or if package is labelled as having undergone required heat treatment. Otherwise, entry is prohibited.'),
  herbalGinseng: q('aphis_tea', 'Herbal tea products containing ginseng or goldenseal are permitted, subject to inspection, if commercially packaged and ready to be boiled, steeped, or microwaved in liquid.'),
  dodder: q('aphis_tea', 'Dodder (aka Semen cuscatae, Cuscuta chinensis, or tu si zi; Cuscuta japonica, or toshishi or tosaja) is permitted in herbal tea products if contained in individual, ready-to-steep tea bags and dodder is processed sufficiently for seed color to be gray.'),
  prunusFlower: q('aphis_tea', 'Any product containing barberry (berberis) leaves or Prunus (apricot, cherry, peach plum, etc.) flowers is prohibited from entry.'),
  honey: q('aphis_tea', 'Generally, travelers can bring in comb honey, royal jelly, bee bread, or propolis if it is intended for personal consumption.'),
  nuts: q('aphis_tea', 'Nuts are allowed entry if they have been boiled, cooked, ground, oven dried, pureed, roasted, or steamed.'),
  nutsRaw: q('aphis_tea', 'For guidance on whether certain nuts prepared in other ways (for instance, raw, blanched, or in shells/husks) may enter and under which conditions, please contact USDA’s Plant Import Information Line'),
  spices: q('aphis_tea', 'Most dried spices can be imported except for orange, lemon, lime, and other citrus leaves and seeds, and many vegetable and fruit seeds.'),
  coffeeRoasted: q('aphis_tea', 'Roasted Coffee: Travelers are permitted to bring unlimited quantities of roasted coffee in their luggage without restriction through any U.S. port of entry.'),

  // APHIS fruits and vegetables
  fresh: q('aphis_fv', 'Almost all fresh fruits and vegetables (whole or cut) are prohibited from entering the United States because of the potential pest and disease risks to American agriculture.'),
  frozen: q('aphis_fv', 'almost all frozen fruits and vegetables are prohibited from entering the United States because some pests and diseases can survive very cold temperatures.'),
  canned: q('aphis_fv', 'Travelers may bring commercially canned fruits and vegetables into the United States as long as you declare them on your U.S. Customs form. Home-canned products are not allowed entry'),
  driedMost: q('aphis_fv', 'Most dried fruits and vegetables are not allowed into the United States without meeting special requirements to prevent the introduction of pests and diseases.'),
  driedList: q('aphis_fv', 'The following dried products are generally allowed but you must declare and present them to U.S. Customs and Border Protection for inspection:'),
  driedBeans: q('aphis_fv', 'Beans'),
  driedPeas: q('aphis_fv', 'Peas'),
  driedDates: q('aphis_fv', 'Dates'),
  driedNutsNotChestnut: q('aphis_fv', 'Nuts (but not chestnuts or acorns)'),
  driedSichuan: q('aphis_fv', 'Szechwan peppercorns'),

  // APHIS plants and seeds
  plantsSoil: q('aphis_plants', 'Plants in soil are prohibited.'),
  seedsTree: q('aphis_plants', 'Seeds from trees and shrubs are prohibited in passenger baggage.'),
  seedsHerb: q('aphis_plants', 'Travelers may bring seeds of admissible herbaceous plants for planting if they meet the following conditions:'),
  seedsPhyto: q('aphis_plants', 'You have a phytosanitary certificate issued by the National Plant Protection Organization of the country you are leaving indicating the seeds are free of pests and diseases'),
  cutFlowers: q('aphis_plants', 'Fresh cut flowers and greenery must be presented to U.S. Customs and Border Protection (CBP) at the first port of entry for inspection.'),

  // CBP
  cbpMeat: q('cbp_prohibited', 'You may not import fresh, dried or canned meats or meat products from most foreign countries into the United States. Also, you may not import food products that have been prepared with meat.'),
  cbpPrepared: q('cbp_prohibited', 'Many prepared foods are admissible. However, bush meat made from African wildlife and almost anything containing meat products, such as bouillon, soup mixes, etc., is not admissible.'),
  cbpCondiments: q('cbp_prohibited', 'As a general rule, condiments, vinegars, oils, packaged spices, honey, coffee and tea are admissible.'),
  cbpBakery: q('cbp_prohibited', 'You may bring bakery items and certain cheeses into the United States.'),
  cbpRice: q('cbp_prohibited', 'Because rice can often harbor insects, it is best to avoid bringing it into the United States.'),
  cbpWildlife: q('cbp_prohibited', 'Endangered wildlife species, and products made from them, generally may not be imported or exported.'),
  cbpAlcohol: q('cbp_prohibited', 'In addition to U.S. laws, the laws of the state in which you first arrive in the United States will govern the amount of alcohol you may bring with you, and whether you need a license.'),
  cbpMedNonUs: q('cbp_prohibited', 'In general, you should have with you a valid prescription or doctor’s note—written in English—to bring medication to the U.S.'),
  cbpBroth: q('cbp_ag', 'If meat from restricted countries is included as an ingredient in a product (e.g., beef broth), the product is usually prohibited.'),

  // FDA
  fdaFood: q('fda_personal', 'Yes, you can import food for personal use but prior notice may be required.'),
  fdaDrugUs: q('fda_personal', 'In most circumstances, it is illegal for individuals to import drugs or devices into the U.S. for personal use'),
  fdaDrugForeign: q('fda_personal', 'The FDA will allow foreign nationals to bring or ship a 90-day supply of drug products.'),
  fdaJelly: q('fda_ia_33_15', 'Detention Without Physical Examination of Mini-cup Gel and Jelly Candies of Firm Consistency that Present Risk of Choking'),

  // FWS
  fwsMitten: q('fws_mitten', 'Under the Lacey Act, it is illegal to import, export, sell, acquire or purchase live mitten crabs and other injurious wildlife without a permit.'),

  // Site-wide facts
  declareAll: q('aphis_travel', 'Travelers entering the United States must declare all agricultural and wildlife products to U.S. Customs and Border Protection officials.'),
  noPenaltyIfDeclared: q('aphis_travel', 'As long as you declare all agricultural products to U.S. Customs and Border Protection officials, you will not face any penalties—even if an inspector determines that the items cannot enter the country.'),
  keepPackaging: q('aphis_travel', 'We recommend that you keep receipts and original packaging for agricultural products as proof of their country of origin.'),
  inspectorsFinal: q('aphis_meat', 'U.S. inspectors have the authority to make a final determination about whether your products can enter the country.'),
  q11: q('cbp_ag', 'Always Declare agricultural items by checking “Yes” on Question 11 of the CBP Declaration Form 6059B.'),
  form6059: q('cbp_form', 'You must complete the CBP Declaration Form 6059B.'),
  penaltyUpTo1000: q('cbp_ag', 'civil penalties may be assessed for failure to declare prohibited agricultural products and may range up to $1,000 per first-time offense for non-commercial quantities.'),
  penalty300: q('cbp_prohibited', 'The civil penalty for failing to declare agricultural items at U.S. ports of entry will cost first time offenders $300. The penalty for the second violation goes up to $500.'),
  mailSameFines: q('cbp_ag', 'The same fines apply to prohibited agricultural products sent through international mail.'),
  chinaAsf: q('aphis_region', 'Cambodia; China; Cuba'),
  chinaHpai: q('aphis_region', "Burkina Faso, Cambodia, Cameroon, China, Cote d'Ivoire"),
  fiftyPounds: q('aphis_meat', 'Travelers may not bring back more than 50 pounds of an item.'),
};
