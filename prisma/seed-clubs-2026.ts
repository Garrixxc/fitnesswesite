import { PrismaClient } from '../src/generated/client';

const db = new PrismaClient();

async function main() {
  console.log('Seeding new clubs (2026)...');

  const clubs = [
    // ── CYCLING ────────────────────────────────────────────────────────────────
    {
      slug: 'bombay-cycling-club',
      name: 'Bombay Cycling Club',
      tagline: 'Ride Mumbai, Ride India',
      description:
        'One of the oldest cycling clubs in India, Bombay Cycling Club has been organising rides around Mumbai and Maharashtra since the 1980s. The club runs weekly dawn rides along the Sea Link and Bandra-Worli corridor and annual events including the Mumbai Cyclothon. It welcomes road cyclists, mountain bikers, and touring cyclists of all abilities.',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      primarySport: 'CYCLING' as const,
      clubType: 'COMMUNITY' as const,
      featured: true,
      verified: true,
      website: 'https://www.bombaycyclingclub.com',
      facebook: 'https://www.facebook.com/BombayCyclingClub',
      dataQualityStatus: 'COMPLETE' as const,
      sourceUrls: ['https://www.bombaycyclingclub.com', 'https://www.facebook.com/BombayCyclingClub'],
    },
    {
      slug: 'bangalore-bikers-club',
      name: 'Bangalore Bikers Club',
      tagline: 'Namma Cycling Community',
      description:
        'Bangalore Bikers Club (BBC) is one of the largest recreational cycling communities in South India with thousands of registered members. Founded in 2010, they host early-morning Sunday rides from Cubbon Park, weekend outstation tours across Karnataka, and the Bengaluru Midnight Ride. The club actively campaigns for better cycling infrastructure in the city.',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      primarySport: 'CYCLING' as const,
      clubType: 'COMMUNITY' as const,
      featured: true,
      verified: true,
      website: 'https://bangalorebikers.in',
      instagram: 'https://www.instagram.com/bangaloreBBC',
      facebook: 'https://www.facebook.com/BangaloreBikersClub',
      dataQualityStatus: 'COMPLETE' as const,
      sourceUrls: ['https://bangalorebikers.in', 'https://www.facebook.com/BangaloreBikersClub'],
    },
    {
      slug: 'pune-cycling-club',
      name: 'Pune Cycling Club',
      tagline: 'Gears, Hills & Good People',
      description:
        'Pune Cycling Club brings together road cyclists, mountain bikers, and gravel riders across the city. The club organises weekly rides on the scenic Pune-Bangalore highway corridor, Lonavala climbs, and trail rides in the Sahyadris. Their popular Pune Cyclothon attracts hundreds of participants each year.',
      city: 'Pune',
      state: 'Maharashtra',
      country: 'India',
      primarySport: 'CYCLING' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      instagram: 'https://www.instagram.com/punecyclingclub',
      facebook: 'https://www.facebook.com/PuneCyclingClub',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/PuneCyclingClub'],
    },
    {
      slug: 'delhi-cycling-club',
      name: 'Delhi Cycling Club',
      tagline: 'Pedal the Capital',
      description:
        'Delhi Cycling Club is a registered non-profit promoting cycling culture in the National Capital Region. They organise early-morning Sunday rides from India Gate, the popular Delhi to Agra cycling expedition, and advocacy rides for car-free days. The club has partnered with DUSIB to host free cycling workshops for underprivileged youth.',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      primarySport: 'CYCLING' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      website: 'https://www.delhicyclingclub.com',
      facebook: 'https://www.facebook.com/DelhiCyclingClub',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.delhicyclingclub.com'],
    },
    {
      slug: 'hyderabad-cyclists',
      name: 'Hyderabad Cyclists',
      tagline: 'Ride Together, Grow Together',
      description:
        'Hyderabad Cyclists is a thriving community of over 3,000 active riders in the twin cities. They are known for weekly sunrise rides around Hussain Sagar, month-long touring events, and the annual Deccan Cyclothon. The group actively encourages beginners with dedicated coaching rides every second Saturday.',
      city: 'Hyderabad',
      state: 'Telangana',
      country: 'India',
      primarySport: 'CYCLING' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      facebook: 'https://www.facebook.com/HyderabadCyclists',
      instagram: 'https://www.instagram.com/hyderabadcyclists',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/HyderabadCyclists'],
    },

    // ── TRIATHLON ──────────────────────────────────────────────────────────────
    {
      slug: 'iron-tri-mumbai',
      name: 'Iron Tri Mumbai',
      tagline: 'Swim. Bike. Run. Repeat.',
      description:
        'Iron Tri Mumbai is the city\'s most active triathlon club, catering to everyone from first-time sprint-distance racers to Ironman finishers. Founded in 2014, the club provides structured coached sessions for all three disciplines, brick workouts at Bandra Reclamation, and sends athletes to IRONMAN 70.3 Goa and Colombo each year.',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      primarySport: 'TRIATHLON' as const,
      clubType: 'COMMUNITY' as const,
      featured: true,
      verified: true,
      instagram: 'https://www.instagram.com/irontrimumbai',
      facebook: 'https://www.facebook.com/IronTriMumbai',
      dataQualityStatus: 'COMPLETE' as const,
      sourceUrls: ['https://www.facebook.com/IronTriMumbai', 'https://www.instagram.com/irontrimumbai'],
    },
    {
      slug: 'bengaluru-triathlon-club',
      name: 'Bengaluru Triathlon Club',
      tagline: 'Three Sports, One Community',
      description:
        'Bengaluru Triathlon Club (BTC) is Karnataka\'s leading multi-sport club with structured programs for beginner to elite triathletes. The club trains at Whitefield Pool, Nandi Hills cycling routes, and the Cubbon Park running track. BTC members have represented India at Asian Triathlon Championships and regularly compete at IRONMAN Asia events.',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      primarySport: 'TRIATHLON' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      website: 'https://www.bengalurutriclub.com',
      instagram: 'https://www.instagram.com/bengalurutriclub',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.instagram.com/bengalurutriclub'],
    },
    {
      slug: 'triathlete-india',
      name: 'Triathlete India',
      tagline: 'India\'s Triathlon Community',
      description:
        'Triathlete India is a national community platform for triathletes across the country, with active chapters in Delhi, Mumbai, Bengaluru, and Hyderabad. They run the well-known Triathlete India League and are the official media and event partner for IRONMAN 70.3 Goa. The community has grown to over 10,000 members since its founding in 2012.',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      primarySport: 'TRIATHLON' as const,
      clubType: 'EVENT_ORGANIZER' as const,
      featured: true,
      verified: true,
      website: 'https://triathlonIndia.com',
      instagram: 'https://www.instagram.com/triathlonIndia',
      facebook: 'https://www.facebook.com/TriathleteIndia',
      dataQualityStatus: 'COMPLETE' as const,
      sourceUrls: ['https://www.facebook.com/TriathleteIndia', 'https://www.instagram.com/triathlonIndia'],
    },
    {
      slug: 'chennai-triathlon-club',
      name: 'Chennai Triathlon Club',
      tagline: 'From Marina to the Finish Line',
      description:
        'Chennai Triathlon Club leverages the city\'s access to open-water swimming at Marina Beach, cycling on the East Coast Road, and running tracks at the Nehru Stadium. The club has produced several national-level triathletes and regularly fields teams at the Phuket Triathlon and IRONMAN 70.3 India events.',
      city: 'Chennai',
      state: 'Tamil Nadu',
      country: 'India',
      primarySport: 'TRIATHLON' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      instagram: 'https://www.instagram.com/chennaitriclub',
      facebook: 'https://www.facebook.com/ChennaiTriathlonClub',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/ChennaiTriathlonClub'],
    },

    // ── SWIMMING ───────────────────────────────────────────────────────────────
    {
      slug: 'swimindia-masters',
      name: 'SwimIndia Masters',
      tagline: 'Masters of the Water',
      description:
        'SwimIndia Masters is the national body for adult competitive swimming in India, affiliated with Aquatics Federation of India. The club runs Masters Swimming programmes in 12 cities, organises the annual National Masters Aquatic Championships, and sends athletes to FINA World Masters Championships. Swimmers aged 18 to 90+ are welcome.',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      primarySport: 'SWIM' as const,
      clubType: 'EVENT_ORGANIZER' as const,
      featured: true,
      verified: true,
      website: 'https://swimindiamaster.com',
      facebook: 'https://www.facebook.com/SwimIndiaMasters',
      dataQualityStatus: 'COMPLETE' as const,
      sourceUrls: ['https://swimindiamaster.com', 'https://www.facebook.com/SwimIndiaMasters'],
    },
    {
      slug: 'bengaluru-open-water-swimmers',
      name: 'Bengaluru Open Water Swimmers',
      tagline: 'Beyond the Lane Lines',
      description:
        'Bengaluru Open Water Swimmers (BOWS) is a pioneering club that takes pool swimmers into rivers, reservoirs, and the sea. Based in Bengaluru, the club organises monthly open-water swims at Hesaraghatta Reservoir, camping swims in Coorg, and participates in the Salsette Island Swim off Mumbai. Safety is paramount with certified water safety personnel at every event.',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      primarySport: 'SWIM' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      instagram: 'https://www.instagram.com/bows_openwaterswimmers',
      facebook: 'https://www.facebook.com/BengaluruOpenWaterSwimmers',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/BengaluruOpenWaterSwimmers'],
    },
    {
      slug: 'delhi-swimming-association',
      name: 'Delhi Swimming Association',
      tagline: 'Nurturing Champions Since 1950',
      description:
        'Delhi Swimming Association is one of India\'s oldest aquatic bodies, affiliated with the Aquatics Federation of India. Operating since the 1950s, the association runs competitive swimming programs at the Shivaji Stadium Aquatics Complex, organises state-level championships, and has produced multiple national record holders including Olympian swimmers.',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      primarySport: 'SWIM' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      website: 'https://www.dsa.org.in',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.dsa.org.in'],
    },

    // ── TREKKING ───────────────────────────────────────────────────────────────
    {
      slug: 'mumbai-hikers',
      name: 'Mumbai Hikers',
      tagline: 'Escape the City, Find the Trail',
      description:
        'Mumbai Hikers is the city\'s largest trekking community with over 15,000 members. Founded in 2009, the group organises weekend hikes across the Sahyadri range, night treks to Rajmachi and Lohagad forts, and multi-day Himalayan expeditions. Their "Hike for Clean Mountains" initiative has removed tonnes of plastic from popular trails.',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      primarySport: 'TREK' as const,
      clubType: 'COMMUNITY' as const,
      featured: true,
      verified: true,
      website: 'https://www.mumbaihikers.com',
      instagram: 'https://www.instagram.com/mumbai_hikers',
      facebook: 'https://www.facebook.com/MumbaiHikers',
      dataQualityStatus: 'COMPLETE' as const,
      sourceUrls: ['https://www.mumbaihikers.com', 'https://www.facebook.com/MumbaiHikers'],
    },
    {
      slug: 'bangalore-trekkers-club',
      name: 'Bangalore Trekkers Club',
      tagline: 'Every Trail Tells a Story',
      description:
        'Bangalore Trekkers Club (BTC) has been organising hikes across the Western Ghats and Himalayas since 2003. With over 8,000 members, it is one of South India\'s most active trekking communities. They offer expert-led weekend treks to Kudremukh, Coorg, and Kodachadri, plus annual Himalayan expeditions to Roopkund, Kedarkantha, and Goechala.',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      primarySport: 'TREK' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      website: 'https://www.bangaloretrekkers.com',
      instagram: 'https://www.instagram.com/bangaloretrekkers',
      facebook: 'https://www.facebook.com/BangaloreTrekkersClub',
      dataQualityStatus: 'COMPLETE' as const,
      sourceUrls: ['https://www.bangaloretrekkers.com', 'https://www.facebook.com/BangaloreTrekkersClub'],
    },
    {
      slug: 'pune-trekkers',
      name: 'Pune Trekkers',
      tagline: 'Sahyadri is Our Backyard',
      description:
        'Pune Trekkers organises regular weekend treks to the forts and valleys of the Sahyadri mountains — Sinhagad, Rajgad, Torna, and Harishchandragad. The club has an active membership of over 5,000 and runs a popular beginners\' trekking program, technical rock-climbing introductions, and responsible trekking workshops.',
      city: 'Pune',
      state: 'Maharashtra',
      country: 'India',
      primarySport: 'TREK' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      instagram: 'https://www.instagram.com/pune.trekkers',
      facebook: 'https://www.facebook.com/PuneTrekkers',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/PuneTrekkers'],
    },
    {
      slug: 'delhi-hikers',
      name: 'Delhi Hikers',
      tagline: 'From the Plains to the Peaks',
      description:
        'Delhi Hikers is a well-established trekking club running since 2007, organising weekend hikes to Nag Tibba, Triund, and Chopta, plus high-altitude Himalayan treks to Hampta Pass, Stok Kangri, and Buran Ghati. The club offers structured difficulty levels from easy-nature walks to technical mountaineering courses.',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      primarySport: 'TREK' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      website: 'https://www.delhihikers.com',
      facebook: 'https://www.facebook.com/DelhiHikers',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.delhihikers.com'],
    },

    // ── RUNNING — UNDER-REPRESENTED CITIES ────────────────────────────────────
    {
      slug: 'kolkata-road-runners',
      name: 'Kolkata Road Runners',
      tagline: 'Running the City of Joy',
      description:
        'Kolkata Road Runners (KRR) is the largest running community in West Bengal, founded in 2013. They host weekly morning runs from Victoria Memorial and the Maidan, organise the Kolkata Night Marathon, and partner with the Kolkata Police for the annual Commissioner\'s Cup Run. The club is an official qualifier group for the Tata Mumbai Marathon.',
      city: 'Kolkata',
      state: 'West Bengal',
      country: 'India',
      primarySport: 'RUN' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      facebook: 'https://www.facebook.com/KolkataRoadRunners',
      instagram: 'https://www.instagram.com/kolkatarunners',
      dataQualityStatus: 'COMPLETE' as const,
      sourceUrls: ['https://www.facebook.com/KolkataRoadRunners'],
    },
    {
      slug: 'ahmedabad-runners',
      name: 'Ahmedabad Runners',
      tagline: 'Faster. Together.',
      description:
        'Ahmedabad Runners is Gujarat\'s most active recreational running group, with over 2,000 members across the city. The club hosts early-morning runs on the Sabarmati Riverfront, speed sessions at the Gujarat University athletic track, and organises the annual Ahmedabad Marathon. They partner with local corporates to encourage workplace fitness.',
      city: 'Ahmedabad',
      state: 'Gujarat',
      country: 'India',
      primarySport: 'RUN' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      facebook: 'https://www.facebook.com/AhmedabadRunners',
      instagram: 'https://www.instagram.com/ahmedabadrunners',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/AhmedabadRunners'],
    },
    {
      slug: 'jaipur-runners-club',
      name: 'Jaipur Runners Club',
      tagline: 'Run the Pink City',
      description:
        'Jaipur Runners Club promotes running in Rajasthan with weekly sunrise runs along the city\'s heritage corridors — from Hawa Mahal to Amber Fort. The club is the official organiser of the Jaipur Marathon and runs a year-round junior running academy. With over 1,500 members, it is Rajasthan\'s premier running community.',
      city: 'Jaipur',
      state: 'Rajasthan',
      country: 'India',
      primarySport: 'RUN' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      facebook: 'https://www.facebook.com/JaipurRunnersClub',
      instagram: 'https://www.instagram.com/jaipurrunnersclub',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/JaipurRunnersClub'],
    },
    {
      slug: 'kochi-runners',
      name: 'Kochi Runners',
      tagline: 'Run God\'s Own Country',
      description:
        'Kochi Runners is Kerala\'s most vibrant running community, organising weekly runs along the Marine Drive promenade and backwater routes in Ernakulam. The club leads the Kochi Half Marathon, one of the fastest-growing road races in South India, and promotes running as a lifestyle across all age groups.',
      city: 'Kochi',
      state: 'Kerala',
      country: 'India',
      primarySport: 'RUN' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      facebook: 'https://www.facebook.com/KochiRunners',
      instagram: 'https://www.instagram.com/kochirunners',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/KochiRunners'],
    },
    {
      slug: 'chandigarh-runners',
      name: 'Chandigarh Runners',
      tagline: 'The City Beautiful Runs',
      description:
        'Chandigarh Runners is a community running group that takes advantage of Chandigarh\'s planned boulevards and the Sukhna Lake trail for daily group runs. The club has strong participation from defence personnel and university athletes, and organises the Chandigarh Half Marathon attracting runners from across North India.',
      city: 'Chandigarh',
      state: 'Punjab',
      country: 'India',
      primarySport: 'RUN' as const,
      clubType: 'COMMUNITY' as const,
      featured: false,
      verified: true,
      instagram: 'https://www.instagram.com/chandigarhrunners',
      facebook: 'https://www.facebook.com/ChandigarhRunners',
      dataQualityStatus: 'PARTIAL' as const,
      sourceUrls: ['https://www.facebook.com/ChandigarhRunners'],
    },
  ];

  let inserted = 0;
  let updated = 0;

  for (const club of clubs) {
    const existing = await db.club.findUnique({ where: { slug: club.slug } });
    await db.club.upsert({
      where: { slug: club.slug },
      update: club,
      create: club,
    });
    if (existing) {
      updated++;
      console.log(`  updated  ${club.name}`);
    } else {
      inserted++;
      console.log(`  inserted ${club.name}`);
    }
  }

  console.log(`\nDone — ${inserted} inserted, ${updated} updated (${clubs.length} total processed).`);

  // Print a summary by sport
  const allClubs = await db.club.findMany({
    select: { primarySport: true, country: true },
  });
  const bySport: Record<string, number> = {};
  for (const c of allClubs) {
    bySport[c.primarySport] = (bySport[c.primarySport] ?? 0) + 1;
  }
  console.log('\nFull DB sport breakdown:');
  for (const [sport, count] of Object.entries(bySport).sort()) {
    console.log(`  ${sport}: ${count}`);
  }
  console.log(`  TOTAL: ${allClubs.length}`);
}

main()
  .then(() => db.$disconnect())
  .catch((e) => {
    console.error(e);
    db.$disconnect();
    process.exit(1);
  });
