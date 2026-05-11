const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const Disaster = require('../models/Disaster');
const Alert = require('../models/Alert');

const disasters = [
  {
    title: 'Magnitude 7.2 Earthquake Strikes Central Turkey',
    description: 'A powerful earthquake measuring 7.2 on the Richter scale has struck central Turkey, causing widespread damage to buildings and infrastructure. Emergency services are responding to multiple collapsed structures in urban areas.',
    category: 'earthquake',
    severity: 5,
    location: { name: 'Ankara, Turkey', lat: 39.9334, lng: 32.8597, country: 'Turkey', region: 'Central Anatolia' },
    source: 'USGS Earthquake Alert',
    sourceType: 'government',
    status: 'active',
    affectedCount: 250000,
    reportedAt: new Date('2026-03-24T14:30:00Z'),
    tags: ['earthquake', 'structural-damage', 'emergency-response'],
    verified: true
  },
  {
    title: 'Devastating Floods Submerge Bangladesh Coastal Regions',
    description: 'Monsoon-driven flooding has submerged large swathes of coastal Bangladesh, displacing over 500,000 people. Satellite imagery shows severe damage to agricultural lands and residential areas.',
    category: 'flood',
    severity: 5,
    location: { name: 'Chittagong, Bangladesh', lat: 22.3569, lng: 91.7832, country: 'Bangladesh', region: 'Chittagong Division' },
    source: 'Reuters News Agency',
    sourceType: 'news',
    status: 'active',
    affectedCount: 520000,
    reportedAt: new Date('2026-03-23T08:15:00Z'),
    tags: ['flood', 'displacement', 'monsoon', 'agriculture-damage'],
    verified: true
  },
  {
    title: 'Wildfire Ravages Southern California Communities',
    description: 'A fast-moving wildfire fueled by Santa Ana winds has burned through 45,000 acres in Southern California, forcing evacuation of multiple communities and threatening critical infrastructure.',
    category: 'wildfire',
    severity: 4,
    location: { name: 'San Bernardino, California', lat: 34.1083, lng: -117.2898, country: 'USA', region: 'California' },
    source: 'Cal Fire Official',
    sourceType: 'government',
    status: 'active',
    affectedCount: 85000,
    reportedAt: new Date('2026-03-22T18:45:00Z'),
    tags: ['wildfire', 'evacuation', 'santa-ana-winds'],
    verified: true
  },
  {
    title: 'Category 4 Hurricane Approaches Gulf Coast',
    description: 'Hurricane Elena, a Category 4 storm with sustained winds of 140 mph, is expected to make landfall along the Gulf Coast within 48 hours. Mandatory evacuations have been ordered for coastal communities.',
    category: 'hurricane',
    severity: 5,
    location: { name: 'New Orleans, Louisiana', lat: 29.9511, lng: -90.0715, country: 'USA', region: 'Gulf Coast' },
    source: 'National Hurricane Center',
    sourceType: 'government',
    status: 'active',
    affectedCount: 1200000,
    reportedAt: new Date('2026-03-24T06:00:00Z'),
    tags: ['hurricane', 'category-4', 'evacuation', 'storm-surge'],
    verified: true
  },
  {
    title: 'Tornado Outbreak Devastates Oklahoma Towns',
    description: 'Multiple tornadoes have touched down across Oklahoma, with the strongest rated EF-4. Several small towns have reported significant damage, with search and rescue operations underway.',
    category: 'tornado',
    severity: 4,
    location: { name: 'Moore, Oklahoma', lat: 35.3395, lng: -97.4867, country: 'USA', region: 'Central Oklahoma' },
    source: 'Twitter - NOAA Storm Prediction',
    sourceType: 'social_media',
    status: 'active',
    affectedCount: 45000,
    reportedAt: new Date('2026-03-21T20:30:00Z'),
    tags: ['tornado', 'ef4', 'search-rescue'],
    verified: true
  },
  {
    title: 'Tsunami Warning Issued After Pacific Undersea Earthquake',
    description: 'A 7.8 magnitude undersea earthquake off the coast of Japan has triggered tsunami warnings for multiple Pacific nations. Evacuation orders have been issued for coastal areas.',
    category: 'tsunami',
    severity: 5,
    location: { name: 'Sendai, Japan', lat: 38.2682, lng: 140.8694, country: 'Japan', region: 'Tohoku' },
    source: 'Japan Meteorological Agency',
    sourceType: 'government',
    status: 'active',
    affectedCount: 350000,
    reportedAt: new Date('2026-03-24T02:15:00Z'),
    tags: ['tsunami', 'earthquake', 'pacific', 'evacuation'],
    verified: true
  },
  {
    title: 'Chemical Plant Explosion in Industrial District',
    description: 'A major explosion at a chemical processing facility has released toxic gases into the atmosphere. A 10-mile exclusion zone has been established and thousands are being evacuated.',
    category: 'industrial',
    severity: 4,
    location: { name: 'Houston, Texas', lat: 29.7604, lng: -95.3698, country: 'USA', region: 'Texas Gulf Coast' },
    source: 'AP News',
    sourceType: 'news',
    status: 'active',
    affectedCount: 75000,
    reportedAt: new Date('2026-03-23T16:00:00Z'),
    tags: ['chemical', 'explosion', 'toxic', 'evacuation'],
    verified: true
  },
  {
    title: 'Severe Drought Worsens Across East Africa',
    description: 'A prolonged drought affecting the Horn of Africa has reached critical levels, threatening food security for millions. Water sources have dried up in multiple regions, and livestock losses are mounting.',
    category: 'drought',
    severity: 4,
    location: { name: 'Nairobi, Kenya', lat: -1.2921, lng: 36.8219, country: 'Kenya', region: 'East Africa' },
    source: 'UNICEF Emergency Report',
    sourceType: 'ngo',
    status: 'active',
    affectedCount: 4500000,
    reportedAt: new Date('2026-03-20T10:00:00Z'),
    tags: ['drought', 'food-security', 'water-crisis', 'africa'],
    verified: true
  },
  {
    title: 'Volcanic Eruption on Mount Etna Disrupts Air Travel',
    description: 'Mount Etna has erupted with significant lava flows and ash clouds reaching 30,000 feet, disrupting air travel across the Mediterranean region and forcing evacuation of nearby communities.',
    category: 'volcanic',
    severity: 3,
    location: { name: 'Catania, Sicily', lat: 37.5079, lng: 15.0830, country: 'Italy', region: 'Sicily' },
    source: 'INGV Volcano Observatory',
    sourceType: 'government',
    status: 'monitoring',
    affectedCount: 120000,
    reportedAt: new Date('2026-03-19T12:30:00Z'),
    tags: ['volcanic', 'eruption', 'air-travel', 'evacuation'],
    verified: true
  },
  {
    title: 'Massive Landslide Buries Village in Nepal',
    description: 'Heavy rainfall has triggered a massive landslide in rural Nepal, burying a village and blocking a major river. Rescue teams are struggling to reach the remote area.',
    category: 'landslide',
    severity: 4,
    location: { name: 'Sindhupalchok, Nepal', lat: 27.9500, lng: 85.7000, country: 'Nepal', region: 'Bagmati Province' },
    source: 'Nepal Red Cross',
    sourceType: 'ngo',
    status: 'active',
    affectedCount: 3200,
    reportedAt: new Date('2026-03-22T04:45:00Z'),
    tags: ['landslide', 'rescue', 'remote-area', 'river-blockage'],
    verified: true
  },
  {
    title: 'Flash Flooding Hits Metro Manila',
    description: 'Intense tropical rainfall has caused severe flash flooding across Metro Manila, with water levels reaching rooftops in some areas. Mass evacuations are underway as the monsoon intensifies.',
    category: 'flood',
    severity: 4,
    location: { name: 'Manila, Philippines', lat: 14.5995, lng: 120.9842, country: 'Philippines', region: 'NCR' },
    source: 'PAGASA Weather Bureau',
    sourceType: 'government',
    status: 'active',
    affectedCount: 890000,
    reportedAt: new Date('2026-03-24T09:00:00Z'),
    tags: ['flood', 'flash-flood', 'monsoon', 'evacuation'],
    verified: true
  },
  {
    title: 'Moderate Earthquake Shakes Northern Italy',
    description: 'A 5.4 magnitude earthquake has rattled northern Italy, causing minor structural damage and momentary panic. Historical buildings in several towns have reported cracks and fallen masonry.',
    category: 'earthquake',
    severity: 2,
    location: { name: 'Bologna, Italy', lat: 44.4949, lng: 11.3426, country: 'Italy', region: 'Emilia-Romagna' },
    source: 'EMSC Earthquake Alert',
    sourceType: 'sensor',
    status: 'monitoring',
    affectedCount: 15000,
    reportedAt: new Date('2026-03-23T22:10:00Z'),
    tags: ['earthquake', 'moderate', 'historical-buildings'],
    verified: true
  },
  {
    title: 'Bushfire Season Intensifies in New South Wales',
    description: 'Record-breaking temperatures and dry conditions have fueled a series of bushfires across New South Wales, with multiple fires burning out of control and threatening rural communities.',
    category: 'wildfire',
    severity: 3,
    location: { name: 'Sydney, Australia', lat: -33.8688, lng: 151.2093, country: 'Australia', region: 'New South Wales' },
    source: 'NSW Rural Fire Service',
    sourceType: 'government',
    status: 'active',
    affectedCount: 62000,
    reportedAt: new Date('2026-03-21T07:20:00Z'),
    tags: ['bushfire', 'heat-wave', 'rural-communities'],
    verified: true
  },
  {
    title: 'Cyclone Damages Infrastructure in Mozambique',
    description: 'Tropical Cyclone Freddy has swept across central Mozambique, destroying bridges, roads, and thousands of homes. International aid agencies are mobilizing relief efforts.',
    category: 'hurricane',
    severity: 4,
    location: { name: 'Beira, Mozambique', lat: -19.8436, lng: 34.8389, country: 'Mozambique', region: 'Sofala Province' },
    source: 'OCHA Situation Report',
    sourceType: 'ngo',
    status: 'active',
    affectedCount: 430000,
    reportedAt: new Date('2026-03-20T15:00:00Z'),
    tags: ['cyclone', 'infrastructure-damage', 'humanitarian-aid'],
    verified: true
  },
  {
    title: 'Dam Breach Threatens Downstream Communities in Brazil',
    description: 'A mining dam in Minas Gerais state has partially breached, sending a torrent of contaminated water downstream. Emergency evacuations are in progress for several towns along the river.',
    category: 'flood',
    severity: 5,
    location: { name: 'Belo Horizonte, Brazil', lat: -19.9167, lng: -43.9345, country: 'Brazil', region: 'Minas Gerais' },
    source: 'Folha de São Paulo',
    sourceType: 'news',
    status: 'active',
    affectedCount: 180000,
    reportedAt: new Date('2026-03-24T11:30:00Z'),
    tags: ['dam-breach', 'contamination', 'mining', 'evacuation'],
    verified: true
  },
  {
    title: 'Ice Storm Paralyzes Transportation in Quebec',
    description: 'A severe ice storm has brought power lines down across Quebec, leaving hundreds of thousands without electricity and making roads impassable. Emergency shelters have been activated.',
    category: 'other',
    severity: 3,
    location: { name: 'Montreal, Canada', lat: 45.5017, lng: -73.5673, country: 'Canada', region: 'Quebec' },
    source: 'CBC News',
    sourceType: 'news',
    status: 'monitoring',
    affectedCount: 290000,
    reportedAt: new Date('2026-03-22T13:00:00Z'),
    tags: ['ice-storm', 'power-outage', 'transportation'],
    verified: true
  },
  {
    title: 'Heatwave Emergency Declared in Southeast India',
    description: 'Temperatures exceeding 48°C have prompted a heatwave emergency across multiple states in southeastern India. Hospitals are reporting a surge in heat-related illnesses.',
    category: 'other',
    severity: 4,
    location: { name: 'Chennai, India', lat: 13.0827, lng: 80.2707, country: 'India', region: 'Tamil Nadu' },
    source: 'India Meteorological Department',
    sourceType: 'government',
    status: 'active',
    affectedCount: 2100000,
    reportedAt: new Date('2026-03-23T05:00:00Z'),
    tags: ['heatwave', 'health-emergency', 'temperature-record'],
    verified: true
  },
  {
    title: 'Earthquake Swarm Reported Near Yellowstone',
    description: 'Seismologists have detected an unusual swarm of over 200 small earthquakes near Yellowstone National Park. While no immediate danger is reported, monitoring has been intensified.',
    category: 'earthquake',
    severity: 2,
    location: { name: 'Yellowstone, Wyoming', lat: 44.4280, lng: -110.5885, country: 'USA', region: 'Wyoming' },
    source: 'USGS Seismograph Network',
    sourceType: 'sensor',
    status: 'monitoring',
    affectedCount: 5000,
    reportedAt: new Date('2026-03-21T16:45:00Z'),
    tags: ['earthquake-swarm', 'yellowstone', 'seismic-monitoring'],
    verified: true
  },
  {
    title: 'Pandemic Alert: New Respiratory Virus Detected in Southeast Asia',
    description: 'WHO has issued an alert after a new strain of respiratory virus has been detected in multiple Southeast Asian countries. Border screening and contact tracing measures are being rapidly deployed.',
    category: 'pandemic',
    severity: 4,
    location: { name: 'Bangkok, Thailand', lat: 13.7563, lng: 100.5018, country: 'Thailand', region: 'Central Thailand' },
    source: 'WHO Emergency Report',
    sourceType: 'ngo',
    status: 'active',
    affectedCount: 15000,
    reportedAt: new Date('2026-03-24T00:00:00Z'),
    tags: ['pandemic', 'respiratory-virus', 'who-alert', 'border-screening'],
    verified: true
  },
  {
    title: 'Mine Collapse Traps Workers in South Africa',
    description: 'A gold mine shaft has collapsed near Johannesburg, trapping an estimated 40 workers underground. Rescue teams are drilling emergency access shafts.',
    category: 'industrial',
    severity: 4,
    location: { name: 'Johannesburg, South Africa', lat: -26.2041, lng: 28.0473, country: 'South Africa', region: 'Gauteng' },
    source: 'BBC World Service',
    sourceType: 'news',
    status: 'active',
    affectedCount: 2500,
    reportedAt: new Date('2026-03-23T10:30:00Z'),
    tags: ['mine-collapse', 'rescue', 'trapped-workers'],
    verified: true
  },
  {
    title: 'River Flooding Displaces Thousands in Germany',
    description: 'The Rhine and Elbe rivers have overflowed their banks following weeks of heavy rain, flooding numerous towns in central Germany. Emergency services are conducting boat rescues.',
    category: 'flood',
    severity: 3,
    location: { name: 'Cologne, Germany', lat: 50.9375, lng: 6.9603, country: 'Germany', region: 'North Rhine-Westphalia' },
    source: 'DW News',
    sourceType: 'news',
    status: 'active',
    affectedCount: 95000,
    reportedAt: new Date('2026-03-22T08:00:00Z'),
    tags: ['river-flooding', 'rhine', 'rescue-operations'],
    verified: true
  },
  {
    title: 'Volcanic Activity Increases at Mount Pinatubo',
    description: 'Philippine seismologists report increased volcanic tremors and gas emissions at Mount Pinatubo. Alert level has been raised and communities within the danger zone are being prepared for possible evacuation.',
    category: 'volcanic',
    severity: 3,
    location: { name: 'Zambales, Philippines', lat: 15.1429, lng: 120.3496, country: 'Philippines', region: 'Central Luzon' },
    source: 'PHIVOLCS',
    sourceType: 'government',
    status: 'monitoring',
    affectedCount: 40000,
    reportedAt: new Date('2026-03-20T09:00:00Z'),
    tags: ['volcanic', 'pinatubo', 'tremors', 'alert-level'],
    verified: true
  },
  {
    title: 'Severe Flooding in Jakarta After Dam Overflow',
    description: 'Katulampa Dam overflow has sent floodwaters surging through Jakarta, submerging roads and forcing evacuations. Social media reports indicate water levels of 1.5 meters in residential areas.',
    category: 'flood',
    severity: 4,
    location: { name: 'Jakarta, Indonesia', lat: -6.2088, lng: 106.8456, country: 'Indonesia', region: 'DKI Jakarta' },
    source: 'Twitter - Jakarta Emergency',
    sourceType: 'social_media',
    status: 'active',
    affectedCount: 670000,
    reportedAt: new Date('2026-03-24T03:30:00Z'),
    tags: ['flood', 'dam-overflow', 'urban-flooding', 'evacuation'],
    verified: true
  },
  {
    title: 'Wildfire Threatens Ancient Forest in Amazon',
    description: 'A large wildfire has broken out in the Brazilian Amazon rainforest, threatening critical biodiversity areas. Satellite data shows the fire has consumed over 100,000 hectares of protected forest.',
    category: 'wildfire',
    severity: 4,
    location: { name: 'Manaus, Brazil', lat: -3.1190, lng: -60.0217, country: 'Brazil', region: 'Amazonas' },
    source: 'INPE Satellite Data',
    sourceType: 'sensor',
    status: 'active',
    affectedCount: 28000,
    reportedAt: new Date('2026-03-21T14:00:00Z'),
    tags: ['wildfire', 'amazon', 'deforestation', 'biodiversity'],
    verified: true
  },
  {
    title: 'Earthquake Rattles Mexico City Region',
    description: 'A 6.1 magnitude earthquake has struck south of Mexico City, causing buildings to sway and reports of damage in older structures. No casualties reported but the population is on alert.',
    category: 'earthquake',
    severity: 3,
    location: { name: 'Mexico City, Mexico', lat: 19.4326, lng: -99.1332, country: 'Mexico', region: 'Federal District' },
    source: 'SSN Mexico',
    sourceType: 'sensor',
    status: 'monitoring',
    affectedCount: 42000,
    reportedAt: new Date('2026-03-23T19:20:00Z'),
    tags: ['earthquake', 'mexico-city', 'seismic-activity'],
    verified: true
  },
  {
    title: 'Tropical Storm Brings Heavy Rainfall to Vietnam',
    description: 'Tropical Storm Vamco has brought sustained heavy rainfall to central Vietnam, triggering flash floods and mudslides in mountainous regions. Thousands have been relocated to emergency shelters.',
    category: 'hurricane',
    severity: 3,
    location: { name: 'Da Nang, Vietnam', lat: 16.0544, lng: 108.2022, country: 'Vietnam', region: 'South Central Coast' },
    source: 'Vietnam National Center for Hydro-Meteorological Forecasting',
    sourceType: 'government',
    status: 'active',
    affectedCount: 155000,
    reportedAt: new Date('2026-03-22T11:00:00Z'),
    tags: ['tropical-storm', 'flash-flood', 'mudslide', 'vietnam'],
    verified: true
  },
  {
    title: 'Industrial Gas Leak Forces Evacuation in Mumbai',
    description: 'A major gas leak at a chemical plant on the outskirts of Mumbai has forced the evacuation of over 50,000 residents. Air quality monitors show dangerously high levels of toxic compounds.',
    category: 'industrial',
    severity: 4,
    location: { name: 'Mumbai, India', lat: 19.0760, lng: 72.8777, country: 'India', region: 'Maharashtra' },
    source: 'NDTV Breaking',
    sourceType: 'news',
    status: 'active',
    affectedCount: 58000,
    reportedAt: new Date('2026-03-24T07:15:00Z'),
    tags: ['gas-leak', 'chemical', 'air-quality', 'evacuation'],
    verified: true
  },
  {
    title: 'Snowstorm Disrupts Travel Across Central Europe',
    description: 'An unseasonable late-March snowstorm has dumped over 60cm of snow across central Europe, closing airports and highways. Thousands of travelers are stranded.',
    category: 'other',
    severity: 2,
    location: { name: 'Munich, Germany', lat: 48.1351, lng: 11.5820, country: 'Germany', region: 'Bavaria' },
    source: 'Euro News',
    sourceType: 'news',
    status: 'monitoring',
    affectedCount: 180000,
    reportedAt: new Date('2026-03-23T06:30:00Z'),
    tags: ['snowstorm', 'travel-disruption', 'europe'],
    verified: true
  },
  {
    title: 'Coral Bleaching Emergency on Great Barrier Reef',
    description: 'Marine scientists report the most severe coral bleaching event recorded on the Great Barrier Reef, with 80% of surveyed reefs showing bleaching. Water temperatures remain critically high.',
    category: 'other',
    severity: 3,
    location: { name: 'Cairns, Australia', lat: -16.9186, lng: 145.7781, country: 'Australia', region: 'Queensland' },
    source: 'AIMS Research',
    sourceType: 'sensor',
    status: 'monitoring',
    affectedCount: 0,
    reportedAt: new Date('2026-03-19T08:00:00Z'),
    tags: ['coral-bleaching', 'marine', 'climate', 'reef'],
    verified: true
  },
  {
    title: 'Aftershock Sequence Continues in Turkey',
    description: 'Powerful aftershocks continue to rattle central Turkey following the main 7.2 earthquake. Multiple aftershocks above magnitude 5.0 have caused additional building collapses and hampered rescue efforts.',
    category: 'earthquake',
    severity: 4,
    location: { name: 'Konya, Turkey', lat: 37.8746, lng: 32.4932, country: 'Turkey', region: 'Central Anatolia' },
    source: 'AFAD Turkey',
    sourceType: 'government',
    status: 'active',
    affectedCount: 120000,
    reportedAt: new Date('2026-03-25T01:00:00Z'),
    tags: ['aftershock', 'turkey', 'rescue-operations'],
    verified: true
  },
  // --- INDIA DISASTERS (Added from User Output Data) ---
  {
    title: 'Severe Flood in Assam',
    description: 'A major flood situation has been reported in Assam due to continuous heavy rainfall and river overflow. Several districts are affected, and thousands of people have been displaced. Rescue and relief operations are ongoing.',
    category: 'flood',
    severity: 4,
    location: { name: 'Assam, India', lat: 26.2006, lng: 92.9376, country: 'India', region: 'Northeast India' },
    source: 'NDMA / News Reports',
    sourceType: 'government',
    status: 'resolved',
    affectedCount: 500000,
    reportedAt: new Date('2023-07-15T00:00:00Z'),
    tags: ['flood', 'assam', 'heavy-rainfall'],
    verified: true
  },
  {
    title: 'Cyclone Amphan',
    description: 'Cyclone Amphan caused widespread destruction in coastal areas of West Bengal and Odisha with strong winds and heavy rainfall. Costliest cyclone with huge destruction.',
    category: 'hurricane',
    severity: 5,
    location: { name: 'West Bengal, India', lat: 22.9868, lng: 87.8550, country: 'India', region: 'East India' },
    source: 'IMD / Wikipedia',
    sourceType: 'government',
    status: 'resolved',
    affectedCount: 10000000,
    reportedAt: new Date('2020-05-20T00:00:00Z'),
    tags: ['cyclone', 'amphan', 'west-bengal'],
    verified: true
  },
  {
    title: 'Gujarat Earthquake',
    description: 'A powerful high-magnitude earthquake struck Gujarat causing massive destruction of buildings and infrastructure in Bhuj.',
    category: 'earthquake',
    severity: 5,
    location: { name: 'Bhuj, Gujarat, India', lat: 23.2420, lng: 69.6669, country: 'India', region: 'West India' },
    source: 'Government Data / Slideshare',
    sourceType: 'government',
    status: 'resolved',
    affectedCount: 167000,
    reportedAt: new Date('2001-01-26T03:16:00Z'),
    tags: ['earthquake', 'bhuj', 'massive-destruction'],
    verified: true
  },
  {
    title: 'Kerala Floods',
    description: 'Kerala experienced one of the worst floods due to heavy monsoon rains. Many areas were submerged, 400+ deaths, and people were evacuated to relief camps.',
    category: 'flood',
    severity: 5,
    location: { name: 'Kerala, India', lat: 10.8505, lng: 76.2711, country: 'India', region: 'South India' },
    source: 'State Government / Digit Insurance',
    sourceType: 'government',
    status: 'resolved',
    affectedCount: 1000000,
    reportedAt: new Date('2018-08-16T00:00:00Z'),
    tags: ['flood', 'kerala', 'monsoon'],
    verified: true
  },
  {
    title: 'Indian Ocean Tsunami',
    description: 'A deadly tsunami triggered by an undersea earthquake affected coastal regions of India, especially Tamil Nadu and Andaman & Nicobar Islands. One of the deadliest disasters globally.',
    category: 'tsunami',
    severity: 5,
    location: { name: 'Tamil Nadu, India', lat: 11.1271, lng: 78.6569, country: 'India', region: 'South India' },
    source: 'Disaster Management Authority / BYJU\'S',
    sourceType: 'government',
    status: 'resolved',
    affectedCount: 500000,
    reportedAt: new Date('2004-12-26T00:58:53Z'),
    tags: ['tsunami', 'indian-ocean', 'deadly'],
    verified: true
  },
  {
    title: 'Uttarakhand Flash Floods & Cloudburst',
    description: 'A sudden cloudburst in Uttarakhand led to flash floods and landslides. Thousands of deaths, lots of damage to roads and houses. Rescue teams deployed.',
    category: 'flood',
    severity: 5,
    location: { name: 'Kedarnath, Uttarakhand, India', lat: 30.7346, lng: 79.0669, country: 'India', region: 'North India' },
    source: 'News / NDMA / Jagranjosh',
    sourceType: 'news',
    status: 'resolved',
    affectedCount: 300000,
    reportedAt: new Date('2013-06-16T00:00:00Z'),
    tags: ['flood', 'cloudburst', 'landslide'],
    verified: true
  },
  {
    title: 'Bhopal Gas Tragedy',
    description: 'Toxic gas leak resulted in one of the worst industrial disasters globally, causing thousands of deaths and severe long-term health issues.',
    category: 'industrial',
    severity: 5,
    location: { name: 'Bhopal, MP, India', lat: 23.2599, lng: 77.4126, country: 'India', region: 'Central India' },
    source: 'Government Data',
    sourceType: 'government',
    status: 'resolved',
    affectedCount: 500000,
    reportedAt: new Date('1984-12-02T23:30:00Z'),
    tags: ['industrial-disaster', 'gas-leak', 'bhopal'],
    verified: true
  },
  {
    title: 'Odisha Super Cyclone',
    description: 'One of the deadliest cyclones in history with ~10,000 deaths and massive destruction.',
    category: 'hurricane',
    severity: 5,
    location: { name: 'Odisha, India', lat: 20.9517, lng: 85.0985, country: 'India', region: 'East India' },
    source: 'BYJU\'S',
    sourceType: 'news',
    status: 'resolved',
    affectedCount: 15000000,
    reportedAt: new Date('1999-10-25T00:00:00Z'),
    tags: ['cyclone', 'super-cyclone', 'odisha'],
    verified: true
  },
  {
    title: 'Bihar Flood Crisis',
    description: 'Millions affected and large-scale displacement due to severe river overflow in Bihar.',
    category: 'flood',
    severity: 5,
    location: { name: 'Bihar, India', lat: 25.0961, lng: 85.3131, country: 'India', region: 'East India' },
    source: 'Scribd',
    sourceType: 'news',
    status: 'resolved',
    affectedCount: 22500000,
    reportedAt: new Date('2007-08-01T00:00:00Z'),
    tags: ['flood', 'bihar', 'river-overflow'],
    verified: true
  },
  {
    title: 'Cyclone Tauktae',
    description: 'Strong major cyclone impacting the western coastal regions including Gujarat and Maharashtra.',
    category: 'hurricane',
    severity: 4,
    location: { name: 'West Coast, India', lat: 18.2562, lng: 72.8441, country: 'India', region: 'West India' },
    source: 'Wikipedia',
    sourceType: 'news',
    status: 'resolved',
    affectedCount: 200000,
    reportedAt: new Date('2021-05-14T00:00:00Z'),
    tags: ['cyclone', 'tauktae', 'west-coast'],
    verified: true
  },
  {
    title: 'Malpa Landslide',
    description: 'Heavy rainfall disaster that caused landslides, burying entire villages.',
    category: 'landslide',
    severity: 4,
    location: { name: 'Malpa, Uttarakhand, India', lat: 30.0760, lng: 80.7045, country: 'India', region: 'North India' },
    source: 'BYJU\'S',
    sourceType: 'news',
    status: 'resolved',
    affectedCount: 300,
    reportedAt: new Date('1998-08-18T00:00:00Z'),
    tags: ['landslide', 'malpa', 'heavy-rainfall'],
    verified: true
  }
];

