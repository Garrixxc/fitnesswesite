import { PrismaClient, Sport, FitnessLevel, WorkoutType, WorkoutIntensity } from '../src/generated/client';

const prisma = new PrismaClient();

async function seedTrainingPlans() {
    console.log('🏃 Seeding training plans...');

    // Delete existing to make truly idempotent
    await prisma.trainingWorkout.deleteMany({});
    await prisma.trainingWeek.deleteMany({});
    await prisma.trainingPlan.deleteMany({});

    // 1. 5K Beginner - 8 weeks
    const fiveKBeginner = await prisma.trainingPlan.create({
        data: {
            title: '5K Beginner',
            slug: '5k-beginner',
            sport: Sport.RUN,
            level: FitnessLevel.BEGINNER,
            description: 'Perfect for first-time runners. Get from couch to 5K in 8 weeks with our structured plan.',
            goal: 'Complete your first 5K race with confidence using walk-run intervals and gradual progression.',
            durationWeeks: 8,
            daysPerWeekMin: 3,
            daysPerWeekMax: 4,
            tags: ['Walk-Run', 'Beginner-Friendly', 'First Race'],
            focusAreas: ['Walk-run intervals', 'Gradual progression', 'Rest day guidance', 'Nutrition tips'],
            isPublished: true,
        },
    });

    // Create weeks and workouts for 5K Beginner
    for (let week = 1; week <= 8; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: fiveKBeginner.id,
                weekNumber: week,
                keySessions: week <= 2 ? ['Walk 2min, Run 1min'] : week <= 4 ? ['Walk 1min, Run 2min'] : ['Run 3-5min intervals'],
                longRunMetric: `${Math.min(20 + week * 2, 30)} minutes`,
                notes: week === 1 ? 'Start slow and focus on completing the time rather than speed.' : week === 8 ? 'Peak week! Trust your training.' : 'Gradually increasing run intervals.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.EASY, duration: `${15 + week * 2}min`, intensity: WorkoutIntensity.EASY, desc: 'Walk-run intervals. Warm up with 5min walk.' },
            { day: 3, type: WorkoutType.EASY, duration: `${15 + week * 2}min`, intensity: WorkoutIntensity.EASY, desc: 'Walk-run intervals. Focus on consistent pace.' },
            { day: 5, type: WorkoutType.LONG, duration: `${20 + week * 2}min`, intensity: WorkoutIntensity.EASY, desc: 'Long walk-run. Go at your own pace.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: fiveKBeginner.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 2. 10K Intermediate - 10 weeks
    const tenKIntermediate = await prisma.trainingPlan.create({
        data: {
            title: '10K Intermediate',
            slug: '10k-intermediate',
            sport: Sport.RUN,
            level: FitnessLevel.INTERMEDIATE,
            description: 'Build endurance and speed for your first or fastest 10K race.',
            goal: 'Complete a 10K race with improved speed and endurance using tempo runs and interval training.',
            durationWeeks: 10,
            daysPerWeekMin: 4,
            daysPerWeekMax: 5,
            tags: ['Speed Work', '10K Training', 'Intervals'],
            focusAreas: ['Tempo runs', 'Interval training', 'Long runs', 'Recovery protocols'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 10; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: tenKIntermediate.id,
                weekNumber: week,
                keySessions: week <= 3 ? ['Easy runs', 'Tempo 20min'] : week <= 7 ? ['Tempo 30min', 'Intervals 6x400m'] : ['Tempo 25min', 'Race pace'],
                longRunMetric: `${6 + week}km`,
                notes: week === 1 ? 'Build your aerobic base with easy running.' : week === 10 ? 'Taper week - trust your training!' : 'Balanced training with speed and endurance.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.EASY, duration: `${30 + week}min`, intensity: WorkoutIntensity.EASY, desc: 'Easy recovery run. Conversational pace.' },
            { day: 2, type: week <= 5 ? WorkoutType.TEMPO : WorkoutType.INTERVAL, duration: week <= 5 ? `${20 + week * 2}min` : `6x400m`, intensity: WorkoutIntensity.MODERATE, desc: week <= 5 ? 'Tempo at comfortably hard pace.' : 'Fast intervals with 200m recovery jog.' },
            { day: 4, type: WorkoutType.EASY, duration: `${35 + week}min`, intensity: WorkoutIntensity.EASY, desc: 'Easy midweek run.' },
            { day: 6, type: WorkoutType.LONG, duration: `${6 + week}km`, intensity: WorkoutIntensity.EASY, desc: 'Long run at easy pace. Build endurance.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: tenKIntermediate.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 3. Half Marathon - 12 weeks
    const halfMarathon = await prisma.trainingPlan.create({
        data: {
            title: 'Half Marathon',
            slug: 'half-marathon',
            sport: Sport.RUN,
            level: FitnessLevel.INTERMEDIATE,
            description: 'Conquer 21.1K with confidence. Structured training for your half marathon goal.',
            goal: 'Successfully complete a half marathon with progressive long runs and smart pacing strategy.',
            durationWeeks: 12,
            daysPerWeekMin: 4,
            daysPerWeekMax: 6,
            tags: ['Half Marathon', 'Endurance', 'Race Strategy'],
            focusAreas: ['Progressive long runs', 'Speed work', 'Hill training', 'Race strategy'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 12; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: halfMarathon.id,
                weekNumber: week,
                keySessions: week <= 4 ? ['Easy runs', 'Tempo 30min'] : week <= 8 ? ['Long run', 'Tempo 40min', 'Hills'] : ['Long run', 'Race pace', 'Easy'],
                longRunMetric: `${10 + week}km`,
                notes: week === 1 ? 'Build your base with consistent easy running.' : week === 12 ? 'Race week! Taper and stay fresh.' : 'Progressive loading with variety.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.EASY, duration: `${40 + week * 2}min`, intensity: WorkoutIntensity.EASY, desc: 'Easy run to start the week.' },
            { day: 2, type: week % 2 === 0 ? WorkoutType.TEMPO : WorkoutType.INTERVAL, duration: week % 2 === 0 ? `35min` : `5x1km`, intensity: WorkoutIntensity.MODERATE, desc: week % 2 === 0 ? 'Tempo at half marathon pace.' : '1km intervals at 10K pace with 2min recovery.' },
            { day: 4, type: WorkoutType.EASY, duration: `45min`, intensity: WorkoutIntensity.EASY, desc: 'Recovery run.' },
            { day: 5, type: week % 3 === 0 ? WorkoutType.CROSS_TRAIN : WorkoutType.EASY, duration: `30-40min`, intensity: WorkoutIntensity.EASY, desc: week % 3 === 0 ? 'Cross-training: cycling or swimming.' : 'Easy shake-out run.' },
            { day: 0, type: WorkoutType.LONG, duration: `${10 + week}km`, intensity: WorkoutIntensity.EASY, desc: 'Long run at easy pace. Practice nutrition and hydration.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: halfMarathon.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 4. Marathon Advanced - 16 weeks
    const marathonAdvanced = await prisma.trainingPlan.create({
        data: {
            title: 'Marathon Advanced',
            slug: 'marathon-advanced',
            sport: Sport.RUN,
            level: FitnessLevel.ADVANCED,
            description: 'Elite-level training for experienced runners targeting a marathon PR.',
            goal: 'Achieve a personal best marathon time with high-mileage training and quality workouts.',
            durationWeeks: 16,
            daysPerWeekMin: 5,
            daysPerWeekMax: 6,
            tags: ['Marathon', 'PR Training', 'High Mileage'],
            focusAreas: ['High mileage weeks', 'Quality workouts', 'Taper strategy', 'Mental preparation'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 16; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: marathonAdvanced.id,
                weekNumber: week,
                keySessions: week <= 6 ? ['Base building', 'Tempo 40min'] : week <= 12 ? ['Long run', 'Marathon pace', 'Intervals'] : ['Taper', 'Race pace', 'Easy'],
                longRunMetric: `${18 + week}km`,
                notes: week === 1 ? 'Solid base building phase.' : week === 16 ? 'Race week! Stay fresh and confident.' : week >= 14 ? 'Taper intelligently.' : 'Peak training phase.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.EASY, duration: `60min`, intensity: WorkoutIntensity.EASY, desc: 'Easy recovery run.' },
            { day: 2, type: WorkoutType.TEMPO, duration: `${30 + Math.min(week * 2, 60)}min`, intensity: WorkoutIntensity.MODERATE, desc: 'Tempo run at marathon effort or slightly faster.' },
            { day: 3, type: WorkoutType.EASY, duration: `45min`, intensity: WorkoutIntensity.EASY, desc: 'Easy midweek run.' },
            { day: 4, type: week % 2 === 0 ? WorkoutType.INTERVAL : WorkoutType.TEMPO, duration: week % 2 === 0 ? `8x800m` : `50min`, intensity: WorkoutIntensity.HARD, desc: week % 2 === 0 ? '800m intervals at 5K pace with 2min recovery.' : 'Sustained tempo effort.' },
            { day: 5, type: WorkoutType.EASY, duration: `40min`, intensity: WorkoutIntensity.EASY, desc: 'Recovery shake-out.' },
            { day: 0, type: WorkoutType.LONG, duration: `${18 + week}km`, intensity: week >= 14 ? WorkoutIntensity.EASY : WorkoutIntensity.MODERATE, desc: 'Long run with marathon pace segments. Practice race nutrition.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: marathonAdvanced.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 5. Sprint Triathlon - 12 weeks
    const sprintTriathlon = await prisma.trainingPlan.create({
        data: {
            title: 'Sprint Triathlon',
            slug: 'sprint-triathlon',
            sport: Sport.TRIATHLON,
            level: FitnessLevel.INTERMEDIATE,
            description: 'Master swim-bike-run with our comprehensive triathlon training program.',
            goal: 'Complete your first sprint triathlon (750m swim, 20km bike, 5km run) with confidence and efficiency.',
            durationWeeks: 12,
            daysPerWeekMin: 5,
            daysPerWeekMax: 6,
            tags: ['Triathlon', 'Swim-Bike-Run', 'Multisport'],
            focusAreas: ['Swim technique', 'Bike endurance', 'Brick workouts', 'Transition practice'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 12; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: sprintTriathlon.id,
                weekNumber: week,
                keySessions: week <= 4 ? ['Swim drills', 'Bike endurance', 'Easy run'] : week <= 8 ? ['Swim intervals', 'Bike tempo', 'Brick workout'] : ['Race pace', 'Transitions', 'Taper'],
                longRunMetric: week <= 4 ? 'Build base' : week <= 8 ? 'Bike 30-40km' : 'Brick workouts',
                notes: week === 1 ? 'Focus on technique in all three disciplines.' : week === 12 ? 'Race week! Practice transitions and stay fresh.' : 'Balanced multisport training.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.SWIM, duration: `${20 + week * 2}min`, intensity: WorkoutIntensity.EASY, desc: 'Swim drills and technique work. Focus on efficiency.' },
            { day: 2, type: WorkoutType.BIKE, duration: `${40 + week * 3}min`, intensity: WorkoutIntensity.MODERATE, desc: 'Bike endurance ride at steady pace.' },
            { day: 3, type: WorkoutType.EASY, duration: `${25 + week}min`, intensity: WorkoutIntensity.EASY, desc: 'Easy recovery run.' },
            { day: 4, type: WorkoutType.SWIM, duration: `${25 + week * 2}min`, intensity: week % 2 === 0 ? WorkoutIntensity.MODERATE : WorkoutIntensity.EASY, desc: week % 2 === 0 ? 'Swim intervals at race pace with rest.' : 'Endurance swim at comfortable pace.' },
            { day: 5, type: WorkoutType.BRICK, duration: `Bike ${20 + week * 2}min + Run ${15 + week}min`, intensity: WorkoutIntensity.MODERATE, desc: 'Brick workout: bike at race effort followed immediately by transition run.' },
            { day: 0, type: week % 2 === 0 ? WorkoutType.BIKE : WorkoutType.EASY, duration: week % 2 === 0 ? `${50 + week * 3}min` : `${30 + week * 2}min`, intensity: WorkoutIntensity.EASY, desc: week % 2 === 0 ? 'Long bike ride at comfortable pace.' : 'Long easy run for endurance.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: sprintTriathlon.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 6. Ultra Marathon - 20 weeks
    const ultraMarathon = await prisma.trainingPlan.create({
        data: {
            title: 'Ultra Marathon',
            slug: 'ultra-marathon',
            sport: Sport.RUN,
            level: FitnessLevel.ADVANCED,
            description: 'Prepare for distances beyond the marathon with specialized ultra training.',
            goal: 'Build the endurance and mental toughness required for ultra-distance running (50km+).',
            durationWeeks: 20,
            daysPerWeekMin: 5,
            daysPerWeekMax: 7,
            tags: ['Ultra Distance', 'Endurance', 'Mental Toughness'],
            focusAreas: ['Back-to-back long runs', 'Nutrition strategy', 'Mental toughness', 'Recovery focus'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 20; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: ultraMarathon.id,
                weekNumber: week,
                keySessions: week <= 8 ? ['Base building', 'Long runs'] : week <= 16 ? ['Back-to-back longs', 'Mountain/hills'] : ['Taper', 'Race prep'],
                longRunMetric: `${20 + week * 2}km`,
                notes: week === 1 ? 'Start building ultra-specific aerobic base.' : week === 20 ? 'Ultra race week! Trust months of training.' : week >= 18 ? 'Smart taper for ultra distance.' : 'Volume building with recovery focus.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.EASY, duration: `60-75min`, intensity: WorkoutIntensity.EASY, desc: 'Easy recovery run. Stay conversational.' },
            { day: 2, type: week % 3 === 0 ? WorkoutType.TEMPO : WorkoutType.EASY, duration: week % 3 === 0 ? `60min` : `60min`, intensity: week % 3 === 0 ? WorkoutIntensity.MODERATE : WorkoutIntensity.EASY, desc: week % 3 === 0 ? 'Tempo run at marathon effort.' : 'Steady easy run.' },
            { day: 3, type: WorkoutType.EASY, duration: `45-60min`, intensity: WorkoutIntensity.EASY, desc: 'Easy midweek run with gentle rolling terrain if possible.' },
            { day: 4, type: week % 2 === 0 ? WorkoutType.CROSS_TRAIN : WorkoutType.EASY, duration: `45min`, intensity: WorkoutIntensity.EASY, desc: week % 2 === 0 ? 'Active recovery: hiking, cycling, or swimming.' : 'Easy recovery run.' },
            { day: 5, type: WorkoutType.EASY, duration: `40-50min`, intensity: WorkoutIntensity.EASY, desc: 'Easy pre-long-run shake-out.' },
            { day: 6, type: WorkoutType.LONG, duration: `${20 + week * 2}km`, intensity: WorkoutIntensity.EASY, desc: 'Long run. Practice ultra pace and nutrition. Include hills if race has elevation.' },
            { day: 0, type: week % 2 === 0 ? WorkoutType.LONG : WorkoutType.REST, duration: week % 2 === 0 ? `${12 + week}km` : 'Rest', intensity: week % 2 === 0 ? WorkoutIntensity.EASY : WorkoutIntensity.EASY, desc: week % 2 === 0 ? 'Back-to-back long run. Build resilience on tired legs.' : 'Complete rest or very light activity.' },
        ].filter(w => w.type !== WorkoutType.REST);

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: ultraMarathon.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }
    // 7. Swimming for Beginners - 4 weeks
    const swimmingBeginner = await prisma.trainingPlan.create({
        data: {
            title: 'Swimming for Beginners',
            slug: 'swimming-beginner',
            sport: Sport.SWIM,
            level: FitnessLevel.BEGINNER,
            description: 'Master the basics of swimming technique and build your first 500m of continuous swimming.',
            goal: 'Develop efficient breathing, body position, and stroke technique over 4 weeks.',
            durationWeeks: 4,
            daysPerWeekMin: 3,
            daysPerWeekMax: 3,
            tags: ['Technique', 'Beginner', 'Low Impact'],
            focusAreas: ['Breathing technique', 'Body position', 'Stroke drills', 'Building endurance'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 4; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: swimmingBeginner.id,
                weekNumber: week,
                keySessions: week <= 2 ? ['Breathing drills', 'Body position'] : ['Endurance sets', 'Continuous swim'],
                longRunMetric: `${week * 100}m`,
                notes: week === 1 ? 'Focus on exhaling underwater and staying relaxed.' : 'Great progress, focus on smooth strokes.',
            },
        });

        const workouts: { day: number; type: WorkoutType; duration: string; intensity: WorkoutIntensity; desc: string }[] = [
            { day: 1, type: WorkoutType.SWIM, duration: '30min', intensity: WorkoutIntensity.EASY, desc: 'Technique focus: Breathing and kick drills.' },
            { day: 3, type: WorkoutType.SWIM, duration: '35min', intensity: WorkoutIntensity.EASY, desc: 'Stroke drills: Finger-tip drag and catch focus.' },
            { day: 5, type: WorkoutType.SWIM, duration: `${week * 100}m`, intensity: WorkoutIntensity.MODERATE, desc: 'Main set: 4-6 x 25m with 30s rest. Focus on form.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: swimmingBeginner.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 8. Cycling Base Builder - 6 weeks
    const cyclingBaseBuilder = await prisma.trainingPlan.create({
        data: {
            title: 'Cycling Base Builder',
            slug: 'cycling-base-builder',
            sport: Sport.CYCLING,
            level: FitnessLevel.BEGINNER,
            description: 'Build your aerobic foundation and get comfortable for longer rides.',
            goal: 'Develop a solid aerobic base and improve pedaling efficiency over 6 weeks.',
            durationWeeks: 6,
            daysPerWeekMin: 3,
            daysPerWeekMax: 4,
            tags: ['Endurance', 'Base Building', 'Cycling'],
            focusAreas: ['Aerobic capacity', 'Pedaling cadence', 'Endurance rides', 'Recovery'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 6; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: cyclingBaseBuilder.id,
                weekNumber: week,
                keySessions: week % 2 === 0 ? ['Cadence drills', 'Long ride'] : ['Steady state', 'Long ride'],
                longRunMetric: `${30 + week * 5}km`,
                notes: week === 4 ? 'Recovery week. Keep the intensity very low.' : 'Focus on a consistent high cadence (85-95 RPM).',
            },
        });

        const workouts: { day: number; type: WorkoutType; duration: string; intensity: WorkoutIntensity; desc: string }[] = [
            { day: 2, type: WorkoutType.BIKE, duration: '45min', intensity: WorkoutIntensity.EASY, desc: 'Steady ride. Focus on smooth pedaling.' },
            { day: 4, type: WorkoutType.BIKE, duration: '60min', intensity: WorkoutIntensity.MODERATE, desc: 'Cadence drills: 5 x 2min high cadence with 2min recovery.' },
            { day: 6, type: WorkoutType.BIKE, duration: `${30 + week * 5}km`, intensity: WorkoutIntensity.EASY, desc: 'Long weekend ride. Conversational pace.' },
        ];

        if (week % 2 === 0) {
            workouts.push({ day: 0, type: WorkoutType.CROSS_TRAIN, duration: '30min', intensity: WorkoutIntensity.EASY, desc: 'Light core and mobility session.' });
        }

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: cyclingBaseBuilder.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 9. 5K Advanced (Sub-20) - 12 weeks
    const fiveKAdvanced = await prisma.trainingPlan.create({
        data: {
            title: '5K Advanced (Sub-20)',
            slug: '5k-advanced-sub-20',
            sport: Sport.RUN,
            level: FitnessLevel.ADVANCED,
            description: 'Break the 20-minute barrier. Intense speed work and metabolic conditioning.',
            goal: 'Run a sub-20 minute 5K using advanced interval training and threshold development.',
            durationWeeks: 12,
            daysPerWeekMin: 5,
            daysPerWeekMax: 6,
            tags: ['Speed', 'Sub-20', 'High Intensity'],
            focusAreas: ['Sprint intervals', 'Threshold runs', 'Running economy', 'Strategic tapering'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 12; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: fiveKAdvanced.id,
                weekNumber: week,
                keySessions: ['Intervals 12x400m', 'Threshold run 20min'],
                longRunMetric: `${10 + week}km`,
                notes: 'Focus on perfect form during high-speed intervals.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.EASY, duration: '45min', intensity: WorkoutIntensity.EASY, desc: 'Recovery run.' },
            { day: 2, type: WorkoutType.INTERVAL, duration: '12x400m', intensity: WorkoutIntensity.HARD, desc: '400m at 5K goal pace with 90s recovery.' },
            { day: 4, type: WorkoutType.TEMPO, duration: '20min', intensity: WorkoutIntensity.MODERATE, desc: 'Threshold efforts at conversational limit.' },
            { day: 6, type: WorkoutType.LONG, duration: `${10 + week}km`, intensity: WorkoutIntensity.MODERATE, desc: 'Long run with late speed acceleration.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: fiveKAdvanced.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 10. 10K Beginner - 10 weeks
    const tenKBeginnerPlan = await prisma.trainingPlan.create({
        data: {
            title: '10K Beginner',
            slug: '10k-beginner-plan',
            sport: Sport.RUN,
            level: FitnessLevel.BEGINNER,
            description: 'Step up from 5K to 10K. Consistent progress and injury prevention.',
            goal: 'Finish your first 10K race strong with a mix of running and recovery.',
            durationWeeks: 10,
            daysPerWeekMin: 3,
            daysPerWeekMax: 4,
            tags: ['Progressive', 'First 10K', 'Foundation'],
            focusAreas: ['Aerobic base', 'Steady state', 'Running frequency'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 10; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: tenKBeginnerPlan.id,
                weekNumber: week,
                keySessions: ['Steady Run 5km', 'Long Run'],
                longRunMetric: `${5 + week * 0.5}km`,
                notes: 'Build volume gradually to avoid shin splints.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.EASY, duration: '30min', intensity: WorkoutIntensity.EASY, desc: 'Easy steady run.' },
            { day: 3, type: WorkoutType.EASY, duration: '35min', intensity: WorkoutIntensity.EASY, desc: 'Mid-week aerobic conditioning.' },
            { day: 5, type: WorkoutType.LONG, duration: `${5 + week * 0.5}km`, intensity: WorkoutIntensity.EASY, desc: 'The long run of the week. Focus on distance.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: tenKBeginnerPlan.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 11. 100km Century Ride - 12 weeks
    const centuryRidePlan = await prisma.trainingPlan.create({
        data: {
            title: '100km Century Ride',
            slug: '100km-century-ride',
            sport: Sport.CYCLING,
            level: FitnessLevel.INTERMEDIATE,
            description: 'Train for the milestone 100km ride. Endurance, fueling, and strategy.',
            goal: 'Complete a 100km cycling event with efficient pacing and localized endurance.',
            durationWeeks: 12,
            daysPerWeekMin: 4,
            daysPerWeekMax: 5,
            tags: ['Century', 'Endurance', 'Milestone'],
            focusAreas: ['Long rides', 'Climbing legs', 'Fatigue resistance', 'Fueling strategy'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 12; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: centuryRidePlan.id,
                weekNumber: week,
                keySessions: ['Intervals 4x10min', 'Century long ride'],
                longRunMetric: `${40 + week * 5}km`,
                notes: 'Practice eating every 45 minutes on the bike.',
            },
        });

        const workouts = [
            { day: 2, type: WorkoutType.BIKE, duration: '60min', intensity: WorkoutIntensity.MODERATE, desc: 'Hill repeats or seated power work.' },
            { day: 4, type: WorkoutType.BIKE, duration: '75min', intensity: WorkoutIntensity.EASY, desc: 'Steady recovery spin.' },
            { day: 6, type: WorkoutType.LONG, duration: `${40 + week * 5}km`, intensity: WorkoutIntensity.MODERATE, desc: 'The main ride. Build to 100km peak.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: centuryRidePlan.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 12. 20km Beginner Ride - 4 weeks
    const beginnerRide20km = await prisma.trainingPlan.create({
        data: {
            title: '20km Beginner Ride',
            slug: '20km-beginner-ride',
            sport: Sport.CYCLING,
            level: FitnessLevel.BEGINNER,
            description: 'Building confidence on the bike. Short, consistent rides.',
            goal: 'Ride 20km continuously while feeling strong and confident.',
            durationWeeks: 4,
            daysPerWeekMin: 3,
            daysPerWeekMax: 3,
            tags: ['Beginner', 'Short Distance', 'Fitness'],
            focusAreas: ['Bike handling', 'Consistent spinning', 'Gradual distance'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 4; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: beginnerRide20km.id,
                weekNumber: week,
                keySessions: ['Steady spin 8-12km', 'Weekend ride'],
                longRunMetric: `${10 + week * 2.5}km`,
                notes: 'Focus on being comfortable on the saddle.',
            },
        });

        const workouts = [
            { day: 2, type: WorkoutType.BIKE, duration: '10km', intensity: WorkoutIntensity.EASY, desc: 'Flat terrain, easy cadence.' },
            { day: 4, type: WorkoutType.BIKE, duration: '12km', intensity: WorkoutIntensity.EASY, desc: 'Steady spinning.' },
            { day: 6, type: WorkoutType.LONG, duration: `${10 + week * 2.5}km`, intensity: WorkoutIntensity.MODERATE, desc: 'Focus on finishing the distance.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: beginnerRide20km.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // ─────────────────────────────────────────────────────────────────────
    //  GYM PLANS — for the lifting crowd. Sport.OTHER (no GYM enum value),
    //  workoutType = STRENGTH for lifting days, CROSS_TRAIN for cardio,
    //  REST for rest days.
    // ─────────────────────────────────────────────────────────────────────

    // 13. The Bro Split — 8 weeks, 6 days/week, classic Mon-chest, Tue-back…
    const broSplit = await prisma.trainingPlan.create({
        data: {
            title: 'The Bro Split',
            slug: 'the-bro-split',
            sport: Sport.OTHER,
            level: FitnessLevel.INTERMEDIATE,
            description: 'Six days, six body parts, one mission: build a complete physique. Each day hammers a single muscle group with high volume and total focus.',
            goal: 'Add quality muscle across chest, back, shoulders, arms, and legs over 8 weeks of high-volume isolation training.',
            durationWeeks: 8,
            daysPerWeekMin: 6,
            daysPerWeekMax: 6,
            tags: ['Bro Split', 'Hypertrophy', 'Classic'],
            focusAreas: ['Body-part focus', 'High-volume sets', 'Mind-muscle connection', 'Progressive overload'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 8; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: broSplit.id,
                weekNumber: week,
                keySessions: ['Mon: Chest', 'Tue: Back', 'Wed: Shoulders', 'Thu: Arms', 'Fri: Legs', 'Sat: Cardio + Core'],
                longRunMetric: 'Leg day',
                notes: week === 1
                    ? 'Pick weights you can move with strict form. Add 2.5–5 lb each week if all sets feel solid.'
                    : week === 8
                    ? 'Deload week — drop weight by 30% and focus on form. Recovery is the gain.'
                    : `Week ${week}. Add a small load increase from last week if last set still had 2 reps in reserve.`,
            },
        });

        const workouts = [
            // Day 1 — Monday — CHEST
            { day: 1, type: WorkoutType.STRENGTH, duration: '45 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'CHEST DAY. DB bench press 4×8–10 · Incline DB press 4×10 · Cable flyes 3×12 · Push-ups to failure ×3. Rest 75s between sets.' },
            // Day 2 — Tuesday — BACK
            { day: 2, type: WorkoutType.STRENGTH, duration: '50 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'BACK DAY. Pull-ups 4×AMRAP · Barbell row 4×8 · Single-arm DB row 3×10/side · Lat pulldown 3×12 · Face pulls 3×15. Squeeze every rep.' },
            // Day 3 — Wednesday — SHOULDERS
            { day: 3, type: WorkoutType.STRENGTH, duration: '40 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'SHOULDER DAY. Seated DB OHP 4×8 · Lateral raises 4×15 · Rear-delt flyes 3×15 · Front raise 3×12 · Shrugs 3×15. Light, strict, slow.' },
            // Day 4 — Thursday — ARMS
            { day: 4, type: WorkoutType.STRENGTH, duration: '40 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'ARM DAY. Superset: DB curl 4×12 + Tricep extension 4×12 · Hammer curl 3×12 + Skullcrushers 3×12 · Concentration curl 3×12 + Bench dips 3×AMRAP.' },
            // Day 5 — Friday — LEGS
            { day: 5, type: WorkoutType.STRENGTH, duration: '55 min', intensity: WorkoutIntensity.HARD,
              desc: 'LEG DAY. NO SKIPPING. Goblet/Back squat 5×8 · Romanian deadlift 4×10 · Walking lunges 3×20 · Leg curls 3×12 · Calf raises 4×20. You should limp out.' },
            // Day 6 — Saturday — CARDIO + CORE
            { day: 6, type: WorkoutType.CROSS_TRAIN, duration: '30 min', intensity: WorkoutIntensity.EASY,
              desc: 'CARDIO + CORE. 20 min steady-state cardio (incline walk, bike, or row) + Plank 3×60s · Hanging knee raises 3×12 · Russian twists 3×20.' },
            // Day 0 — Sunday — REST
            { day: 0, type: WorkoutType.REST, duration: 'Rest', intensity: WorkoutIntensity.EASY,
              desc: 'REST DAY. Walk, stretch, hydrate, eat. Recovery is when you grow.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: broSplit.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 14. Push-Pull-Legs — 6 weeks, 6 days/week
    const ppl = await prisma.trainingPlan.create({
        data: {
            title: 'Push / Pull / Legs',
            slug: 'push-pull-legs',
            sport: Sport.OTHER,
            level: FitnessLevel.INTERMEDIATE,
            description: 'The most efficient hypertrophy split ever designed. Six days a week, every muscle hit twice, no wasted sessions.',
            goal: 'Build size and strength across the whole body with each muscle group trained twice a week for optimal frequency.',
            durationWeeks: 6,
            daysPerWeekMin: 6,
            daysPerWeekMax: 6,
            tags: ['PPL', 'Hypertrophy', '6-Day Split'],
            focusAreas: ['Twice-weekly frequency', 'Compound lifts', 'Progressive overload', 'Balanced volume'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 6; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: ppl.id,
                weekNumber: week,
                keySessions: ['Mon: Push A', 'Tue: Pull A', 'Wed: Legs A', 'Thu: Push B', 'Fri: Pull B', 'Sat: Legs B'],
                longRunMetric: 'Leg day x2',
                notes: week === 6 ? 'Final week — push the working sets close to failure on the last set.' : 'Add load when the top set feels easy. Track everything.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.STRENGTH, duration: '50 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'PUSH A (heavy). Bench press 4×6 · Seated OHP 4×8 · Incline DB press 3×10 · Lateral raise 3×15 · Tricep pushdown 3×12.' },
            { day: 2, type: WorkoutType.STRENGTH, duration: '50 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'PULL A (heavy). Deadlift 4×5 · Pull-ups 4×AMRAP · Barbell row 3×8 · Face pulls 3×15 · Barbell curl 3×10.' },
            { day: 3, type: WorkoutType.STRENGTH, duration: '55 min', intensity: WorkoutIntensity.HARD,
              desc: 'LEGS A (squat-focused). Back squat 4×6 · Romanian DL 3×10 · Leg press 3×12 · Leg curl 3×12 · Calf raise 4×15.' },
            { day: 4, type: WorkoutType.STRENGTH, duration: '50 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'PUSH B (volume). Incline bench 4×10 · DB shoulder press 4×10 · Cable flye 3×12 · Lateral raise 4×15 · Overhead tricep extension 3×12.' },
            { day: 5, type: WorkoutType.STRENGTH, duration: '50 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'PULL B (volume). Lat pulldown 4×10 · Chest-supported row 4×10 · Single-arm DB row 3×10/side · Reverse flye 3×15 · Hammer curl 3×12.' },
            { day: 6, type: WorkoutType.STRENGTH, duration: '55 min', intensity: WorkoutIntensity.HARD,
              desc: 'LEGS B (deadlift-focused). Conventional DL 4×5 · Front squat 3×8 · Walking lunges 3×20 · Glute-ham raise 3×10 · Standing calf 4×20.' },
            { day: 0, type: WorkoutType.REST, duration: 'Rest', intensity: WorkoutIntensity.EASY,
              desc: 'REST DAY. Sleep 8+ hours. Eat your protein. Come back hungry.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: ppl.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 15. Upper-Lower 4-Day — 8 weeks
    const upperLower = await prisma.trainingPlan.create({
        data: {
            title: 'Upper / Lower Split',
            slug: 'upper-lower-split',
            sport: Sport.OTHER,
            level: FitnessLevel.INTERMEDIATE,
            description: 'Four days a week. Two upper, two lower. Maximum results, minimum gym time. Built for people with jobs.',
            goal: 'Build balanced strength and size in 4 sessions a week — perfect for working professionals who lift.',
            durationWeeks: 8,
            daysPerWeekMin: 4,
            daysPerWeekMax: 4,
            tags: ['4-Day Split', 'Time-Efficient', 'Balanced'],
            focusAreas: ['Upper / lower balance', 'Compound lifts', 'Twice-weekly frequency', 'Easy to recover from'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 8; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: upperLower.id,
                weekNumber: week,
                keySessions: ['Mon: Upper A', 'Tue: Lower A', 'Thu: Upper B', 'Fri: Lower B'],
                longRunMetric: 'Heavy lower x2',
                notes: 'Three full rest days a week. Use them for sleep, food, and walking — not more lifting.',
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.STRENGTH, duration: '60 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'UPPER A (strength). Bench press 4×5 · Barbell row 4×6 · Seated OHP 3×8 · Pull-ups 3×AMRAP · DB curl 3×10 · Tricep pushdown 3×10.' },
            { day: 2, type: WorkoutType.STRENGTH, duration: '60 min', intensity: WorkoutIntensity.HARD,
              desc: 'LOWER A (squat). Back squat 4×5 · Romanian DL 3×8 · Leg press 3×10 · Leg curl 3×12 · Calf raise 4×15.' },
            { day: 4, type: WorkoutType.STRENGTH, duration: '60 min', intensity: WorkoutIntensity.MODERATE,
              desc: 'UPPER B (hypertrophy). Incline DB press 4×10 · Lat pulldown 4×10 · DB shoulder press 3×12 · Cable row 3×12 · Lateral raise 3×15 · Hammer curl 3×12.' },
            { day: 5, type: WorkoutType.STRENGTH, duration: '60 min', intensity: WorkoutIntensity.HARD,
              desc: 'LOWER B (deadlift). Conventional DL 4×5 · Bulgarian split squat 3×10/side · Walking lunges 3×20 · Hip thrust 3×12 · Standing calf 4×15.' },
            { day: 0, type: WorkoutType.REST, duration: 'Rest', intensity: WorkoutIntensity.EASY,
              desc: 'REST. Walk if you want. Lift again Monday.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: upperLower.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    // 16. Beginner Full-Body — 6 weeks, 3 days/week
    const beginnerGym = await prisma.trainingPlan.create({
        data: {
            title: 'Gym Starter — Full Body',
            slug: 'gym-starter-full-body',
            sport: Sport.OTHER,
            level: FitnessLevel.BEGINNER,
            description: 'Your first six weeks in the gym. Three full-body sessions a week, the basic movement patterns, no nonsense. Build the foundation everything else stands on.',
            goal: 'Learn the six fundamental lifts (squat, hinge, press, pull, lunge, carry) and build a base of strength in 6 weeks.',
            durationWeeks: 6,
            daysPerWeekMin: 3,
            daysPerWeekMax: 3,
            tags: ['Beginner', 'Full-Body', 'Foundation'],
            focusAreas: ['Movement patterns', 'Form before weight', 'Linear progression', 'Recovery between sessions'],
            isPublished: true,
        },
    });

    for (let week = 1; week <= 6; week++) {
        const weekData = await prisma.trainingWeek.create({
            data: {
                planId: beginnerGym.id,
                weekNumber: week,
                keySessions: ['Mon: Workout A', 'Wed: Workout B', 'Fri: Workout A or B alternating'],
                longRunMetric: 'Workout A/B alternating',
                notes: week === 1
                    ? 'Use the empty bar or light dumbbells. Form first. Always.'
                    : `Week ${week}. Add 2.5 kg / 5 lb to each lift if last week's sets felt strong.`,
            },
        });

        const workouts = [
            { day: 1, type: WorkoutType.STRENGTH, duration: '45 min', intensity: WorkoutIntensity.EASY,
              desc: 'WORKOUT A. Goblet squat 3×8 · DB floor press 3×8 · Single-arm DB row 3×10/side · Plank 3×30s · Farmer carry 3×30s. Rest 90s between sets.' },
            { day: 3, type: WorkoutType.STRENGTH, duration: '45 min', intensity: WorkoutIntensity.EASY,
              desc: 'WORKOUT B. Romanian DL 3×8 · Seated DB OHP 3×8 · Lat pulldown 3×10 · DB reverse lunge 3×8/side · Glute bridge 3×12. Rest 90s between sets.' },
            { day: 5, type: WorkoutType.STRENGTH, duration: '45 min', intensity: WorkoutIntensity.EASY,
              desc: week % 2 === 1 ? 'WORKOUT A (repeat). Same lifts as Monday. Try to add a small load if Monday felt easy.' : 'WORKOUT B (repeat). Same lifts as Wednesday. Track what you used.' },
            { day: 0, type: WorkoutType.REST, duration: 'Rest', intensity: WorkoutIntensity.EASY,
              desc: 'REST. Optional easy walk 20–30 min.' },
        ];

        await prisma.trainingWorkout.createMany({
            data: workouts.map(w => ({
                planId: beginnerGym.id,
                weekId: weekData.id,
                dayOfWeek: w.day,
                workoutType: w.type,
                durationOrDistance: w.duration,
                intensity: w.intensity,
                description: w.desc,
            })),
        });
    }

    console.log('✅ Training plans seeded successfully!');
}

async function main() {
    try {
        await seedTrainingPlans();
    } catch (error) {
        console.error('Error seeding training plans:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

// Only run if this file is executed directly
if (require.main === module) {
    main()
        .catch((e) => {
            console.error(e);
            process.exit(1);
        });
}

export { seedTrainingPlans };
