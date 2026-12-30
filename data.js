/* BePREPared – built-in data: units, base needs, family, checklists.
   Base numbers follow common FEMA Ready.gov and American Red Cross guidance:
   at least 1 gallon of water per person per day and about 2 lb of food per
   person per day (roughly 2,000–2,500 calories) for a 3-day kit and beyond. */
window.BP_DATA = {
  NEEDS: {
    waterGalPerPersonDay: 1,
    foodLbPerPersonDay: 2,
    kcalPerAdultDay: 2000,
    waterNote: 'At least 1 gallon (128 fl oz) of water per person per day for drinking and basic hygiene. Hot weather, pregnancy, illness or nursing may need more.',
    foodNote: 'About 2 lb of shelf-stable food per person per day, which is about 2,000–2,400 calories of mixed dry and canned food.'
  },

  TIMEFRAMES: [
    { id: '3d',  label: '3 Days',   days: 3 },
    { id: '1w',  label: '1 Week',   days: 7 },
    { id: '2w',  label: '2 Weeks',  days: 14 },
    { id: '30d', label: '30 Days',  days: 30 },
    { id: '60d', label: '60 Days',  days: 60 },
    { id: '90d', label: '90 Days',  days: 90 },
    { id: '6m',  label: '6 Months', days: 180 }
  ],

  DEFAULT_FAMILY: [
    { id: 'p1', name: 'Adult 1', age: 38 },
    { id: 'p2', name: 'Adult 2', age: 38 },
    { id: 'p3', name: 'Girl', age: 8 },
    { id: 'p4', name: 'Boy', age: 4 }
  ],

  /* factor = how much of an adult share a person eats and drinks.
     14+ = 1.0, 9–13 = 0.85, 4–8 = 0.7, under 4 = 0.6 */
  AGE_FACTORS: [
    { maxAge: 3, factor: 0.6, label: 'Under 4' },
    { maxAge: 8, factor: 0.7, label: 'Ages 4–8' },
    { maxAge: 13, factor: 0.85, label: 'Ages 9–13' },
    { maxAge: 200, factor: 1, label: 'Age 14 and up' }
  ],

  /* family: weight = base ounce, volume = base fluid ounce, count = pieces */
  UNITS: {
    oz:     { one: 'oz', many: 'oz', family: 'weight', factor: 1 },
    lb:     { one: 'lb', many: 'lb', family: 'weight', factor: 16 },
    g:      { one: 'g', many: 'g', family: 'weight', factor: 0.035274 },
    kg:     { one: 'kg', many: 'kg', family: 'weight', factor: 35.274 },
    floz:   { one: 'fl oz', many: 'fl oz', family: 'volume', factor: 1 },
    cup:    { one: 'cup', many: 'cups', family: 'volume', factor: 8 },
    pint:   { one: 'pint', many: 'pints', family: 'volume', factor: 16 },
    quart:  { one: 'quart', many: 'quarts', family: 'volume', factor: 32 },
    gallon: { one: 'gallon', many: 'gallons', family: 'volume', factor: 128 },
    l:      { one: 'L', many: 'L', family: 'volume', factor: 33.814 },
    ml:     { one: 'mL', many: 'mL', family: 'volume', factor: 0.033814 },
    can:    { one: 'can', many: 'cans', family: 'count' },
    jar:    { one: 'jar', many: 'jars', family: 'count' },
    box:    { one: 'box', many: 'boxes', family: 'count' },
    pouch:  { one: 'pouch', many: 'pouches', family: 'count' },
    packet: { one: 'packet', many: 'packets', family: 'count' },
    bar:    { one: 'bar', many: 'bars', family: 'count' },
    bottle: { one: 'bottle', many: 'bottles', family: 'count' },
    each:   { one: 'item', many: 'items', family: 'count' }
  },

  WATER_UNITS: ['floz', 'cup', 'pint', 'quart', 'gallon', 'l', 'ml'],
  FOOD_UNITS: [
    { label: 'Weight', units: ['oz', 'lb', 'g', 'kg'] },
    { label: 'Volume', units: ['cup', 'pint', 'quart', 'gallon'] },
    { label: 'Count', units: ['can', 'jar', 'box', 'pouch', 'packet', 'bar', 'each'] }
  ],

  FOOD_PRESETS: [
    { label: '15 oz can', qty: 15, unit: 'oz' },
    { label: '10.5 oz can', qty: 10.5, unit: 'oz' },
    { label: '1 lb bag', qty: 1, unit: 'lb' },
    { label: '5 lb bag', qty: 5, unit: 'lb' },
    { label: '25 lb bag', qty: 25, unit: 'lb' },
    { label: 'Quart jar', qty: 1, unit: 'quart' },
    { label: 'Pint jar', qty: 1, unit: 'pint' },
    { label: 'Packet / box', qty: 1, unit: 'each' }
  ],

  WATER_PRESETS: [
    { label: '1 gal jug', qty: 1, unit: 'gallon' },
    { label: '5 gal jug', qty: 5, unit: 'gallon' },
    { label: '55 gal drum', qty: 55, unit: 'gallon' },
    { label: '16.9 fl oz bottle', qty: 16.9, unit: 'floz' },
    { label: 'Case of 24 bottles', qty: 405.6, unit: 'floz' }
  ],


  FOOD_SUGGESTIONS: [
    'Peas', 'Green beans', 'Corn', 'Carrots', 'Tomatoes', 'Peaches', 'Pears',
    'Rice', 'Oats', 'Flour', 'Pasta', 'Beans', 'Lentils', 'Peanut butter',
    'Tuna', 'Chicken', 'Soup', 'Broth', 'Crackers', 'Granola bars', 'Nuts',
    'Raisins', 'Honey', 'Oil', 'Salt', 'Sugar', 'Powdered milk', 'Coffee'
  ],
  WATER_SUGGESTIONS: ['Drinking water', 'Bottled water'],

  /* Other drinks (juice, coffee, tea, sports drinks ...). They use volume
     units and are tracked apart from drinking water. */
  DRINK_UNITS: ['floz', 'cup', 'pint', 'quart', 'gallon', 'l', 'ml'],
  DRINK_PRESETS: [
    { label: '12 fl oz can', qty: 12, unit: 'floz' },
    { label: '16.9 fl oz bottle', qty: 16.9, unit: 'floz' },
    { label: '1 quart', qty: 1, unit: 'quart' },
    { label: '1/2 gal carton', qty: 0.5, unit: 'gallon' },
    { label: '1 L bottle', qty: 1, unit: 'l' },
    { label: '2 L bottle', qty: 2, unit: 'l' }
  ],
  DRINK_SUGGESTIONS: ['Juice', 'Coffee', 'Tea', 'Sports drink', 'Electrolyte drink', 'Soda', 'Shelf-stable milk', 'Coconut water', 'Lemonade'],

  /* Other supplies: herbs, spices, dry mixes and condiments. They use weight,
     volume or count units and are tracked apart from the food total. */
  OTHER_UNITS: [
    { label: 'Weight', units: ['oz', 'lb', 'g', 'kg'] },
    { label: 'Volume', units: ['floz', 'cup', 'pint', 'quart', 'gallon', 'l', 'ml'] },
    { label: 'Count', units: ['jar', 'bottle', 'packet', 'pouch', 'box', 'can', 'each'] }
  ],
  OTHER_PRESETS: [
    { label: '1 oz', qty: 1, unit: 'oz' },
    { label: '2 oz spice jar', qty: 2, unit: 'oz' },
    { label: '4 oz jar', qty: 4, unit: 'oz' },
    { label: '1 lb bag', qty: 1, unit: 'lb' },
    { label: '1 packet', qty: 1, unit: 'packet' },
    { label: '1 bottle', qty: 1, unit: 'bottle' },
    { label: '12 fl oz bottle', qty: 12, unit: 'floz' }
  ],
  OTHER_SUGGESTIONS: ['Salt', 'Pepper', 'Garlic powder', 'Onion powder', 'Paprika', 'Cumin', 'Chili powder', 'Cinnamon', 'Oregano', 'Basil', 'Bay leaves', 'Curry powder', 'Bouillon cubes', 'Taco seasoning', 'Gravy mix', 'Soup mix', 'Pancake mix', 'Baking powder', 'Yeast', 'Ketchup', 'Mustard', 'Mayonnaise', 'Soy sauce', 'Hot sauce', 'Vinegar', 'BBQ sauce', 'Salad dressing', 'Syrup'],

  LISTS: {
    firstaid: {
      title: 'First Aid & Medicine',
      tab: 'First Aid',
      kind: 'count',
      desc: 'How many you have on hand compared with a good target for a family of four. Type the number you have or use − and +.',
      groups: [
        {
          name: 'First aid kit',
          items: [
            { id: 'fa_bandages', name: 'Adhesive bandages, assorted sizes', need: 40 },
            { id: 'fa_gauze_pads', name: 'Sterile gauze pads, 4×4 in', need: 10 },
            { id: 'fa_gauze_rolls', name: 'Roller gauze bandages', need: 4 },
            { id: 'fa_tape', name: 'Medical tape rolls', need: 2 },
            { id: 'fa_butterfly', name: 'Butterfly wound closures', need: 10 },
            { id: 'fa_ace', name: 'Elastic wrap bandages (ACE)', need: 2 },
            { id: 'fa_cold_pack', name: 'Instant cold packs', need: 2 },
            { id: 'fa_tweezers', name: 'Tweezers', need: 1 },
            { id: 'fa_scissors', name: 'Bandage scissors', need: 1 },
            { id: 'fa_gloves', name: 'Disposable gloves (pairs)', need: 6 },
            { id: 'fa_cpr', name: 'CPR face shield or barrier', need: 2 },
            { id: 'fa_thermometer', name: 'Thermometer', need: 1 },
            { id: 'fa_sling', name: 'Triangular bandages (arm sling)', need: 2 },
            { id: 'fa_pins', name: 'Safety pins', need: 10 },
            { id: 'fa_glucose', name: 'Glucose tablets (for low blood sugar)', need: 1 },
            { id: 'fa_tick', name: 'Tick removal tool', need: 1 },
            { id: 'fa_splint', name: 'Finger splint or SAM splint', need: 1 },
            { id: 'fa_guide', name: 'Printed first aid guide', need: 1 },
            { id: 'fa_box', name: 'First aid kit or box to hold it all', need: 1 }
          ]
        },
        {
          name: 'Wound care',
          items: [
            { id: 'fa_ointment', name: 'Antibiotic ointment (packets or tube)', need: 4 },
            { id: 'fa_wipes', name: 'Antiseptic wipes', need: 20 },
            { id: 'fa_burn', name: 'Burn gel or burn dressings', need: 2 },
            { id: 'fa_saline', name: 'Saline eyewash', need: 1 },
            { id: 'fa_hydro', name: 'Hydrocortisone cream', need: 1 },
            { id: 'fa_aloe', name: 'Aloe vera gel', need: 1 },
            { id: 'fa_eye', name: 'Eye drops', need: 1 },
            { id: 'fa_skin', name: 'Liquid bandage or skin glue', need: 1 }
          ]
        },
        {
          name: 'Medicine',
          items: [
            { id: 'fa_pain_adult', name: 'Adult pain / fever reliever (acetaminophen or ibuprofen)', need: 2 },
            { id: 'fa_pain_kids', name: "Children's pain / fever reliever (chewable or liquid)", need: 2 },
            { id: 'fa_aspirin', name: 'Aspirin, chewable 81 mg (for heart emergencies)', need: 1 },
            { id: 'fa_allergy', name: 'Antihistamine / allergy medicine', need: 1 },
            { id: 'fa_cold', name: 'Cold and flu medicine', need: 1 },
            { id: 'fa_cough', name: 'Cough drops', need: 1 },
            { id: 'fa_diarrhea', name: 'Anti-diarrhea medicine', need: 1 },
            { id: 'fa_stomach', name: 'Antacid / stomach relief', need: 1 },
            { id: 'fa_motion', name: 'Motion sickness medicine', need: 1 },
            { id: 'fa_rehydrate', name: 'Electrolyte or oral rehydration packets', need: 12 },
            { id: 'fa_rx_adult1', name: 'Prescription medicines – Adult 1 (days on hand)', need: 7 },
            { id: 'fa_rx_adult2', name: 'Prescription medicines – Adult 2 (days on hand)', need: 7 },
            { id: 'fa_rx_girl', name: 'Prescription medicines – Girl (days on hand)', need: 7 },
            { id: 'fa_rx_boy', name: 'Prescription medicines – Boy (days on hand)', need: 7 }
          ]
        },
        {
          name: 'Protection & hygiene',
          items: [
            { id: 'fa_sunscreen', name: 'Sunscreen, SPF 30 or higher', need: 2 },
            { id: 'fa_bug', name: 'Insect repellent', need: 2 },
            { id: 'fa_sanitizer', name: 'Hand sanitizer', need: 2 },
            { id: 'fa_masks', name: 'N95 masks', need: 8 },
            { id: 'fa_glove_box', name: 'Nitrile exam gloves (box)', need: 1 }
          ]
        }
      ]
    },

    bugout: {
      title: 'Bug-Out Bag',
      tab: 'Bug-Out Bag',
      kind: 'check',
      desc: 'Packed for 2 adults, an 8-year-old girl and a 4-year-old boy. Check each item when it is in the bag.',
      groups: [
        {
          name: 'Water & food',
          items: [
            { id: 'bo_water', name: 'Water – 3-day supply (1 gal per person per day = 12 gal)' },
            { id: 'bo_filter', name: 'Water filter or purification tablets' },
            { id: 'bo_food', name: 'Food – 3-day supply, no-cook (bars, pouches, ready-to-eat)' },
            { id: 'bo_opener', name: 'Manual can opener' },
            { id: 'bo_utensils', name: 'Cups, bowls and utensils for 4' },
            { id: 'bo_snacks', name: 'Extra snacks for the kids (crackers, fruit pouches, granola bars)' },
            { id: 'bo_kid_bottles', name: 'Spill-proof water bottle for each child (2)' },
            { id: 'bo_gum', name: 'Hard candy or gum (keeps kids calm and thirst down)' }
          ]
        },
        {
          name: 'Documents & money',
          items: [
            { id: 'bo_ids', name: 'Copies of photo IDs for both adults' },
            { id: 'bo_birth', name: 'Copies of birth certificates for both children' },
            { id: 'bo_ssn', name: 'Copies of Social Security cards (kept secure)' },
            { id: 'bo_insurance', name: 'Copies of health and home or renters insurance cards' },
            { id: 'bo_contacts', name: 'Printed emergency contacts (family, doctors, school)' },
            { id: 'bo_plan', name: 'Printed family emergency plan with meet-up places' },
            { id: 'bo_cash', name: 'Cash in small bills ($100+ per adult)' },
            { id: 'bo_keys', name: 'Spare house and car keys' }
          ]
        },
        {
          name: 'Clothing for each person',
          items: [
            { id: 'bo_cl_adult1', name: 'Adult 1 – full change of clothes, sturdy shoes, rain jacket' },
            { id: 'bo_cl_adult2', name: 'Adult 2 – full change of clothes, sturdy shoes, rain jacket' },
            { id: 'bo_cl_girl', name: 'Girl (8) – 3 days of clothes, sturdy shoes, rain jacket' },
            { id: 'bo_cl_boy', name: 'Boy (4) – 3 days of clothes, sturdy shoes, rain jacket' },
            { id: 'bo_socks', name: 'Extra socks and underwear for the whole family' },
            { id: 'bo_layers', name: 'Warm layer or fleece for each person (4)' },
            { id: 'bo_ponchos', name: 'Rain ponchos (4)' },
            { id: 'bo_hats', name: 'Hats and gloves for cold weather' }
          ]
        },
        {
          name: 'Shelter & warmth',
          items: [
            { id: 'bo_mylar', name: 'Emergency mylar blankets (4)' },
            { id: 'bo_sleeping', name: 'Sleeping bags or warm blankets for 4' },
            { id: 'bo_tent', name: 'Tent or tarp with rope' },
            { id: 'bo_paracord', name: 'Paracord, 50 ft' },
            { id: 'bo_duct', name: 'Duct tape' },
            { id: 'bo_sheeting', name: 'Plastic sheeting' },
            { id: 'bo_garbage', name: 'Heavy-duty garbage bags (box)' }
          ]
        },
        {
          name: 'Light & power',
          items: [
            { id: 'bo_flash_adults', name: 'Flashlights or headlamps for both adults (2)' },
            { id: 'bo_flash_kids', name: 'Kid flashlight or glow stick for each child (2)' },
            { id: 'bo_batteries', name: 'Spare batteries, assorted sizes' },
            { id: 'bo_powerbank', name: 'Charged power bank for phones' },
            { id: 'bo_cables', name: 'Phone charging cables (USB-C and Lightning)' },
            { id: 'bo_radio', name: 'NOAA weather radio or hand-crank radio' },
            { id: 'bo_lighters', name: 'Lighters and waterproof matches' },
            { id: 'bo_glow', name: 'Glow sticks (4)' }
          ]
        },
        {
          name: 'Tools',
          items: [
            { id: 'bo_multitool', name: 'Multi-tool or pocket knife' },
            { id: 'bo_toolkit', name: 'Small tool kit (screwdriver, pliers)' },
            { id: 'bo_map', name: 'Paper map of your area and a compass' },
            { id: 'bo_whistles', name: 'Whistles, one per person (4)' },
            { id: 'bo_workgloves', name: 'Work gloves (2 pairs)' },
            { id: 'bo_pen', name: 'Pen, marker and notebook' },
            { id: 'bo_wrench', name: 'Gas shut-off wrench (for the house)' }
          ]
        },
        {
          name: 'Hygiene & sanitation',
          items: [
            { id: 'bo_tp', name: 'Toilet paper roll in a zip bag' },
            { id: 'bo_sanitizer', name: 'Hand sanitizer' },
            { id: 'bo_soap', name: 'Bar soap and body wipes' },
            { id: 'bo_teeth', name: 'Toothbrushes and toothpaste for 4' },
            { id: 'bo_towels', name: 'Small towel or washcloth for each person (4)' },
            { id: 'bo_feminine', name: 'Feminine hygiene products (for Mom and growing girl)' },
            { id: 'bo_pullups', name: 'Pull-ups, diapers and wipes for the 4-year-old' },
            { id: 'bo_sunscreen', name: 'Sunscreen and insect repellent' },
            { id: 'bo_masks', name: 'Dust masks or N95 masks for 4' }
          ]
        },
        {
          name: 'For the 8-year-old girl',
          items: [
            { id: 'bo_girl_comfort', name: 'Comfort item (favorite stuffed animal or blanket)' },
            { id: 'bo_girl_activity', name: 'Coloring book, crayons or a small toy' },
            { id: 'bo_girl_book', name: 'A favorite book' },
            { id: 'bo_girl_card', name: "ID card with her name, parents' phone numbers and allergies" },
            { id: 'bo_girl_med', name: '3-day supply of any medicine she takes' },
            { id: 'bo_girl_snacks', name: 'Snacks she likes' },
            { id: 'bo_girl_hat', name: 'Hat and sunglasses' }
          ]
        },
        {
          name: 'For the 4-year-old boy',
          items: [
            { id: 'bo_boy_comfort', name: 'Comfort item (favorite stuffed animal or blanket)' },
            { id: 'bo_boy_activity', name: 'Small quiet toys, stickers or a board book' },
            { id: 'bo_boy_card', name: "ID card with his name, parents' phone numbers and allergies" },
            { id: 'bo_boy_med', name: "3-day supply of any medicine he takes (children's dose)" },
            { id: 'bo_boy_snacks', name: 'Snacks he likes' },
            { id: 'bo_boy_cup', name: 'Spill-proof cup and small spoon' },
            { id: 'bo_boy_hat', name: 'Hat and sunglasses' }
          ]
        },
        {
          name: 'Medical, for each person',
          items: [
            { id: 'bo_med_adult1', name: 'Adult 1 – 3-day supply of personal medicine' },
            { id: 'bo_med_adult2', name: 'Adult 2 – 3-day supply of personal medicine' },
            { id: 'bo_glasses', name: 'Spare glasses, contacts and solution (if needed)' },
            { id: 'bo_allergy_list', name: 'List of allergies and medical conditions for each person' },
            { id: 'bo_firstaid', name: 'Small first aid kit' }
          ]
        }
      ]
    },

    car: {
      title: 'Car Emergency Kit',
      tab: 'Car',
      kind: 'check',
      desc: 'Keep these in the family car at all times. Check them each season.',
      groups: [
        {
          name: 'Car emergency kit',
          items: [
            { id: 'car_cables', name: 'Jumper cables' },
            { id: 'car_jump', name: 'Portable jump starter (kept charged)' },
            { id: 'car_spare', name: 'Spare tire (inflated) with jack and lug wrench' },
            { id: 'car_inflator', name: '12V tire inflator' },
            { id: 'car_gauge', name: 'Tire pressure gauge' },
            { id: 'car_triangles', name: 'Warning triangles or road flares' },
            { id: 'car_vest', name: 'Reflective safety vest' },
            { id: 'car_flashlight', name: 'Flashlight with fresh batteries' },
            { id: 'car_firstaid', name: 'First aid kit' },
            { id: 'car_extinguisher', name: 'Fire extinguisher (car size)' },
            { id: 'car_water', name: 'Water – at least 1 gallon per family member (4 gal)' },
            { id: 'car_snacks', name: 'Non-perishable snacks and protein bars' },
            { id: 'car_blankets', name: 'Warm blankets (2–3)' },
            { id: 'car_tools', name: 'Basic tool kit, duct tape and WD-40' },
            { id: 'car_charger', name: 'Phone charger and power bank' },
            { id: 'car_map', name: 'Paper map of your area' },
            { id: 'car_docs', name: 'Insurance card and registration in the glove box' },
            { id: 'car_rain', name: 'Rain ponchos' },
            { id: 'car_tp', name: 'Toilet paper roll and wet wipes' },
            { id: 'car_bags', name: 'Garbage bags' },
            { id: 'car_window', name: 'Window breaker and seatbelt cutter' },
            { id: 'car_whistle', name: 'Whistle' },
            { id: 'car_filter', name: 'Water purification tablets' },
            { id: 'car_lighter', name: 'Lighter and matches' },
            { id: 'car_paper', name: 'Pen and notebook' }
          ]
        },
        {
          name: 'Kids in the car',
          items: [
            { id: 'car_seats', name: 'Car seats checked – correct fit, not expired, installed tight' },
            { id: 'car_kids_snacks', name: 'Snacks and spill-proof water cups for the kids' },
            { id: 'car_kids_activity', name: 'Books, toys or coloring for the kids' },
            { id: 'car_kids_blanket', name: 'Small blanket or comfort item for each child' },
            { id: 'car_kids_med', name: "Children's fever / pain medicine and wipes" },
            { id: 'car_pullups', name: 'Pull-ups and wipes (for the 4-year-old)' },
            { id: 'car_kids_hat', name: 'Sun hats and sunscreen for the kids' }
          ]
        },
        {
          name: 'Winter & weather',
          items: [
            { id: 'car_shovel', name: 'Small folding shovel' },
            { id: 'car_icescraper', name: 'Ice scraper and snow brush' },
            { id: 'car_sand', name: 'Kitty litter or traction sand (for ice and mud)' },
            { id: 'car_rags', name: 'Old towels or rags' },
            { id: 'car_hats', name: 'Warm hats, gloves and socks for the family' },
            { id: 'car_fuel', name: 'Keep the gas tank at least half full' }
          ]
        }
      ]
    },

    work: {
      title: 'Work Make-It-Home Kit',
      tab: 'Work',
      kind: 'check',
      desc: 'A small kit for your desk, locker or car so you can walk home or wait safely if something happens at work.',
      groups: [
        {
          name: 'Get-home bag',
          items: [
            { id: 'work_shoes', name: 'Walking shoes and thick socks (kept at work)' },
            { id: 'work_bag', name: 'Small backpack or duffel bag' },
            { id: 'work_route', name: 'Printed map with a walking route home' },
            { id: 'work_water', name: 'Full water bottle (and a spare)' },
            { id: 'work_snacks', name: 'High-energy snacks (bars, nuts, jerky)' },
            { id: 'work_flashlight', name: 'Flashlight or headlamp with fresh batteries' },
            { id: 'work_poncho', name: 'Rain poncho or small umbrella' },
            { id: 'work_jacket', name: 'Warm jacket, hat and gloves (in winter)' },
            { id: 'work_vest', name: 'Reflective high-visibility vest' },
            { id: 'work_firstaid', name: 'Small first aid kit' },
            { id: 'work_blister', name: 'Blister pads or moleskin' },
            { id: 'work_meds', name: '3-day supply of your personal medicine' },
            { id: 'work_charger', name: 'Phone charger and charged power bank' },
            { id: 'work_cash', name: 'Cash in small bills ($20–$40)' },
            { id: 'work_id', name: 'ID and emergency contact card' },
            { id: 'work_multitool', name: 'Multi-tool or pocket knife' },
            { id: 'work_mask', name: 'Dust mask or N95 mask' },
            { id: 'work_filter', name: 'Water purification tablets' },
            { id: 'work_whistle', name: 'Whistle' },
            { id: 'work_glow', name: 'Glow stick or small light stick' },
            { id: 'work_sunscreen', name: 'Hat, sunglasses and sunscreen' },
            { id: 'work_lighter', name: 'Lighter or matches' },
            { id: 'work_key', name: 'Spare house key' },
            { id: 'work_sanitizer', name: 'Hand sanitizer and toilet paper' },
            { id: 'work_notebook', name: 'Notebook and pen' },
            { id: 'work_plan', name: 'Family meet-up plan and out-of-area contact number' }
          ]
        }
      ]
    },

    extras: {
      title: 'Extra Ideas & Home Prep',
      tab: 'Extras',
      kind: 'check',
      desc: 'Good items to add for longer emergencies at home. These are extras beyond the base food, water and checklists.',
      groups: [
        {
          name: 'At home',
          items: [
            { id: 'ex_documents', name: 'Fireproof safe or binder for important documents' },
            { id: 'ex_water_storage', name: 'Food-grade water storage containers or barrels' },
            { id: 'ex_filter', name: 'Family-size water filter or gravity filter' },
            { id: 'ex_power', name: 'Portable power station or generator (kept charged or fueled)' },
            { id: 'ex_fuel', name: 'Extra fuel for generator and cars (stored safely, rotated)' },
            { id: 'ex_heater', name: 'Safe indoor heat source and extra blankets' },
            { id: 'ex_sanitation', name: 'Bucket toilet with bags and lime for sanitation' },
            { id: 'ex_cooking', name: 'Camp stove with extra fuel (use outdoors only)' },
            { id: 'ex_cash', name: 'Emergency cash kept in a safe at home' },
            { id: 'ex_comms', name: 'Two-way radios or a satellite messenger' },
            { id: 'ex_pets', name: 'Pet food, water and leash (if you have pets)' },
            { id: 'ex_fire', name: 'Fire extinguisher on each floor and a CO detector' },
            { id: 'ex_smoke', name: 'Working smoke and carbon monoxide detectors' },
            { id: 'ex_meds_month', name: '30-day supply of prescription medicines' },
            { id: 'ex_glasses', name: 'Spare eyeglasses' },
            { id: 'ex_wrench', name: 'Gas and water shut-off wrench' },
            { id: 'ex_garden', name: 'Seeds and garden basics (for longer emergencies)' },
            { id: 'ex_battery_radio', name: 'Battery or hand-crank NOAA radio' },
            { id: 'ex_plan', name: 'Family emergency plan reviewed and practiced every 6 months' },
            { id: 'ex_contact', name: 'Out-of-area contact known by every family member' },
            { id: 'ex_printed', name: 'Printed copy of this BePREPared inventory and checklists' },
            { id: 'ex_gas', name: 'Keep the car at least half full of gas' },
            { id: 'ex_rotate', name: 'Rotate water and food every 6 months' }
          ]
        }
      ]
    }
  }
};
