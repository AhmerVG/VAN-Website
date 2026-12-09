/* VAN's 24 brands: the 23 published on www.van.com.pk on 22 Nov 2026, and Nitro Sulfur, added on 23 Nov 2026 from its bag label.
   Every value comes from the live brands index, the brand pages and the composition chart.
   The source words for each record are in "Products page sources.md".
   Fields:
     analysis  the declared analysis, exactly as the live site writes it
     nutrients the declared analysis by nutrient, from the composition chart
     filters   the application methods of the method filter: broadcast, fertigation, foliar, sideband (side-dressing or band placement, added 9 Dec 2026)
     img       a real VAN pack render, or null where no render carries this brand name
   Fields added on 9 Dec 2026 (Products text review, products-final-proposal.md):
     tags          the card tags, where they are not the filter names (Part 2.5)
     analysisNote  a sentence under the analysis note (rows 53, 60, 70)
     methodsNote   a definition directly under the Application row (rows 106, 107)
     formLabel     the row name in place of "Physical form" (row 49)
     stages        an empty list leaves the row "Crop stages in our crop plans" out of the drawer (row 93)
   Text in about and guidance may hold [words](address); the words then show as a link. */
window.VAN_CATEGORIES = [
  { key: 'N', label: 'Nitrogen' },
  { key: 'P', label: 'Phosphate' },
  { key: 'K', label: 'Potash' },
  { key: 'NPK', label: 'NPK' },
  { key: 'MICRO', label: 'Micronutrients' },
  { key: 'SEC', label: 'Secondary nutrients' },
  { key: 'BIO', label: 'Soil health and biologicals' }
];

