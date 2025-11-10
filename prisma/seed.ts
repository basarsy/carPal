import { PrismaClient, Difficulty } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean existing data (for development)
  await prisma.taskVideo.deleteMany();
  await prisma.video.deleteMany();
  await prisma.taskTool.deleteMany();
  await prisma.tool.deleteMany();
  await prisma.taskPart.deleteMany();
  await prisma.partBrand.deleteMany();
  await prisma.partCompatibility.deleteMany();
  await prisma.part.deleteMany();
  await prisma.taskStep.deleteMany();
  await prisma.task.deleteMany();
  await prisma.taskCategory.deleteMany();
  await prisma.userVehicle.deleteMany();
  await prisma.trim.deleteMany();
  await prisma.year.deleteMany();
  await prisma.model.deleteMany();
  await prisma.make.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ Cleaned existing data');

  // ============================================================================
  // VEHICLE DATA
  // ============================================================================

  // Honda
  const honda = await prisma.make.create({
    data: { name: 'Honda', slug: 'honda', country: 'Japan' },
  });

  const civic = await prisma.model.create({
    data: { makeId: honda.id, name: 'Civic', slug: 'civic' },
  });

  const accord = await prisma.model.create({
    data: { makeId: honda.id, name: 'Accord', slug: 'accord' },
  });

  // Toyota
  const toyota = await prisma.make.create({
    data: { name: 'Toyota', slug: 'toyota', country: 'Japan' },
  });

  const camry = await prisma.model.create({
    data: { makeId: toyota.id, name: 'Camry', slug: 'camry' },
  });

  const corolla = await prisma.model.create({
    data: { makeId: toyota.id, name: 'Corolla', slug: 'corolla' },
  });

  // Ford
  const ford = await prisma.make.create({
    data: { name: 'Ford', slug: 'ford', country: 'USA' },
  });

  const f150 = await prisma.model.create({
    data: { makeId: ford.id, name: 'F-150', slug: 'f-150' },
  });

  console.log('✅ Created makes and models');

  // Years and Trims
  // Honda Civic 2020
  const civic2020 = await prisma.year.create({
    data: { modelId: civic.id, year: 2020, generation: '10th Gen' },
  });

  const civicLX = await prisma.trim.create({
    data: {
      yearId: civic2020.id,
      name: 'LX',
      engine: '2.0L I4',
      transmission: 'CVT',
      drivetrain: 'FWD',
    },
  });

  const civicSport = await prisma.trim.create({
    data: {
      yearId: civic2020.id,
      name: 'Sport',
      engine: '1.5L Turbo I4',
      transmission: 'CVT',
      drivetrain: 'FWD',
    },
  });

  // Toyota Camry 2018
  const camry2018 = await prisma.year.create({
    data: { modelId: camry.id, year: 2018, generation: '8th Gen' },
  });

  const camryLE = await prisma.trim.create({
    data: {
      yearId: camry2018.id,
      name: 'LE',
      engine: '2.5L I4',
      transmission: '8-Speed Automatic',
      drivetrain: 'FWD',
    },
  });

  // Ford F-150 2019
  const f1502019 = await prisma.year.create({
    data: { modelId: f150.id, year: 2019, generation: '13th Gen' },
  });

  const f150XLT = await prisma.trim.create({
    data: {
      yearId: f1502019.id,
      name: 'XLT',
      engine: '3.5L EcoBoost V6',
      transmission: '10-Speed Automatic',
      drivetrain: '4WD',
    },
  });

  console.log('✅ Created years and trims');

  // ============================================================================
  // TASK CATEGORIES
  // ============================================================================

  const categoryEngine = await prisma.taskCategory.create({
    data: {
      name: 'Engine',
      slug: 'engine',
      description: 'Engine maintenance and repair',
      order: 1,
    },
  });

  const categoryBrakes = await prisma.taskCategory.create({
    data: {
      name: 'Brakes',
      slug: 'brakes',
      description: 'Brake system maintenance and repair',
      order: 2,
    },
  });

  const categoryElectrical = await prisma.taskCategory.create({
    data: {
      name: 'Electrical',
      slug: 'electrical',
      description: 'Electrical system maintenance',
      order: 3,
    },
  });

  const categoryTires = await prisma.taskCategory.create({
    data: {
      name: 'Tires',
      slug: 'tires',
      description: 'Tire maintenance and rotation',
      order: 4,
    },
  });

  console.log('✅ Created task categories');

  // ============================================================================
  // TASKS WITH STEPS
  // ============================================================================

  // Oil Change Task
  const oilChange = await prisma.task.create({
    data: {
      categoryId: categoryEngine.id,
      title: 'Oil Change',
      slug: 'oil-change',
      description: 'Learn how to change your engine oil and filter to keep your engine running smoothly.',
      estimatedTime: 30,
      difficulty: Difficulty.EASY,
      safetyWarning: 'Never work on a hot engine. Allow the vehicle to cool for at least 30 minutes.',
      overview:
        'Regular oil changes are one of the most important maintenance tasks for your vehicle. This guide will walk you through the complete process of draining old oil, replacing the filter, and adding fresh oil.',
      steps: {
        create: [
          {
            stepNumber: 1,
            title: 'Prepare the vehicle',
            description: 'Park on a level surface, engage parking brake, and let engine cool. Gather all tools and materials.',
          },
          {
            stepNumber: 2,
            title: 'Locate the drain plug',
            description: 'Slide under the vehicle and locate the oil drain plug on the bottom of the oil pan.',
            warning: 'Ensure vehicle is securely supported on jack stands.',
          },
          {
            stepNumber: 3,
            title: 'Drain the old oil',
            description: 'Place drain pan under plug, remove plug with wrench, and allow oil to drain completely (5-10 minutes).',
          },
          {
            stepNumber: 4,
            title: 'Replace oil filter',
            description: 'Use filter wrench to remove old filter. Apply small amount of new oil to new filter gasket. Install new filter hand-tight.',
          },
          {
            stepNumber: 5,
            title: 'Replace drain plug',
            description: 'Clean drain plug and oil pan surface. Install drain plug with new washer and torque to specification.',
          },
          {
            stepNumber: 6,
            title: 'Add new oil',
            description: 'Locate oil filler cap on top of engine. Add recommended amount of new oil using funnel.',
          },
          {
            stepNumber: 7,
            title: 'Check oil level',
            description: 'Start engine and run for 1 minute. Turn off and wait 2 minutes. Check dipstick and add oil if needed.',
          },
        ],
      },
    },
  });

  // Brake Pads Task
  const brakePads = await prisma.task.create({
    data: {
      categoryId: categoryBrakes.id,
      title: 'Replace Brake Pads',
      slug: 'replace-brake-pads',
      description: 'Replace worn brake pads to ensure safe and effective braking performance.',
      estimatedTime: 60,
      difficulty: Difficulty.MEDIUM,
      safetyWarning: 'Never work under a vehicle supported only by a jack. Always use jack stands. Test brakes in a safe area before normal driving.',
      overview:
        'Brake pads are a critical safety component that wear down over time. This comprehensive guide will show you how to safely remove your wheels, retract brake calipers, replace worn pads, and test your braking system.',
      steps: {
        create: [
          {
            stepNumber: 1,
            title: 'Lift and secure the vehicle',
            description: 'Loosen lug nuts, jack up vehicle, and place on jack stands. Remove wheel completely.',
            warning: 'Always use jack stands - never rely on jack alone.',
          },
          {
            stepNumber: 2,
            title: 'Remove caliper bolts',
            description: 'Locate the two caliper bolts on the back of the caliper. Remove bolts and carefully lift caliper off rotor.',
            warning: 'Support caliper with wire - do not let it hang by brake line.',
          },
          {
            stepNumber: 3,
            title: 'Remove old brake pads',
            description: 'Slide out the old brake pads from the caliper bracket. Note their orientation for installation.',
          },
          {
            stepNumber: 4,
            title: 'Compress caliper piston',
            description: 'Use C-clamp or brake tool to slowly compress caliper piston back into housing.',
            warning: 'Check brake fluid reservoir - may overflow when compressing piston.',
          },
          {
            stepNumber: 5,
            title: 'Install new brake pads',
            description: 'Apply brake pad lubricant to backing plates. Install new pads in same orientation as old ones.',
          },
          {
            stepNumber: 6,
            title: 'Reinstall caliper',
            description: 'Place caliper back over new pads and rotor. Install caliper bolts and torque to specification.',
          },
          {
            stepNumber: 7,
            title: 'Pump brakes',
            description: 'Before driving, pump brake pedal several times to seat new pads against rotor.',
            warning: 'Do not drive until pedal feels firm.',
          },
          {
            stepNumber: 8,
            title: 'Test brakes',
            description: 'Test brakes at low speed in safe area before normal driving. Bed in new pads with gradual stops.',
          },
        ],
      },
    },
  });

  // Air Filter Task
  const airFilter = await prisma.task.create({
    data: {
      categoryId: categoryEngine.id,
      title: 'Air Filter Replacement',
      slug: 'air-filter-replacement',
      description: 'Replace your engine air filter to improve fuel economy and engine performance.',
      estimatedTime: 10,
      difficulty: Difficulty.EASY,
      overview:
        'The engine air filter prevents dirt and debris from entering your engine. A clogged filter reduces performance and fuel economy. This quick and easy task requires no tools.',
      steps: {
        create: [
          {
            stepNumber: 1,
            title: 'Locate air filter housing',
            description: 'Open hood and find the black plastic air filter box, usually near the front of the engine bay.',
          },
          {
            stepNumber: 2,
            title: 'Open housing',
            description: 'Release clips or remove screws holding the air filter housing cover. Lift cover to reveal filter.',
          },
          {
            stepNumber: 3,
            title: 'Remove old filter',
            description: 'Lift out the old air filter. Note its orientation for installing the new one.',
          },
          {
            stepNumber: 4,
            title: 'Clean housing',
            description: 'Use a clean cloth to wipe out any dirt or debris from inside the housing.',
          },
          {
            stepNumber: 5,
            title: 'Install new filter',
            description: 'Place new filter in housing with same orientation as old filter. Ensure proper seating.',
          },
          {
            stepNumber: 6,
            title: 'Close housing',
            description: 'Replace cover and secure all clips or screws. Ensure tight seal around filter.',
          },
        ],
      },
    },
  });

  // Battery Replacement
  const battery = await prisma.task.create({
    data: {
      categoryId: categoryElectrical.id,
      title: 'Battery Replacement',
      slug: 'battery-replacement',
      description: 'Replace a dead or weak battery to restore reliable starting.',
      estimatedTime: 20,
      difficulty: Difficulty.EASY,
      safetyWarning: 'Wear safety glasses. Remove all jewelry. Keep sparks and flames away from battery. Always disconnect negative terminal first.',
      overview:
        'Car batteries typically last 3-5 years. When your battery fails, replacement is straightforward with the right precautions. This guide covers safe removal and installation procedures.',
      steps: {
        create: [
          {
            stepNumber: 1,
            title: 'Prepare workspace',
            description: 'Turn off vehicle and all accessories. Remove keys from ignition. Wear safety glasses.',
            warning: 'Batteries contain acid and produce explosive gases.',
          },
          {
            stepNumber: 2,
            title: 'Disconnect negative terminal',
            description: 'Locate negative (-) terminal. Loosen nut with wrench and remove cable. Secure away from battery.',
            warning: 'Always disconnect negative terminal first to prevent shorts.',
          },
          {
            stepNumber: 3,
            title: 'Disconnect positive terminal',
            description: 'Loosen nut on positive (+) terminal and remove cable. Cover terminal with cloth to prevent shorts.',
          },
          {
            stepNumber: 4,
            title: 'Remove hold-down clamp',
            description: 'Remove bolt or clamp securing battery in place. Lift out old battery carefully (batteries are heavy).',
          },
          {
            stepNumber: 5,
            title: 'Clean battery tray',
            description: 'Clean battery tray and terminal clamps with baking soda solution. Dry thoroughly.',
          },
          {
            stepNumber: 6,
            title: 'Install new battery',
            description: 'Place new battery in tray. Reinstall hold-down clamp. Do not overtighten.',
          },
          {
            stepNumber: 7,
            title: 'Connect positive terminal',
            description: 'Connect positive cable to positive terminal. Tighten nut securely.',
            warning: 'Connect positive terminal first during installation.',
          },
          {
            stepNumber: 8,
            title: 'Connect negative terminal',
            description: 'Connect negative cable to negative terminal. Tighten nut securely.',
          },
        ],
      },
    },
  });

  // Tire Rotation
  const tireRotation = await prisma.task.create({
    data: {
      categoryId: categoryTires.id,
      title: 'Tire Rotation',
      slug: 'tire-rotation',
      description: 'Rotate your tires to ensure even wear and extend tire life.',
      estimatedTime: 45,
      difficulty: Difficulty.MEDIUM,
      safetyWarning: 'Always use jack stands. Never work under a vehicle supported only by a jack. Torque lug nuts properly.',
      overview:
        'Regular tire rotation ensures even tire wear and extends the life of your tires. Different rotation patterns are used for different drivetrain configurations.',
      steps: {
        create: [
          {
            stepNumber: 1,
            title: 'Determine rotation pattern',
            description: 'Check owner\'s manual for recommended pattern. FWD, RWD, and AWD vehicles use different patterns.',
          },
          {
            stepNumber: 2,
            title: 'Loosen all lug nuts',
            description: 'Loosen (but don\'t remove) lug nuts on all four wheels while vehicle is on ground.',
          },
          {
            stepNumber: 3,
            title: 'Lift and secure vehicle',
            description: 'Jack up vehicle and place on jack stands. Vehicle should be level and stable.',
            warning: 'Ensure vehicle is secure before working underneath.',
          },
          {
            stepNumber: 4,
            title: 'Remove all wheels',
            description: 'Remove lug nuts completely and take off all four wheels. Place in order for rotation pattern.',
          },
          {
            stepNumber: 5,
            title: 'Rotate tires',
            description: 'Follow rotation pattern: front to rear, rear to front, or cross pattern depending on drivetrain.',
          },
          {
            stepNumber: 6,
            title: 'Install wheels',
            description: 'Mount wheels in new positions. Hand tighten lug nuts in star pattern.',
          },
          {
            stepNumber: 7,
            title: 'Lower vehicle',
            description: 'Remove jack stands and lower vehicle to ground.',
          },
          {
            stepNumber: 8,
            title: 'Torque lug nuts',
            description: 'Use torque wrench to tighten lug nuts to manufacturer specification in star pattern.',
            warning: 'Proper torque is critical for safety.',
          },
        ],
      },
    },
  });

  console.log('✅ Created tasks with steps');

  // ============================================================================
  // PARTS
  // ============================================================================

  const engineOil = await prisma.part.create({
    data: {
      name: 'Engine Oil (5W-30)',
      slug: 'engine-oil-5w-30',
      description: 'High-quality synthetic or conventional engine oil',
      category: 'Engine Oil',
      averagePrice: 24.99,
      brands: {
        create: [
          {
            brandName: 'Mobil 1',
            partNumber: 'MOB1-5W30',
            price: 29.99,
            isPreferred: true,
          },
          {
            brandName: 'Castrol',
            partNumber: 'CAST-5W30',
            price: 24.99,
          },
        ],
      },
    },
  });

  const oilFilter = await prisma.part.create({
    data: {
      name: 'Oil Filter',
      slug: 'oil-filter',
      description: 'Engine oil filter',
      category: 'Filters',
      averagePrice: 7.99,
      brands: {
        create: [
          {
            brandName: 'Fram',
            partNumber: 'PH3593A',
            price: 6.99,
          },
          {
            brandName: 'Purolator',
            partNumber: 'L14610',
            price: 7.99,
          },
        ],
      },
    },
  });

  const brakePadSet = await prisma.part.create({
    data: {
      name: 'Front Brake Pad Set',
      slug: 'front-brake-pad-set',
      description: 'Ceramic brake pads for front axle',
      category: 'Brake Pads',
      averagePrice: 45.99,
      brands: {
        create: [
          {
            brandName: 'Akebono',
            partNumber: 'ASP1094',
            price: 45.99,
            isPreferred: true,
          },
          {
            brandName: 'Bosch',
            partNumber: 'BC1094',
            price: 38.99,
          },
        ],
      },
    },
  });

  console.log('✅ Created parts with brands');

  // ============================================================================
  // TOOLS
  // ============================================================================

  const floorJack = await prisma.tool.create({
    data: {
      name: 'Floor Jack',
      slug: 'floor-jack',
      description: '2-ton hydraulic floor jack',
      category: 'Lifting',
      averagePrice: 89.99,
      isEssential: true,
    },
  });

  const jackStands = await prisma.tool.create({
    data: {
      name: 'Jack Stands',
      slug: 'jack-stands',
      description: '3-ton jack stands (pair)',
      category: 'Lifting',
      averagePrice: 49.99,
      isEssential: true,
    },
  });

  const socketSet = await prisma.tool.create({
    data: {
      name: 'Socket Set',
      slug: 'socket-set',
      description: 'Metric and SAE socket set with ratchet',
      category: 'Hand Tools',
      averagePrice: 149.99,
      isEssential: true,
    },
  });

  const oilDrainPan = await prisma.tool.create({
    data: {
      name: 'Oil Drain Pan',
      slug: 'oil-drain-pan',
      description: 'Oil drain pan for oil changes',
      category: 'Fluids',
      averagePrice: 19.99,
      isEssential: true,
    },
  });

  const oilFilterWrench = await prisma.tool.create({
    data: {
      name: 'Oil Filter Wrench',
      slug: 'oil-filter-wrench',
      description: 'Adjustable oil filter wrench',
      category: 'Hand Tools',
      averagePrice: 14.99,
      isEssential: true,
    },
  });

  const torqueWrench = await prisma.tool.create({
    data: {
      name: 'Torque Wrench',
      slug: 'torque-wrench',
      description: 'Click-type torque wrench (30-250 ft-lbs)',
      category: 'Hand Tools',
      averagePrice: 79.99,
      isEssential: true,
    },
  });

  console.log('✅ Created tools');

  // ============================================================================
  // LINK TASKS TO PARTS AND TOOLS
  // ============================================================================

  // Oil Change links
  await prisma.taskPart.createMany({
    data: [
      { taskId: oilChange.id, partId: engineOil.id, quantity: 1, isOptional: false },
      { taskId: oilChange.id, partId: oilFilter.id, quantity: 1, isOptional: false },
    ],
  });

  await prisma.taskTool.createMany({
    data: [
      { taskId: oilChange.id, toolId: floorJack.id, isOptional: false },
      { taskId: oilChange.id, toolId: jackStands.id, isOptional: false },
      { taskId: oilChange.id, toolId: socketSet.id, isOptional: false },
      { taskId: oilChange.id, toolId: oilDrainPan.id, isOptional: false },
      { taskId: oilChange.id, toolId: oilFilterWrench.id, isOptional: false },
    ],
  });

  // Brake Pads links
  await prisma.taskPart.create({
    data: { taskId: brakePads.id, partId: brakePadSet.id, quantity: 1, isOptional: false },
  });

  await prisma.taskTool.createMany({
    data: [
      { taskId: brakePads.id, toolId: floorJack.id, isOptional: false },
      { taskId: brakePads.id, toolId: jackStands.id, isOptional: false },
      { taskId: brakePads.id, toolId: socketSet.id, isOptional: false },
      { taskId: brakePads.id, toolId: torqueWrench.id, isOptional: false },
    ],
  });

  // Tire Rotation links
  await prisma.taskTool.createMany({
    data: [
      { taskId: tireRotation.id, toolId: floorJack.id, isOptional: false },
      { taskId: tireRotation.id, toolId: jackStands.id, isOptional: false },
      { taskId: tireRotation.id, toolId: torqueWrench.id, isOptional: false },
    ],
  });

  console.log('✅ Linked tasks to parts and tools');

  // ============================================================================
  // PART COMPATIBILITY
  // ============================================================================

  await prisma.partCompatibility.createMany({
    data: [
      { partId: engineOil.id, trimId: civicLX.id, verified: true },
      { partId: engineOil.id, trimId: civicSport.id, verified: true },
      { partId: engineOil.id, trimId: camryLE.id, verified: true },
      { partId: oilFilter.id, trimId: civicLX.id, verified: true },
      { partId: oilFilter.id, trimId: civicSport.id, verified: true },
      { partId: brakePadSet.id, trimId: civicLX.id, verified: true },
      { partId: brakePadSet.id, trimId: civicSport.id, verified: true },
    ],
  });

  console.log('✅ Created part compatibility data');

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

