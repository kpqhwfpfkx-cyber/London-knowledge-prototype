import { DataSource } from 'typeorm';

// Sample questions to seed the database
const sampleQuestions = [
  {
    question_text: "Which area is Zuma restaurant located in?",
    option_a: "Mayfair",
    option_b: "Knightsbridge",
    option_c: "Soho",
    option_d: "Covent Garden",
    correct_option: "B",
    explanation: "Zuma is located on Raphael Street in Knightsbridge, SW7. It's a contemporary Japanese restaurant near Hyde Park.",
    category: "RESTAURANTS",
    area: "Knightsbridge",
    zone: "1",
    difficulty: 2,
    tags: ["restaurants", "japanese", "knightsbridge"],
    requires_verification: false,
    is_published: true,
  },
  {
    question_text: "Sexy Fish is located on which famous square?",
    option_a: "Grosvenor Square",
    option_b: "Berkeley Square",
    option_c: "Hanover Square",
    option_d: "Manchester Square",
    correct_option: "B",
    explanation: "Sexy Fish is on Berkeley Square in Mayfair. It's known for its Asian fusion cuisine and distinctive interior design.",
    category: "RESTAURANTS",
    area: "Mayfair",
    zone: "1",
    difficulty: 2,
    tags: ["restaurants", "mayfair", "berkeley square"],
    requires_verification: false,
    is_published: true,
  },
  {
    question_text: "Trafalgar Square is dominated by which monument?",
    option_a: "Wellington Arch",
    option_b: "Nelson's Column",
    option_c: "The Monument",
    option_d: "Albert Memorial",
    correct_option: "B",
    explanation: "Nelson's Column, a 169-foot monument to Admiral Nelson, dominates Trafalgar Square. It was erected in 1843 to commemorate Nelson's victory at Trafalgar.",
    category: "LANDMARKS",
    area: "Westminster",
    zone: "1",
    difficulty: 1,
    tags: ["landmarks", "trafalgar square", "monuments"],
    requires_verification: false,
    is_published: true,
  },
];

// Sample exam template
const sampleExam = {
  name: "Practice Exam - General London Knowledge",
  description: "Unlimited practice mode with instant feedback",
  exam_type: "PRACTICE",
  time_limit_minutes: null,
  pass_percentage: 80,
  question_count: 50,
  is_active: true,
};

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'london_cpo',
    entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
    synchronize: true,
  });

  try {
    await dataSource.initialize();
    console.log('Database connection established');

    // Seed questions
    const questionRepo = dataSource.getRepository('Question');
    for (const q of sampleQuestions) {
      await questionRepo.save(q);
    }
    console.log(`Seeded ${sampleQuestions.length} questions`);

    // Seed exam
    const examRepo = dataSource.getRepository('Exam');
    await examRepo.save(sampleExam);
    console.log('Seeded 1 exam template');

    await dataSource.destroy();
    console.log('Seeding complete!');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