window.VAN_BRANDS = [
  {
    slug: 'vital-urea', name: 'Vital Urea', cat: 'N',
    analysis: 'Sulfur coated urea. N 32% min · S 13% min',
    unit: '%', nutrients: [['Nitrogen (N)', '32 min'], ['Sulfur (S)', '13 min']],
    form: 'Urea granules coated with elemental sulfur',
    packs: ['25 kg'],
    methods: ['Drill it at sowing. If you cannot drill at sowing, side-dress it later in a band beside the growing crop. Broadcast it only as the last option.'], filters: ['broadcast', 'sideband'],
    methodsNote: 'Side-dressing means placing fertiliser beside the growing crop.',
    tags: ['Drill at sowing', 'Side-dressing', 'Broadcast'],
    stages: ['Land preparation and sowing', 'Germination', 'Early growth', 'Grand growth'],
    about: ['Vital Urea is urea coated with sulfur.', 'In our field observation, the coating releases the nitrogen over several days after the first irrigation.'],
    guidance: ['Drill Vital Urea beside and below the seed.', 'Never apply Vital Urea by fertigation.'],
    wheat: [['Land preparation and sowing', '1 bag (25 kg)', 'Drill it at sowing, or side-dress it at the first irrigation. Broadcast it if neither is possible.', '25 kg']],
    registration: ['Vital Urea is made to a standard of the Pakistan Standards and Quality Control Authority (PSQCA), PS 217-2023, under licence CM/L-4126/2025.', 'Pakistan Patent 144684 covers the coating of Vital Urea.'],
    img: 'vital-urea', imgAlt: 'The 25 kg bag of Vital Urea.'
  },
  {
    /* Nitro Sulfur is not on the live site. Every value is from the bag label of 15 Nov 2026. */
    slug: 'nitro-sulfur', name: 'Nitro Sulfur', cat: 'N', picNote: "The pack picture is drawn from the product's label artwork.", live: false,
    analysis: 'N 22% min · S 18% min',
    unit: '%', nutrients: [['Nitrogen (N)', '22 min'], ['Sulfur (S)', '18 min']],
    form: 'Multinutrient fertiliser', formLabel: 'Type',
    packs: ['25 kg'],
    methods: ['Broadcast', 'Fertigation'], filters: ['broadcast', 'fertigation'],
    stages: [],
    about: ['Nitro Sulfur supplies nitrogen and sulfur.', 'The bag declares a minimum of 22% nitrogen and a minimum of 18% sulfur.'],
    guidance: ['The bag label gives 1 bag (25 kg) per acre at sowing for wheat, maize, cotton and vegetables.', 'For rice, the label gives 1 bag per acre at transplanting.', 'For sugarcane, the label gives 2 bags per acre. The label gives 1 bag at sowing and 1 bag at the first irrigation.', 'For banana, the label gives 2 bags per acre. The label gives 1 bag at flowering and 1 bag before the fruit sets.', 'At sowing, the label says to mix Nitro Sulfur with the other fertilisers applied at sowing and to broadcast it evenly over the field.', 'The label also gives fertigation as a method for rice, sugarcane and banana. Fertigation means applying the nutrient through the irrigation water. The label says to put the fertiliser slowly into the water at the field inlet during irrigation.'],
    wheat: [],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Nitro Sulfur.'],
    img: 'nitro-sulfur', imgV: 3, imgAlt: 'The front of the 25 kg bag of Nitro Sulfur.'
  },
  {
    slug: 'v-phosphate', name: 'V-Phosphate', cat: 'P',
    analysis: 'N 11% · P₂O₅ 44% · K₂O 0% (11:44:0) + Fe',
    unit: '%', nutrients: [['Nitrogen (N)', '11'], ['Phosphate (P₂O₅)', '44']],
    form: '',
    packs: ['10 kg'],
    methods: ['Fertigation'], filters: ['fertigation'],
    stages: ['Germination', 'Early growth', 'Grand growth', 'Maturity'],
    about: ['V-Phosphate supplies phosphorus.', 'The licence registers this product as V-Phosphate 11:44:0. The product was registered before as V-Ammonium Phosphate 12:44:0. It is the same product under both registrations.', 'The bag in the picture carries the earlier name and grade.'],
    analysisNote: 'We name iron in V-Phosphate but do not declare the amount of iron.',
    guidance: [],
    wheat: [['Early growth', '1 bag', 'Fertigation', '10 kg']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for V-Phosphate.'],
    img: 'v-phosphate', imgAlt: 'The 10 kg bag of V-Phosphate. The bag in the picture carries the earlier name and grade.'
  },
  {
    slug: 'green-phosphate', name: 'Green Phosphate', cat: 'P',
    analysis: 'N 6% · P₂O₅ 32% · K₂O 0% (6:32:0) · humic-coated granules',
    unit: '%', nutrients: [['Nitrogen (N)', '6'], ['Phosphate (P₂O₅)', '32']],
    form: 'Humic-coated granules',
    packs: ['50 kg', '35 kg'],
    methods: ['Drill it at sowing. Broadcast it if you have no seed drill.'], filters: ['broadcast'],
    tags: ['Drill at sowing', 'Broadcast'],
    stages: ['Land preparation and sowing', 'Germination'],
    about: ['Green Phosphate is a phosphate fertiliser. Green Phosphate granules are coated with humic acid. Humic acid is a dark organic substance that forms when plant and animal remains decay.', 'Green Phosphate is made for calcareous soil.', 'Green Phosphate belongs to the VAN NP Range of nitrogen and phosphorus (NP) fertilisers.', 'The VAN NP Range has 3 grades: 6:32, 5:40 and 8:38.', 'The 6:32 grade is sold under its own brand name, Green Phosphate.', '[See the 3 grades of the VAN NP Range.](brands/np-range.html)'],
    guidance: ['In [our crop plans](crops.html), Green Phosphate and Fusion Phosphate are alternatives.'],
    wheat: [['Land preparation and sowing', '1 bag', 'Drill it at sowing. Broadcast it if you have no seed drill.', '50 kg']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Green Phosphate.'],
    img: 'green-phosphate', imgAlt: 'The 50 kg bag of Green Phosphate.'
  },
  {
    slug: 'fusion-phosphate', name: 'Fusion Phosphate', cat: 'P',
    analysis: 'Triple superphosphate (TSP). P₂O₅ 46%',
    unit: '%', nutrients: [['Phosphate (P₂O₅)', '46']],
    form: '',
    packs: ['50 kg'],
    methods: ['Drill it at sowing. Broadcast it if you have no seed drill.'], filters: ['broadcast'],
    tags: ['Drill at sowing', 'Broadcast'],
    stages: ['Land preparation and sowing'],
    about: ['Fusion Phosphate is triple superphosphate (TSP).', 'A 50 kg bag carries 23 kg of P₂O₅.'],
    guidance: ['In [our crop plans](crops.html), Fusion Phosphate and Green Phosphate are alternatives.'],
    wheat: [],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Fusion Phosphate.'],
    img: 'fusion-phosphate', imgAlt: 'The 50 kg bag of Fusion Phosphate.'
  },
  {
    slug: 'v-germinator-pro', name: 'V-Germinator Pro', cat: 'P', picNote: "The pack picture is drawn from the product's label artwork.",
    analysis: 'Liquid Nutrient Supplement. P₂O₅ 27% · N 4.5% · K₂O 2% (minimum, % w/v, weight per volume).',
    unit: '% w/v', nutrients: [['Phosphate (P₂O₅)', '27 (minimum)'], ['Nitrogen (N)', '4.5 (minimum)'], ['Potash (K₂O)', '2 (minimum)']],
    form: 'Liquid',
    packs: ['5 L'],
    methods: ['Fertigation'], filters: ['fertigation'],
    stages: [],
    // L1 editor 1 Dec 2026 (item 1): the lead-in comes before the list, and each row is a full sentence.
    stageLead: 'The 5 L bottle label gives these doses and stages.',
    stageList: ['For wheat, apply 5 L per acre with the 2nd irrigation.', 'For maize, apply 5 L per acre before cob formation.', 'For sugarcane planted in February, apply 5 L per acre in June and 5 L per acre in July.', 'For potato, apply 5 L per acre at tuber initiation, when tubers start to form.', 'For tomato, chilli and other vegetables, apply 2.5 L per acre at flowering and 2.5 L per acre at fruit set.', 'For banana, apply 5 L per acre when flowering starts and 5 L per acre at fruit set.'],
    about: ['V-Germinator Pro supplies phosphorus.'],
    guidance: ['If growth is slow after sowing, apply an extra 5 L per acre with the 1st irrigation.', 'Shake the bottle well before use. Mix 1 acre’s dose in a drum holding 200 L of water. While irrigating, pour this solution slowly into the flowing water at the field inlet.', 'Dealers sell V-Germinator Pro for fertigation.'],
    wheat: [],
    registration: ['We hold Pakistan Standards and Quality Control Authority (PSQCA) licence CM/L-4300/2026 for V-Germinator Pro.', 'V-Germinator Pro is made to the standard PS 5469-2020.'],
    img: 'v-germinator-pro', imgV: 3, imgAlt: 'The front of the 5 L bottle of V-Germinator Pro.'
  },
  {
    slug: 'vital-potash', name: 'Vital Potash', cat: 'K',
    analysis: 'N 11% · K₂O 44%, boron-coated in 2 forms',
    unit: '%', nutrients: [['Nitrogen (N)', '11'], ['Potash (K₂O)', '44']],
    form: 'Water-soluble granules, coated with boron',
    packs: ['5 kg', '20 kg'],
    methods: ['Fertigation'], filters: ['fertigation'],
    stages: ['Germination', 'Early growth', 'Grand growth', 'Maturity'],
    about: ['Vital Potash is a water-soluble potash fertiliser.', 'Each granule is coated with boron in 2 forms.'],
    analysisNote: 'We name boron in Vital Potash but do not declare the amount of boron.',
    guidance: ['Vital Potash is applied by fertigation at the stages given in [our crop plan](crops.html) for each crop except date palm. In the date palm plan, Vital Potash is broadcast.'],
    wheat: [['Grand growth', '½ bag', 'Fertigation', '20 kg']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Vital Potash.'],
    img: 'vital-potash', imgAlt: 'The 20 kg bag of Vital Potash.'
  },
  {
    slug: 'fusion-potash', name: 'Fusion Potash', cat: 'K',
    analysis: 'N 2% · P₂O₅ 0% · K₂O 50% (2:0:50) + S 1.5% · B 1% · Mg 1%',
    unit: '%', nutrients: [['Nitrogen (N)', '2'], ['Potash (K₂O)', '50'], ['Sulfur (S)', '1.5'], ['Boron (B)', '1'], ['Magnesium (Mg)', '1']],
    form: 'Granules for drilling or broadcasting, soluble powder for fertigation',
    packs: ['25 kg'],
    methods: ['Drill at sowing', 'Broadcast', 'Fertigation'], filters: ['broadcast', 'fertigation'],
    tags: ['Drill at sowing', 'Broadcast', 'Fertigation'],
    stages: ['Land preparation and sowing', 'Germination', 'Early growth'],
    about: ['Fusion Potash supplies potassium.', 'Fusion Potash is made in 2 forms: granules for drilling or broadcasting, and a soluble powder for fertigation. Each form is sold in a 25 kg bag.'],
    guidance: ['Depending on [the crop plan](crops.html), Fusion Potash is drilled at sowing, broadcast or applied by fertigation.'],
    wheat: [['Land preparation and sowing', '½ bag', 'Drill it at sowing. Broadcast it if you have no seed drill.', '25 kg']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Fusion Potash.'],
    img: 'fusion-potash', imgAlt: 'The 25 kg bag of Fusion Potash.'
  },
  {
    slug: 'sop', name: 'SOP', cat: 'K',
    analysis: 'Sulfate of potash. K₂O 50% · S 17.5%',
    unit: '%', nutrients: [['Potash (K₂O)', '50'], ['Sulfur (S)', '17.5']],
    form: '',
    packs: ['25 kg'],
    methods: ['Soil application', 'Fertigation'], filters: ['fertigation'],
    tags: ['Soil application', 'Fertigation'],
    stages: [],
    about: ['SOP is sulfate of potash.'],
    guidance: ['We give a dose of SOP for banana in year 2 and for mango. The dose box on the SOP page shows the dose.'],
    wheat: [],
    registration: ['SOP is sold with a compliance report.', 'The report confirms that the product meets the analysis declared on its label.', 'We test each batch of SOP in our quality control laboratory before it leaves the plant.'],
    img: 'sop', imgAlt: 'The 25 kg bag of SOP.'
  },
  {
    slug: 'vl-potash-liquid', name: 'VL-Potash Liquid', cat: 'K',
    analysis: 'K₂O 30% (% w/v, weight per volume)',
    unit: '% w/v', nutrients: [['Potash (K₂O)', '30']],
    form: 'Liquid',
    packs: ['1 L', '3 L', '20 L', '200 L'],
    methods: ['Foliar spray', 'Fertigation'], filters: ['foliar', 'fertigation'],
    stages: ['Early growth', 'Grand growth', 'Maturity'],
    about: ['VL-Potash Liquid supplies potassium.', 'It is applied as a foliar spray or by fertigation. Foliar spray means spraying the nutrient, mixed in water, on the leaves of the crop. Fertigation means applying the nutrient through the irrigation water.'],
    guidance: [],
    wheat: [['Early growth', '1 pack', 'Foliar spray', '1 L'], ['Grand growth', '1 pack', 'Foliar spray', '1 L']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for VL-Potash Liquid.'],
    img: 'vl-potash-liquid', imgAlt: 'The 1 L bottle of VL-Potash Liquid.'
  },
  {
    slug: 'v-potash-plus', name: 'V-Potash Plus', cat: 'K',
    analysis: 'N 10% · P₂O₅ 0% · K₂O 40% (10:0:40) + Mg · B · chelated Fe',
    unit: '%', nutrients: [['Nitrogen (N)', '10'], ['Potash (K₂O)', '40']],
    form: '',
    packs: ['10 kg'],
    methods: ['Fertigation'], filters: ['fertigation'],
    stages: ['September, for guava'],
    about: ['V-Potash Plus supplies nitrogen, potassium and iron. Its granules are coated with chelated iron. Chelated iron is iron bound to an organic molecule. V-Potash Plus is for soils that are deficient in iron, and for crops that need more iron than the soil can supply.'],
    analysisNote: 'We name magnesium, boron and chelated iron in V-Potash Plus but do not declare their amounts.',
    guidance: [],
    wheat: [],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for V-Potash Plus.'],
    img: 'v-potash-plus', imgAlt: 'The 10 kg bag of V-Potash Plus.'
  },
  {
    slug: 'crop-force', name: 'Crop Force', cat: 'NPK', picNote: "The pack picture is a computer image made from our 3D model of the 10 kg bag.",
    analysis: '2 grades: N 15% · P₂O₅ 15% · K₂O 15% (NPK 15:15:15), and N 12% · P₂O₅ 12% · K₂O 18% (NPK 12:12:18)',
    unit: '%',
    grades: [
      { name: 'NPK 15:15:15', nutrients: [['Nitrogen (N)', '15'], ['Phosphate (P₂O₅)', '15'], ['Potash (K₂O)', '15']], packs: ['1 kg', '20 kg'] },
      { name: 'NPK 12:12:18', nutrients: [['Nitrogen (N)', '12'], ['Phosphate (P₂O₅)', '12'], ['Potash (K₂O)', '18']], packs: ['10 kg'] }
    ],
    nutrients: [],
    form: '',
    packs: ['1 kg, NPK 15:15:15', '20 kg, NPK 15:15:15', '10 kg, NPK 12:12:18'],
    methods: ['Side-dressing', 'Band placement'], filters: ['sideband'],
    tags: ['Side-dressing', 'Band placement'],
    stages: ['Grand growth', 'Maturity'],
    about: ['Crop Force supplies nitrogen, phosphorus and potassium.', 'It is made in 2 grades.'],
    guidance: ['In [our crop plans](crops.html), Crop Force is applied by side-dressing or band placement at the grand growth and maturity stages. Side-dressing means placing fertiliser beside the growing crop. Band placement means placing fertiliser in a narrow band beside or below the row. Our crop plans use the 10 kg bag of Crop Force NPK 12:12:18.'],
    wheat: [],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Crop Force NPK 12:12:18.'],
    img: 'crop-force', imgV: 3, imgAlt: 'The front of the 10 kg bag of Crop Force NPK 12:12:18.'
  },
  {
    slug: 'vl-npk', name: 'VL-NPK', cat: 'NPK',
    analysis: 'Liquid NPK 8:8:6 (% w/v, weight per volume). N 8 · P₂O₅ 8 · K₂O 6',
    unit: '% w/v', nutrients: [['Nitrogen (N)', '8'], ['Phosphate (P₂O₅)', '8'], ['Potash (K₂O)', '6']],
    form: 'Liquid',
    packs: ['1 L', '20 L'],
    methods: ['Foliar spray'], filters: ['foliar'],
    stages: ['Germination', 'Grand growth'],
    about: ['VL-NPK supplies nitrogen, phosphorus and potassium.', 'The bottle now on sale is labelled Gurilla NPK 8.8.6. Gurilla and VL-NPK are the same product.'],
    guidance: [],
    wheat: [],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for VL-NPK.'],
    img: 'vl-npk', imgAlt: 'The 1 L bottle of VL-NPK, labelled Gurilla NPK 8.8.6.'
  },
  {
    slug: 'vl-micro-mix', name: 'VL-Micromix', cat: 'MICRO',
    analysis: 'Zn 5 · Fe 2 · Mn 2 · Cu 1 (% w/v, weight per volume)',
    unit: '% w/v', nutrients: [['Zinc (Zn)', '5'], ['Iron (Fe)', '2'], ['Manganese (Mn)', '2'], ['Copper (Cu)', '1']],
    form: '',
    packs: ['1 L', '20 L'],
    methods: ['Foliar spray', 'Fertigation'], filters: ['foliar', 'fertigation'],
    tags: ['Foliar spray', 'Fertigation'],
    stages: ['Germination', 'Early growth', 'Grand growth', 'Maturity'],
    about: ['VL-Micromix supplies zinc, iron, manganese and copper.'],
    guidance: [],
    wheat: [['Early growth', '1 pack', 'Foliar spray', '1 L']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for VL-Micromix.'],
    img: 'vl-micro-mix', imgAlt: 'The 1 L bottle of VL-Micromix.'
  },
  {
    slug: 'v-boron', name: 'VL-Boron', cat: 'MICRO',
    analysis: 'Boron 5% w/v (weight per volume), liquid',
    unit: '% w/v', nutrients: [['Boron (B)', '5']],
    form: 'Liquid',
    packs: ['1 L', '20 L'],
    methods: ['Foliar spray', 'Fertigation'], filters: ['foliar', 'fertigation'],
    stages: ['Germination', 'Early growth', 'Grand growth', 'Maturity'],
    about: ['VL-Boron supplies boron.'],
    guidance: [],
    wheat: [['Early growth', '1 pack', 'Fertigation', '1 L']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for VL-Boron.'],
    img: 'v-boron', imgAlt: 'The 1 L bottle of VL-Boron.'
  },
  {
    slug: 'v-zinc', name: 'V-Zinc 10%', cat: 'MICRO',
    analysis: 'Zinc 10% w/v (weight per volume), as zinc sulfate',
    unit: '% w/v', nutrients: [['Zinc (Zn)', '10']],
    form: '',
    packs: ['3 L', '20 L', '200 L'],
    methods: ['Fertigation', 'Foliar spray'], filters: ['fertigation', 'foliar'],
    stages: ['Early growth'],
    about: ['V-Zinc 10% supplies zinc as zinc sulfate.'],
    guidance: [],
    wheat: [],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for V-Zinc 10%.'],
    img: 'v-zinc', imgAlt: 'The 3 L bottle of V-Zinc 10%.'
  },
  {
    slug: 'v-transform', name: 'V-Transform', cat: 'MICRO',
    analysis: 'Zinc 21% granular',
    unit: '%', nutrients: [['Zinc (Zn)', '21']],
    form: 'Granular',
    packs: ['3 kg'],
    methods: ['Drill at sowing', 'Side-dressing', 'Broadcast'], filters: ['broadcast', 'sideband'],
    tags: ['Drill at sowing', 'Side-dressing', 'Broadcast'],
    stages: ['Germination', 'Early growth', 'Grand growth'],
    about: ['V-Transform supplies zinc.'],
    guidance: ['In most of [our crop plans](crops.html), V-Transform is side-dressed at germination. Side-dressing means placing fertiliser beside the growing crop.', 'Where you have a seed drill, we prefer drilling at sowing.'],
    wheat: [['Germination', '1 bag', 'Side-dressing', '3 kg']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for V-Transform.'],
    img: 'v-transform', imgAlt: 'The 3 kg bag of V-Transform.'
  },
  {
    slug: 'cala-mag-v', name: 'Cala-Mag V', cat: 'SEC',
    analysis: 'N 10% · Ca 6% · Mg 4% · B 1% (% w/v, weight per volume)',
    unit: '% w/v', nutrients: [['Nitrogen (N)', '10'], ['Calcium (Ca)', '6'], ['Magnesium (Mg)', '4'], ['Boron (B)', '1']],
    form: '',
    packs: ['1 L'],
    methods: ['Fertigation', 'Foliar spray'], filters: ['fertigation', 'foliar'],
    stages: ['Germination', 'Early growth', 'Grand growth'],
    about: ['Cala-Mag V supplies calcium, magnesium, nitrogen and boron.'],
    guidance: [],
    wheat: [],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Cala-Mag V.'],
    img: 'cala-mag-v', imgAlt: 'The 1 L bottle of Cala-Mag V.'
  },
  {
    slug: 'v-mag-essential', name: 'V-Mag Essential', cat: 'SEC',
    analysis: 'Mg 8.5% · B 1% powder',
    unit: '%', nutrients: [['Magnesium (Mg)', '8.5'], ['Boron (B)', '1']],
    form: 'Powder',
    packs: ['5 kg'],
    methods: ['Fertigation', 'Foliar spray'], filters: ['fertigation', 'foliar'],
    stages: ['Germination', 'Early growth', 'Grand growth', 'Maturity'],
    about: ['V-Mag Essential supplies magnesium and boron.'],
    guidance: [],
    wheat: [['Early growth', '½ bag', 'Fertigation', '5 kg'], ['Grand growth', '½ bag', 'Fertigation', '5 kg']],
    registration: ['V-Mag Essential is sold with a compliance report.', 'The report confirms that the product meets the analysis declared on its label.'],
    img: 'v-mag-essential', imgAlt: 'The 5 kg bag of V-Mag Essential.'
  },
  {
    slug: 'green-sulfur', name: 'Green Sulfur', cat: 'SEC',
    analysis: 'Sulfur 70% · water-dispersible granules (WDG) and water-dispersible powder',
    unit: '%', nutrients: [['Sulfur (S)', '70']],
    form: 'Water-dispersible granules for soil application, water-dispersible powder for fertigation',
    packs: ['1 kg', '5 kg', '20 kg'],
    methods: ['Drill at sowing', 'Side-dressing', 'Broadcast', 'Fertigation'], filters: ['broadcast', 'fertigation', 'sideband'],
    methodsNote: 'Side-dressing means placing fertiliser beside the growing crop.',
    tags: ['Drill at sowing', 'Side-dressing', 'Broadcast', 'Fertigation'],
    stages: ['Land preparation and sowing', 'Germination', 'Early growth', 'Grand growth', 'Maturity'],
    about: ['Green Sulfur supplies sulfur.', 'It is made in 2 forms: water-dispersible granules (WDG) for soil application and a water-dispersible powder for fertigation. Both forms carry 70% sulfur.'],
    guidance: ['In the soil, bacteria oxidise the elemental sulfur in Green Sulfur to sulfate over weeks to months.', 'Sulfate is the form of sulfur that roots take up.'],
    wheat: [['Germination', '1 kg', 'Fertigation', '1 kg'], ['Early growth', '1 kg', 'Fertigation', '1 kg']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Green Sulfur.'],
    img: 'green-sulfur', imgAlt: 'The 1 kg pack of Green Sulfur.'
  },
  {
    slug: 'v-compost', name: 'V-Compost', cat: 'BIO',
    analysis: 'Organic matter 25% + N 5%',
    unit: '%', nutrients: [['Organic matter', '25'], ['Nitrogen (N)', '5']],
    form: '',
    packs: ['20 kg'],
    methods: ['Drill at sowing', 'Broadcast'], filters: ['broadcast'],
    tags: ['Drill at sowing', 'Broadcast'],
    stages: ['Land preparation and sowing'],
    about: ['V-Compost supplies organic matter and nitrogen.'],
    guidance: ['In most of our crop plans, V-Compost is drilled at sowing.', 'Drilling V-Compost needs a seed drill whose fertiliser box is wide enough for compost.', 'Where there is no such drill, broadcast V-Compost and mix it into the soil at land preparation.'],
    wheat: [],
    registration: ['We hold a Soil Fertility Research Institute (SFRI) licence for V-Compost.'],
    img: 'v-compost', imgAlt: 'The 20 kg bag of V-Compost.'
  },
  {
    slug: 'humi-grow', name: 'Humi Grow', cat: 'BIO',
    analysis: 'Potassium humate pellets · Humic acid 40% · K₂O 7%',
    unit: '%', nutrients: [['Humic acid', '40'], ['Potash (K₂O)', '7']],
    form: 'Pellets',
    packs: ['8 kg'],
    methods: ['Drill at sowing', 'Broadcast'], filters: ['broadcast'],
    tags: ['Drill at sowing', 'Broadcast'],
    stages: ['Land preparation and sowing', 'Germination', 'Early growth'],
    about: ['Humi Grow is potassium humate in pellets.', 'Humi Grow supplies humic acid and potassium. Humic acid is a dark organic substance that forms when plant and animal remains decay. Humic acid is part of the organic matter in soil.'],
    guidance: ['Humi Grow is made as pellets, so it can go through the fertiliser box of a seed drill.', 'Where you broadcast Humi Grow, mix it into the soil before the next irrigation.'],
    wheat: [['Land preparation and sowing', '1 bag', 'Drill it at sowing. Broadcast it if you have no seed drill.', '8 kg']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Humi Grow.'],
    img: 'humi-grow', imgAlt: 'The 8 kg bag of Humi Grow.'
  },
  {
    slug: 'humi-grow-plus', name: 'Humi Grow Plus', cat: 'BIO', picNote: "The pack picture is drawn from the product's label artwork.",
    analysis: 'Liquid. Humic acid 10% · K₂O 3.5% (% w/v, weight per volume)',
    unit: '% w/v', nutrients: [['Humic acid', '10'], ['Potash (K₂O)', '3.5']],
    form: 'Liquid',
    packs: ['4 L'],
    methods: ['Fertigation'], filters: ['fertigation'],
    stages: ['Germination', 'Early growth', 'Grand growth'],
    about: ['Humi Grow Plus supplies humic acid and potassium. Humic acid is a dark organic substance that forms when plant and animal remains decay. Humic acid is part of the organic matter in soil.'],
    guidance: ['Apply Humi Grow Plus at the stage given in [our crop plan for your crop](crops.html).'],
    wheat: [['Germination', '1 pack', 'Fertigation', '4 L']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Humi Grow Plus.'],
    img: 'humi-grow-plus', imgAlt: 'The front label of the 4 L pack of Humi Grow Plus.'
  },
  {
    slug: 'tornado', name: 'Tornado', cat: 'BIO',
    analysis: 'Amino acids 10% w/v (weight per volume) · humic acid 3.4% w/v · fulvic acid 4.5% w/v · seaweed extract 0.5% w/v',
    unit: '% w/v', nutrients: [['Amino acids', '10'], ['Humic acid', '3.4'], ['Fulvic acid', '4.5'], ['Seaweed extract', '0.5']],
    form: '',
    packs: ['0.5 L'],
    methods: ['Foliar spray'], filters: ['foliar'],
    stages: ['Early growth', 'Grand growth'],
    about: ['Tornado is an amino acid and biostimulant product. A biostimulant is a product that supports the crop’s own processes, such as nutrient uptake. It does this in a way other than by supplying nutrients.'],
    guidance: [],
    wheat: [['Grand growth', '2 packs', 'Foliar spray', '0.5 L']],
    registration: ['We hold a Pakistan Standards and Quality Control Authority (PSQCA) licence for Tornado.'],
    img: 'tornado', imgAlt: 'The 0.5 L bottle of Tornado.'
  }
];

window.VAN_BRANDS.forEach(function (b) {
  b.url = 'brands/' + b.slug + '.html';   // the rebuilt product pages (Tahir, 27 Nov 2026)
});