const alerts = [
  {
    title: 'CRITICAL: Category 4 Hurricane Approaching Gulf Coast',
    message: 'Hurricane Elena (Cat 4, 140mph winds) expected to make landfall within 48 hours. Mandatory evacuations ordered for coastal areas of Louisiana and Mississippi.',
    severity: 'critical',
    category: 'hurricane',
    source: 'National Hurricane Center',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Gulf Coast, USA', lat: 29.9511, lng: -90.0715 }
  },
  {
    title: 'CRITICAL: Tsunami Warning - Pacific Region',
    message: 'Tsunami waves up to 10 meters expected following 7.8 magnitude undersea earthquake off Japan. Coastal evacuations ordered for Japan, Taiwan, and Philippines.',
    severity: 'critical',
    category: 'tsunami',
    source: 'Pacific Tsunami Warning Center',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Pacific Ocean', lat: 38.2682, lng: 140.8694 }
  },
  {
    title: 'CRITICAL: Major Earthquake - Turkey 7.2M',
    message: 'Magnitude 7.2 earthquake in central Turkey. Multiple building collapses reported. International search and rescue teams requested. Estimated 250,000+ affected.',
    severity: 'critical',
    category: 'earthquake',
    source: 'USGS',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Ankara, Turkey', lat: 39.9334, lng: 32.8597 }
  },
  {
    title: 'HIGH: Dam Breach Alert - Minas Gerais, Brazil',
    message: 'Mining dam partially breached in Minas Gerais. Contaminated water surging downstream. Immediate evacuation required for riverside communities.',
    severity: 'high',
    category: 'flood',
    source: 'Brazilian Civil Defense',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Belo Horizonte, Brazil', lat: -19.9167, lng: -43.9345 }
  },
  {
    title: 'HIGH: Chemical Plant Explosion - Houston',
    message: 'Major explosion at chemical processing facility. Toxic gas release detected. 10-mile exclusion zone established. Shelter-in-place orders for surrounding areas.',
    severity: 'high',
    category: 'industrial',
    source: 'Texas Emergency Management',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Houston, Texas', lat: 29.7604, lng: -95.3698 }
  },
  {
    title: 'HIGH: WHO Alert - New Respiratory Virus',
    message: 'New respiratory virus strain detected in 5 Southeast Asian countries. Human-to-human transmission confirmed. WHO convening emergency committee.',
    severity: 'high',
    category: 'pandemic',
    source: 'WHO',
    sourceType: 'ngo',
    isRead: false,
    location: { name: 'Bangkok, Thailand', lat: 13.7563, lng: 100.5018 }
  },
  {
    title: 'HIGH: Industrial Gas Leak - Mumbai',
    message: 'Major gas leak at chemical plant. Over 50,000 evacuated. Air quality at hazardous levels. Emergency response teams deployed.',
    severity: 'high',
    category: 'industrial',
    source: 'NDMA India',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Mumbai, India', lat: 19.0760, lng: 72.8777 }
  },
  {
    title: 'MEDIUM: Wildfire Containment Update - California',
    message: 'San Bernardino wildfire now 35% contained. 45,000 acres burned. Wind speeds expected to increase overnight, potentially complicating containment efforts.',
    severity: 'medium',
    category: 'wildfire',
    source: 'Cal Fire',
    sourceType: 'government',
    isRead: false,
    location: { name: 'San Bernardino, CA', lat: 34.1083, lng: -117.2898 }
  },
  {
    title: 'MEDIUM: Flood Waters Rising in Manila',
    message: 'Water levels continue to rise in Metro Manila. Multiple barangays inundated. 890,000 affected. Additional evacuation centers being opened.',
    severity: 'medium',
    category: 'flood',
    source: 'NDRRMC',
    sourceType: 'government',
    isRead: true,
    location: { name: 'Manila, Philippines', lat: 14.5995, lng: 120.9842 }
  },
  {
    title: 'MEDIUM: Heatwave Death Toll Rises in India',
    message: 'Heat-related deaths in southeastern India climbed to 47. Temperatures exceeding 48°C. Hospitals overwhelmed. Water rationing implemented in affected areas.',
    severity: 'medium',
    category: 'other',
    source: 'India Meteorological Department',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Chennai, India', lat: 13.0827, lng: 80.2707 }
  },
  {
    title: 'MEDIUM: Jakarta Flooding Worsens',
    message: 'Katulampa Dam overflow continues to send water through Jakarta. 670,000 affected. Social media reports indicate water levels of 1.5m in some neighborhoods.',
    severity: 'medium',
    category: 'flood',
    source: 'BNPB',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Jakarta, Indonesia', lat: -6.2088, lng: 106.8456 }
  },
  {
    title: 'MEDIUM: Tornado Damage Assessment Ongoing',
    message: 'Assessment teams surveying tornado damage across Oklahoma. Multiple EF-3 and EF-4 tornadoes confirmed. Federal disaster declaration expected.',
    severity: 'medium',
    category: 'tornado',
    source: 'NWS',
    sourceType: 'government',
    isRead: true,
    location: { name: 'Moore, Oklahoma', lat: 35.3395, lng: -97.4867 }
  },
  {
    title: 'LOW: Yellowstone Earthquake Swarm Update',
    message: 'Over 200 small earthquakes detected near Yellowstone. All below magnitude 3.5. Monitoring intensified but no volcanic activity indicated.',
    severity: 'low',
    category: 'earthquake',
    source: 'USGS',
    sourceType: 'sensor',
    isRead: true,
    location: { name: 'Yellowstone, WY', lat: 44.4280, lng: -110.5885 }
  },
  {
    title: 'LOW: Mount Pinatubo Alert Level Raised',
    message: 'Alert level raised from 1 to 2 for Mount Pinatubo. Increased gas emissions and tremors detected. Communities advised to stay vigilant.',
    severity: 'low',
    category: 'volcanic',
    source: 'PHIVOLCS',
    sourceType: 'government',
    isRead: true,
    location: { name: 'Zambales, Philippines', lat: 15.1429, lng: 120.3496 }
  },
  {
    title: 'LOW: Coral Bleaching Emergency Declared',
    message: '80% of surveyed Great Barrier Reef areas showing bleaching. Water temperatures 2°C above seasonal average. Marine scientists calling for urgent intervention.',
    severity: 'low',
    category: 'other',
    source: 'AIMS',
    sourceType: 'sensor',
    isRead: true,
    location: { name: 'Cairns, Australia', lat: -16.9186, lng: 145.7781 }
  },
  {
    title: 'CRITICAL: Aftershock M5.8 Hits Turkey',
    message: 'Strong M5.8 aftershock causes additional building collapses in Konya region. Rescue operations temporarily halted for safety. Revised casualty estimates expected.',
    severity: 'critical',
    category: 'earthquake',
    source: 'AFAD',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Konya, Turkey', lat: 37.8746, lng: 32.4932 }
  },
  {
    title: 'HIGH: Cyclone Freddy Damage Report - Mozambique',
    message: 'Cyclone Freddy destroyed 15,000+ homes, 48 bridges, and 200km of roads in Sofala Province. UN launching $120M emergency appeal.',
    severity: 'high',
    category: 'hurricane',
    source: 'OCHA',
    sourceType: 'ngo',
    isRead: false,
    location: { name: 'Beira, Mozambique', lat: -19.8436, lng: 34.8389 }
  },
  {
    title: 'MEDIUM: Amazon Wildfire Satellite Alert',
    message: 'VIIRS satellite data shows 340 new fire hotspots in the Brazilian Amazon in the last 24 hours. Fire front advancing toward protected indigenous territories.',
    severity: 'medium',
    category: 'wildfire',
    source: 'INPE',
    sourceType: 'sensor',
    isRead: false,
    location: { name: 'Manaus, Brazil', lat: -3.1190, lng: -60.0217 }
  },
  {
    title: 'HIGH: Mine Rescue Update - South Africa',
    message: 'Contact established with 28 of 40 trapped miners. Emergency shaft drilling at 60% depth. Oxygen supply and food being sent through narrow bore holes.',
    severity: 'high',
    category: 'industrial',
    source: 'South Africa DMR',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Johannesburg, SA', lat: -26.2041, lng: 28.0473 }
  },
  {
    title: 'LOW: Nepal Landslide River Blockage',
    message: 'River blockage from Sindhupalchok landslide forming a natural dam. Authorities monitoring water levels. Downstream communities on alert for potential flash flooding.',
    severity: 'low',
    category: 'landslide',
    source: 'Nepal DMG',
    sourceType: 'government',
    isRead: false,
    location: { name: 'Sindhupalchok, Nepal', lat: 27.9500, lng: 85.7000 }
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB for seeding');

    // Clear existing data
    await Promise.all([
      Disaster.deleteMany({}),
      Alert.deleteMany({})
    ]);
    console.log('🗑️  Cleared existing data');

    // Insert seed data
    const insertedDisasters = await Disaster.insertMany(disasters);
    console.log(`📦 Inserted ${insertedDisasters.length} disasters`);

    // Link some alerts to disasters
    const disasterMap = {};
    insertedDisasters.forEach(d => {
      if (!disasterMap[d.category]) disasterMap[d.category] = [];
      disasterMap[d.category].push(d._id);
    });

    const alertsWithRefs = alerts.map(alert => {
      const categoryDisasters = disasterMap[alert.category];
      if (categoryDisasters && categoryDisasters.length > 0) {
        alert.relatedDisaster = categoryDisasters[0];
      }
      return alert;
    });

    const insertedAlerts = await Alert.insertMany(alertsWithRefs);
    console.log(`🔔 Inserted ${insertedAlerts.length} alerts`);

    console.log('\n✨ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    process.exit(1);
  }
};

seedDB();
