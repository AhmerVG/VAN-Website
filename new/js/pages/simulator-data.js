/* The farm discipline simulator: the published wording and the lever models of the old site (data/site.ts SIMULATOR,
   data/catalogue.ts CROPS, data/leverScorecard.ts CROP_LEVERS), copied by a script on 30 Nov 2026. Do not edit by hand. */
window.VAN_SIM_DATA = {
 "dials": [
  {
   "key": "land",
   "label": "Land preparation",
   "options": [
    "Levelled and ploughed in time",
    "Ploughed, not levelled",
    "Rushed, sown into a rough seedbed"
   ]
  },
  {
   "key": "sowing",
   "label": "Sowing date",
   "options": [
    "Inside the window",
    "10 days late",
    "20 days late",
    "A month late"
   ]
  },
  {
   "key": "seed",
   "label": "Seed and stand",
   "options": [
    "Certified seed, full stand",
    "Own seed, full stand",
    "Thin stand, gaps in the rows",
    "Thin and patchy"
   ]
  },
  {
   "key": "basal",
   "label": "Basal fertiliser",
   "options": [
    "Placed at sowing",
    "Broadcast at sowing",
    "Broadcast after sowing",
    "Skipped"
   ]
  },
  {
   "key": "irrigation",
   "label": "Irrigation",
   "options": [
    "Every irrigation on time",
    "1 delayed",
    "1 missed",
    "2 missed",
    "2 missed and 1 late"
   ]
  },
  {
   "key": "topdress",
   "label": "Nitrogen after sowing",
   "options": [
    "Split, each on time",
    "Split, 1 late",
    "All at once, early",
    "All at once, late"
   ]
  },
  {
   "key": "weeds",
   "label": "Weeds",
   "options": [
    "Cleared on time",
    "Cleared late",
    "Left in the crop"
   ]
  },
  {
   "key": "micro",
   "label": "Zinc and boron",
   "options": [
    "Applied at the right stage",
    "Applied, wrong stage",
    "Not applied"
   ]
  },
  {
   "key": "harvest",
   "label": "Harvest",
   "options": [
    "At maturity",
    "A week late",
    "2 weeks or more late"
   ]
  }
 ],
 "onCourse": "No practice is set to an option that lowers the yield.",
 "live": {
  "wheat": "Wheat",
  "potato": "Potato"
 },
 "crops": [
  {
   "key": "wheat",
   "picker": "Wheat"
  },
  {
   "key": "maize",
   "picker": "Maize"
  },
  {
   "key": "rice-basmati",
   "picker": "Basmati Rice"
  },
  {
   "key": "rice-hybrid",
   "picker": "Hybrid Rice"
  },
  {
   "key": "cotton",
   "picker": "Cotton"
  },
  {
   "key": "sugarcane",
   "picker": "Sugarcane"
  },
  {
   "key": "sugarcane-ratoon",
   "picker": "Ratoon Sugarcane"
  },
  {
   "key": "canola",
   "picker": "Canola"
  },
  {
   "key": "sesame",
   "picker": "Sesame"
  },
  {
   "key": "soybean",
   "picker": "Soybean"
  },
  {
   "key": "sunflower",
   "picker": "Sunflower"
  },
  {
   "key": "chickpea",
   "picker": "Chickpea"
  },
  {
   "key": "lentil",
   "picker": "Lentil"
  },
  {
   "key": "mungbean-mash",
   "picker": "Mungbean & Mash"
  },
  {
   "key": "potato",
   "picker": "Potato"
  },
  {
   "key": "tomato",
   "picker": "Tomato"
  },
  {
   "key": "chili",
   "picker": "Chili"
  },
  {
   "key": "garlic",
   "picker": "Garlic"
  },
  {
   "key": "watermelon",
   "picker": "Watermelon"
  },
  {
   "key": "turmeric",
   "picker": "Turmeric"
  },
  {
   "key": "onion",
   "picker": "Onion"
  },
  {
   "key": "banana-year1",
   "picker": "Banana, 1st year"
  },
  {
   "key": "banana-year2",
   "picker": "Banana, 2nd year"
  },
  {
   "key": "citrus",
   "picker": "Citrus"
  },
  {
   "key": "date-palm",
   "picker": "Date Palm"
  },
  {
   "key": "mango",
   "picker": "Mango"
  },
  {
   "key": "strawberry",
   "picker": "Strawberry"
  },
  {
   "key": "guava",
   "picker": "Guava"
  }
 ],
 "levers": {
  "wheat": {
   "base": {
    "label": "What a good progressive farmer achieves",
    "operativeMaunds": 60
   },
   "levers": [
    {
     "name": "Macronutrient nutrition (nitrogen, phosphorus and potassium, or N-P-K)",
     "weight": 15,
     "bad": "Lowest of N%, P%, or K% delivered vs. recommended dose is below 60%",
     "ok": "Of nitrogen, phosphorus and potassium, the nutrient applied furthest below its recommended dose received 60% to 90% of that dose.",
     "best": "Lowest of N%, P%, or K% delivered is 90%+ of recommended dose, and balanced"
    },
    {
     "name": "Irrigation management",
     "weight": 15,
     "bad": "Crown Root Initiation (CRI) irrigation missed or badly delayed, or post-anthesis (grain-filling) irrigation missed",
     "ok": "The crop was irrigated at crown root initiation (CRI) and after flowering. The irrigation at tillering or at jointing was missed or late.",
     "best": "All critical-stage irrigations delivered on schedule: CRI, tillering, jointing, flowering, grain-filling"
    },
    {
     "name": "Seed rate and plant population",
     "weight": 10,
     "bad": "Achieved plant stand below 70% or above 130% of the 30-35 plants/m2 target",
     "ok": "The number of plants that came up was 70% to 90%, or 110% to 130%, of the target plant population.",
     "best": "Achieved stand within 90-110% of the 30-35 plants/m2 target"
    },
    {
     "name": "Weed management",
     "weight": 9,
     "bad": "No effective weed control applied; weeds left uncontrolled through the season",
     "ok": "Weed control was late or incomplete relative to the critical weed-free period, about the first 60 to 75 days after sowing.",
     "best": "Field kept effectively weed-free through the critical ~60-75 day post-sowing period (pre- and/or post-emergence control)"
    },
    {
     "name": "Disease management (rust and other foliar disease)",
     "weight": 10,
     "bad": "Susceptible variety grown; no monitoring or fungicide control despite visible disease pressure",
     "ok": "The variety is moderately susceptible to disease, or fungicide was applied late, after the disease had visibly spread.",
     "best": "Resistant or tolerant variety used, with active monitoring and timely fungicide application at first sign of infection"
    },
    {
     "name": "Genetics and seed quality",
     "weight": 13,
     "bad": "Uncertified or farmer-saved seed, unknown or non-recommended variety, not cleaned or treated",
     "ok": "The farmer saved good-quality seed of a recommended variety and cleaned or graded it. The seed was not certified and not treated.",
     "best": "Certified seed of a recommended, locally-adapted variety, treated with fungicide or insecticide before sowing"
    },
    {
     "name": "Sowing time",
     "weight": 11,
     "bad": "Sown more than ~2 weeks outside the optimal window (very early October, or December onward)",
     "ok": "The crop was sown up to about 2 weeks before or after the best sowing period.",
     "best": "Sown within the optimal window (Punjab: 1-20 November)"
    },
    {
     "name": "Micronutrient nutrition and soil fertility baseline",
     "weight": 9,
     "bad": "No micronutrient (Zn/B) application on soil known or likely to be deficient (typical Punjab calcareous soil)",
     "ok": "Micronutrients were applied only in part or not regularly, or were not applied where the soil’s status had not been confirmed.",
     "best": "Zn (and B where indicated) applied at the recommended rate on soil known or likely to be deficient"
    },
    {
     "name": "Insect-pest management (mainly aphids)",
     "weight": 5,
     "bad": "No field scouting or control despite aphid presence",
     "ok": "Insect pests were controlled only after the infestation was visible. The control did not cover the whole crop.",
     "best": "Regular field scouting with timely insecticide or botanical control at threshold aphid levels"
    },
    {
     "name": "Lodging and harvest risk",
     "weight": 3,
     "bad": "Significant lodging observed (especially before or during grain filling), or harvest significantly delayed past maturity",
     "ok": "Some plants fell over in small patches, which is called lodging, or the harvest was slightly late. The yield loss from either was limited.",
     "best": "No lodging observed; balanced N and a lodging-resistant variety used; harvested at physiological maturity"
    }
   ]
  },
  "potato": {
   "base": {
    "label": "Sahiwal White",
    "operativeMaunds": 300
   },
   "levers": [
    {
     "name": "Seed tuber quality and source",
     "weight": 20,
     "bad": "Uncertified or farmer-saved seed, multiple generations since the last certified or clean source, no inspection or rogueing",
     "ok": "The farmer saved the seed tubers. They were 1 or 2 generations from a known clean or certified source. The crop was inspected by eye and rogued.",
     "best": "Certified or quality-declared seed tubers from a recognised, disease-tested or virus-indexed source"
    },
    {
     "name": "Disease management (late blight and other field disease)",
     "weight": 18,
     "bad": "Susceptible variety, no fungicide programme, no field monitoring despite cool, humid blight weather",
     "ok": "Fungicide was applied only after late blight symptoms were visible. The crop was checked for disease only moderately often.",
     "best": "Preventive programme run through the cool-humid spells, active field scouting, and a less-susceptible variety where one is available"
    },
    {
     "name": "Irrigation management",
     "weight": 15,
     "bad": "Tuber initiation or bulking irrigation missed or badly delayed, or the ridge waterlogged",
     "ok": "Irrigation was slightly late or uneven during tuber initiation or bulking, but no irrigation was missed.",
     "best": "Soil moisture held steady through tuber initiation and bulking - never allowed below about 60% of available moisture, and never waterlogged"
    },
    {
     "name": "Macronutrient nutrition (potash and nitrogen timing)",
     "weight": 12,
     "bad": "Potash well below the local optimum, or nitrogen timing ignored - heavy late nitrogen delaying maturity",
     "ok": "Potash was applied at less than the optimum dose. Nitrogen was applied at about the right time but was not split to match the crop’s period of highest demand.",
     "best": "Potash applied at the optimum for calcareous ground, with nitrogen split to match peak demand at tuber bulking (roughly 42-70 days after planting)"
    },
    {
     "name": "Insect-pest management (aphids and tuber moth)",
     "weight": 10,
     "bad": "No scouting and no control, with aphids or tuber moth present in the crop",
     "ok": "Insecticide was applied only after the infestation or damage was visible.",
     "best": "Regular scouting with timely control - early-season aphid control to limit virus spread, and enough soil cover on the ridge to keep tuber moth off the tubers"
    },
    {
     "name": "Hilling (earthing up) and land preparation",
     "weight": 6,
     "bad": "Not hilled, or hilled so late that tubers were exposed and greened",
     "ok": "The crop was hilled (earthed up), but late or with incomplete cover.",
     "best": "Ridges built up at the right stage and kept up, with no tuber exposed to light"
    },
    {
     "name": "Micronutrient and soil fertility (calcium, zinc, boron)",
     "weight": 6,
     "bad": "No micronutrient applied on soil known or likely to be short - typical Punjab calcareous ground",
     "ok": "Micronutrients were applied only in part or not regularly.",
     "best": "Calcium, zinc and boron applied against a soil test or the known regional deficiency pattern"
    },
    {
     "name": "Seed rate and plant spacing",
     "weight": 5,
     "bad": "Spacing or seed rate far outside the recommended range - overcrowded or too sparse - leaving a poor stand",
     "ok": "The spacing or seed rate differed moderately from the recommendation.",
     "best": "Within the recommended spacing and seed rate for the variety and the seed tuber size used"
    },
    {
     "name": "Planting time",
     "weight": 5,
     "bad": "Planted well outside the recommended window for the area - risking frost at emergence or heat at tuberisation",
     "ok": "The crop was planted slightly outside the best planting period.",
     "best": "Planted inside the recommended window for that season and growing area, autumn or spring"
    },
    {
     "name": "Harvest timing and post-harvest handling",
     "weight": 3,
     "bad": "Harvest well past maturity, or tubers stored without curing or ventilation - weight loss, sprouting or moth damage follows",
     "ok": "The harvest was timed reasonably well, but the tubers were not fully cured or the storage practice was incomplete.",
     "best": "Lifted at physiological maturity, properly cured, and stored somewhere ventilated at the right temperature"
    }
   ]
  }
 }
};
