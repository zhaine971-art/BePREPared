# BePREPared

BePREPared is a phone-first web app for a family of four (2 adults, an 8-year-old girl and a 4-year-old boy) to track water, food and emergency checklists.

It is a small offline-capable web app (PWA). There is no build step and no server. Your data is stored on your phone only.

**Live app:** https://zhaine971-art.github.io/BePREPared/

## Features

- **Supplies (water, drinks, food and other)** – enter what you have on hand with an amount and a unit (oz, lb, fl oz, quarts, gallons, cups, liters, cans, boxes and more). **Drinks** (juice, coffee, tea, sports drinks) and **Other** (herbs, spices, dry mixes, condiments) have their own totals. They do not count toward the water or food goals.
- **Backup** – **Export data** on the Home tab saves your family, supplies and checklists to a file. **Import data** loads that file back on this phone or a new phone. Import replaces the data on the phone.
- **Like items add together** – a 15 oz can of peas and a quart jar of canned peas go into one "Peas" group with a combined total, and the group still shows every entry below the total.
- **Edit and take out** – use − to take one out, or the pencil to change the exact amount. When an entry reaches 0 it is marked **Needs replenish**, the app shows a replenish list and a dot on the Supplies tab. Tap **Restock** to put it back.
- **Base needs for 3 days, 1 week, 2 weeks, 30 days, 60 days, 90 days and 6 months** – compares each time frame with what you have and shows how much water and food you still need.
- **Example sentence** – "A family of 4 needs 10.2 gal of water to survive 3 days. You have 4 gal, so you need 6.2 gal more."
- **First Aid & Medicine list** – quantities on hand compared with a target for a family of four.
- **Bug-Out Bag checklist** – ready-made for two adults, an 8-year-old girl and a 4-year-old boy.
- **Car emergency kit checklist** and a **Work make-it-home checklist**.
- **Extra ideas** – home prep items for longer emergencies.
- **Add your own checklist items**, and **edit your family** (names and ages) so needs match your household.
- Works offline, installs to the home screen, and has its own app icon.

## How needs are calculated

| Item | Per person per day |
| --- | --- |
| Water | 1 gallon (128 fl oz) for drinking and basic hygiene |
| Food | 2 lb (about 2,000–2,400 calories) |

Children need less. Each person counts as a share of an adult:

| Age | Share |
| --- | --- |
| Under 4 | 0.6 |
| 4–8 | 0.7 |
| 9–13 | 0.85 |
| 14 and up | 1.0 |

Example: 2 adults + girl (8) + boy (4) = 1 + 1 + 0.7 + 0.7 = **3.4 shares**. That is **3.4 gal of water and 6.8 lb of food per day**. For 3 days that is 10.2 gal and 20.4 lb.

Food in jars or quarts counts as 2 lb per quart (about the weight of home-canned food with liquid). Food entered by count (cans, boxes, packets) is tracked on each item but is not added to the weight total. Enter food in oz or lb to count it.

These figures follow common FEMA Ready.gov and American Red Cross guidance (at least 1 gallon of water per person per day, 3-day emergency kit, food supply). Hot weather, pregnancy, illness or nursing may need more water. Check your local guidance for your area.

## Install on a phone

1. Open https://zhaine971-art.github.io/BePREPared/ in the phone browser.
2. **iPhone (Safari):** tap Share, then **Add to Home Screen**.
3. **Android (Chrome):** tap the menu (⋮), then **Install app** or **Add to Home screen**.
4. Open BePREPared from the home screen icon. It works without internet after the first visit.

Your entries are saved in the phone's browser storage. Clearing the browser data for the site removes them. Use **Export data** on the Home tab to keep a backup file.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8765 --bind 127.0.0.1
# then open http://127.0.0.1:8765/
```

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | App shell and bottom tab bar |
| `styles.css` | Phone-first styles |
| `data.js` | Units, base needs, presets and checklist items |
| `app.js` | State, calculations and screens |
| `sw.js` | Service worker for offline use |
| `manifest.webmanifest` | Installable app info |
| `icons/` | App icon (SVG and PNG sizes) |
| `tools/make-icons.py` | Renders the PNG icons with Pillow |

## Research notes (bug-out bag and checklists)

The built-in lists were put together from common FEMA Ready.gov and American Red Cross recommendations, with additions for this family:

- **Water and food** – 3-day supply of no-cook food, water (1 gal per person per day), filter or purification tablets, cups and utensils, kid-friendly snacks and spill-proof cups.
- **Documents and money** – copies of IDs, birth certificates, insurance cards, emergency contacts, a printed family plan, cash in small bills and spare keys.
- **Clothing** – a full change of clothes, sturdy shoes and rain gear for each person (different for each adult and each child), plus warm layers.
- **Shelter and warmth** – mylar blankets, sleeping bags or blankets, a tarp, paracord, duct tape, plastic sheeting and heavy garbage bags.
- **Light and power** – flashlights or headlamps for each person, spare batteries, a charged power bank, cables, a NOAA weather radio, lighters and glow sticks.
- **Tools** – multi-tool, small tool kit, paper map and compass, whistles, work gloves, a gas shut-off wrench.
- **Hygiene and sanitation** – toilet paper, hand sanitizer, soap, toothbrushes, towels, feminine hygiene products, pull-ups and wipes for the 4-year-old.
- **For the 8-year-old girl** – comfort item, coloring book or a small toy, a favorite book, an ID card with parents' phone numbers and allergies, her medicine and snacks.
- **For the 4-year-old boy** – comfort item, quiet toys or a board book, an ID card, his medicine (children's dose), snacks, a spill-proof cup and a spoon.
- **Car kit** – jumper cables, spare tire and jack, inflator, warning triangles, reflective vest, flashlight, first aid kit, fire extinguisher, water and snacks, blankets, phone charger, paper map, window breaker, winter gear, and checks for car seats and the kids' items.
- **Work make-it-home kit** – walking shoes and socks, a small bag, a printed walking route, water and snacks, a light, rain gear, a warm layer, a reflective vest, first aid, personal medicine, a power bank, cash, a mask, purification tablets and spare keys.
- **Extra ideas** – water storage, a water filter, a power station or generator, fuel, a safe heat source, a bucket toilet, a camp stove, two-way radios, smoke and CO detectors, spare glasses, documents in a fireproof safe, and rotating supplies every 6 months.

## Icon

The icon is a white shield with a teal water drop and a check mark on a green background. It is defined in `icons/icon.svg` and rendered to PNG by `tools/make-icons.py`.
