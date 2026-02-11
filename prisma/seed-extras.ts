import { PrismaClient } from '../src/generated/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database with experts, clubs, and training data...');

    // Seed Experts
    const experts = [
        {
            name: 'Dr. Priya Sharma',
            title: 'Sports Nutritionist & Dietitian',
            bio: 'Dr. Priya Sharma is a certified sports nutritionist with over 12 years of experience working with elite athletes. She specializes in creating personalized nutrition plans for endurance athletes, helping them optimize performance and recovery. Her evidence-based approach has helped hundreds of runners achieve their personal bests.',
            image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=800&auto=format&fit=crop',
            specialties: ['Sports Nutrition', 'Marathon Training', 'Weight Management', 'Recovery Nutrition'],
            experience: '12 years',
            email: 'priya.sharma@fitnesshub.com',
            phone: '+91 98765 43210',
            instagram: 'https://instagram.com/drpriyanutrition',
            linkedin: 'https://linkedin.com/in/priyasharma',
        },
        {
            name: 'Coach Arjun Mehta',
            title: 'Certified Running Coach',
            bio: 'Arjun Mehta is a IAAF Level 2 certified running coach and former national-level marathon runner. With a personal best of 2:28 in the marathon, he brings elite-level experience to his coaching. He specializes in helping beginners complete their first 5K to training advanced runners for Boston qualification.',
            image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=800&auto=format&fit=crop',
            specialties: ['Marathon Training', 'Speed Work', 'Injury Prevention', 'Race Strategy'],
            experience: '15 years',
            email: 'arjun.mehta@fitnesshub.com',
            phone: '+91 98765 43211',
            instagram: 'https://instagram.com/coacharjunruns',
            twitter: 'https://twitter.com/arjunmehta',
            linkedin: 'https://linkedin.com/in/arjunmehta',
        },
        {
            name: 'Dr. Rajesh Kumar',
            title: 'Sports Physiotherapist',
            bio: 'Dr. Rajesh Kumar is a sports physiotherapist specializing in running-related injuries. With a PhD in Sports Medicine, he has worked with Olympic athletes and professional runners. His holistic approach combines manual therapy, strength training, and biomechanical analysis to prevent and treat injuries.',
            image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=800&auto=format&fit=crop',
            specialties: ['Injury Rehabilitation', 'Biomechanics', 'Strength Training', 'Gait Analysis'],
            experience: '10 years',
            email: 'rajesh.kumar@fitnesshub.com',
            phone: '+91 98765 43212',
            linkedin: 'https://linkedin.com/in/rajeshkumar',
        },
        {
            name: 'Sneha Patel',
            title: 'Yoga & Flexibility Coach',
            bio: 'Sneha Patel is a certified yoga instructor and flexibility coach who specializes in working with endurance athletes. Her yoga-for-runners program has helped thousands of athletes improve their flexibility, reduce injury risk, and enhance recovery. She combines traditional yoga with sports-specific stretching.',
            image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop',
            specialties: ['Yoga for Runners', 'Flexibility Training', 'Recovery', 'Mindfulness'],
            experience: '8 years',
            email: 'sneha.patel@fitnesshub.com',
            phone: '+91 98765 43213',
            instagram: 'https://instagram.com/snehayogaruns',
            facebook: 'https://facebook.com/snehapatelyoga',
        },
        {
            name: 'Coach Vikram Singh',
            title: 'Triathlon Coach',
            bio: 'Vikram Singh is an Ironman finisher and certified triathlon coach with expertise in all three disciplines. He has coached athletes from beginners to Ironman qualifiers. His structured training programs focus on building endurance, improving technique, and balancing swim-bike-run training.',
            image: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=800&auto=format&fit=crop',
            specialties: ['Triathlon Training', 'Swimming Technique', 'Cycling', 'Transition Training'],
            experience: '11 years',
            email: 'vikram.singh@fitnesshub.com',
            phone: '+91 98765 43214',
            instagram: 'https://instagram.com/coachvikramtri',
            twitter: 'https://twitter.com/vikramtri',
        },
        {
            name: 'Meera Iyer',
            title: 'Mental Performance Coach',
            bio: 'Meera Iyer is a sports psychologist specializing in mental performance for endurance athletes. She helps runners and triathletes develop mental toughness, overcome race anxiety, and maintain motivation. Her mindfulness-based approach has helped athletes break through mental barriers.',
            image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=800&auto=format&fit=crop',
            specialties: ['Sports Psychology', 'Mental Toughness', 'Race Preparation', 'Motivation'],
            experience: '9 years',
            email: 'meera.iyer@fitnesshub.com',
            phone: '+91 98765 43215',
            linkedin: 'https://linkedin.com/in/meeraiyer',
        },
    ];

    console.log('Creating experts...');
    // Delete existing experts first
    await prisma.expert.deleteMany({});

    await prisma.expert.createMany({
        data: experts,
    });
    console.log(`✅ Created ${experts.length} experts`);

    // Seed Clubs
    const clubs = [
        {
            slug: 'mumbai-runners',
            name: 'Mumbai Runners Club',
            description: 'Mumbai Runners Club is the largest running community in Mumbai with over 5,000 active members. We organize weekly group runs, training sessions, and social events. Whether you\'re a beginner or an experienced marathoner, you\'ll find your tribe here. Join us for early morning runs at Marine Drive, trail runs in Sanjay Gandhi National Park, and speed sessions at the track.',
            logo: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=400&auto=format&fit=crop',
            location: 'Mumbai, Maharashtra',
            website: 'https://mumbairunners.com',
            instagram: 'https://instagram.com/mumbairunners',
            facebook: 'https://facebook.com/mumbairunnersclub',
            email: 'info@mumbairunners.com',
            phone: '+91 98765 00001',
        },
        {
            slug: 'bangalore-cyclists',
            name: 'Bangalore Cycling Club',
            description: 'Bangalore Cycling Club is a vibrant community of cycling enthusiasts. We organize weekend rides, cycling tours, and training camps. From leisurely city rides to challenging hill climbs, we cater to all levels. Our members have completed events like Ironman, BRM, and Tour de India. Join us to explore Karnataka on two wheels!',
            logo: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?q=80&w=400&auto=format&fit=crop',
            location: 'Bangalore, Karnataka',
            website: 'https://bangalorecycling.com',
            instagram: 'https://instagram.com/blrcycling',
            twitter: 'https://twitter.com/blrcycling',
            email: 'info@bangalorecycling.com',
            phone: '+91 98765 00002',
        },
        {
            slug: 'delhi-triathletes',
            name: 'Delhi Triathlon Club',
            description: 'Delhi Triathlon Club is the premier triathlon community in North India. We provide structured training in swimming, cycling, and running. Our experienced coaches help athletes prepare for sprint, Olympic, and Ironman distance races. We have access to swimming pools, cycling routes, and running tracks across Delhi NCR.',
            logo: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?q=80&w=400&auto=format&fit=crop',
            location: 'Delhi, NCR',
            website: 'https://delhitriathlon.com',
            instagram: 'https://instagram.com/delhitriclub',
            facebook: 'https://facebook.com/delhitriathlonclub',
            email: 'info@delhitriathlon.com',
            phone: '+91 98765 00003',
        },
        {
            slug: 'pune-trail-runners',
            name: 'Pune Trail Runners',
            description: 'Pune Trail Runners is dedicated to exploring the beautiful trails around Pune and the Western Ghats. We organize weekly trail runs, ultra-marathon training, and mountain running workshops. Our community includes beginners to ultra-runners who have completed 100-mile races. Experience the joy of running in nature with us!',
            logo: 'https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=400&auto=format&fit=crop',
            location: 'Pune, Maharashtra',
            website: 'https://punetrailrunners.com',
            instagram: 'https://instagram.com/punetrailrunners',
            email: 'info@punetrailrunners.com',
            phone: '+91 98765 00004',
        },
        {
            slug: 'chennai-swimmers',
            name: 'Chennai Swimming Club',
            description: 'Chennai Swimming Club offers professional swimming training for all ages and levels. From learning to swim to competitive swimming and open water swimming, we cover it all. Our Olympic-sized pool and experienced coaches provide the perfect environment for swimmers. We also organize open water swimming events at Marina Beach.',
            logo: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?q=80&w=400&auto=format&fit=crop',
            location: 'Chennai, Tamil Nadu',
            website: 'https://chennaiswimming.com',
            instagram: 'https://instagram.com/chennaiswimmers',
            facebook: 'https://facebook.com/chennaiswimmingclub',
            email: 'info@chennaiswimming.com',
            phone: '+91 98765 00005',
        },
        {
            slug: 'hyderabad-fitness',
            name: 'Hyderabad Fitness Community',
            description: 'Hyderabad Fitness Community is a multi-sport club offering running, cycling, swimming, and functional fitness. We believe in holistic fitness and organize cross-training sessions, nutrition workshops, and wellness events. Our inclusive community welcomes everyone from beginners to elite athletes. Join us for a healthier lifestyle!',
            logo: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=400&auto=format&fit=crop',
            location: 'Hyderabad, Telangana',
            website: 'https://hyderabadfitness.com',
            instagram: 'https://instagram.com/hydfitness',
            twitter: 'https://twitter.com/hydfitness',
            email: 'info@hyderabadfitness.com',
            phone: '+91 98765 00006',
        },
    ];

    console.log('Creating clubs...');
    // Delete existing clubs first
    await prisma.club.deleteMany({});

    await prisma.club.createMany({
        data: clubs,
    });
    console.log(`✅ Created ${clubs.length} clubs`);

    console.log('✅ Seeding completed successfully!');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
