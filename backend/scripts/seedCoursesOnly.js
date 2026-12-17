import mongoose from 'mongoose'
import dotenv from 'dotenv'
import courseModel from '../models/courseModel.js'
import tutorModel from '../models/tutorModel.js'
dotenv.config()
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`
const uniqueCourseImages = [
  img('photo-1509228468518-180dd4864904'), 
  img('photo-1635070041078-e363dbe005cb'),
  img('photo-1457369804613-52c61a468e7d'), 
  img('photo-1532094349884-543bc11b234d'), 
  img('photo-1522202176988-66273c2fd55f'),
  img('photo-1543269865-cbf427effbad'), 
  img('photo-1455390582262-044cdead277a'), 
  img('photo-1516321318423-f06f85e504b3'), 
  img('photo-1507413245164-6160d8298b31'),
  img('photo-1522071820081-009f0129c71c'),
  img('photo-1532187863486-abf9dbad1b69'),
  img('photo-1497633762265-9d179a990aa6'),
  img('photo-1513542789411-b6a5d4f31634'),
  img('photo-1486406146926-c627a92ad1ab'), 
  img('photo-1526374965328-7f61d4dc18c5'),
]

const sampleRecording = 'https://www.w3schools.com/html/mov_bbb.mp4'
const sampleNotes = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
const courseTemplates = [
  {
    subject: 'Mathematics',
    title: 'JEE Advanced Mathematics Masterclass',
    tagline: 'Crack calculus & complex numbers with IIT-level shortcut patterns.',
    badge: 'Top JEE Prep',
    price: 4999,
    startDate: '2026-11-05',
    endDate: '2026-12-20',
    modules: [
      {
        title: 'Module 1: Calculus & Limits',
        sessions: [
          { title: "Standard Limits & L'Hopital Rule", date: '2026-11-05', time: '05:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Continuity & Differentiability Tricks', date: '2026-11-08', time: '05:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Complex Numbers',
        sessions: [
          { title: 'Argand Diagram & Polar Form', date: '2026-11-15', time: '05:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: "De Moivre's Theorem Shortcuts", date: '2026-11-18', time: '05:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Matrices & Determinants',
        sessions: [
          { title: 'Inverse & Properties of Matrices', date: '2026-11-25', time: '05:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Cayley-Hamilton Theorem Application', date: '2026-11-28', time: '05:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'Physics',
    title: 'Quantum Physics & Advanced Mechanics',
    tagline: 'Master wave-particle duality and high-level IB/A-Level mechanics.',
    badge: 'IB & A-Level',
    price: 5499,
    startDate: '2026-11-10',
    endDate: '2026-12-25',
    modules: [
      {
        title: 'Module 1: Mechanics',
        sessions: [
          { title: 'Kinematics & Vector Calculus', date: '2026-11-10', time: '06:30 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Work-Energy Theorem Advanced', date: '2026-11-13', time: '06:30 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Quantum Physics',
        sessions: [
          { title: 'Blackbody Radiation & Photoelectric Effect', date: '2026-11-20', time: '06:30 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Schrödinger Wave Equation Basics', date: '2026-11-23', time: '06:30 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Electromagnetism',
        sessions: [
          { title: "Maxwell's Equations Deep Dive", date: '2026-11-30', time: '06:30 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Electromagnetic Waves Propagation', date: '2026-12-03', time: '06:30 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'English',
    title: 'IELTS Band 8+ & Advanced Essay Writing',
    tagline: 'Transform your vocabulary and master academic writing strategies.',
    badge: 'IELTS Expert',
    price: 3499,
    startDate: '2026-11-01',
    endDate: '2026-12-10',
    modules: [
      {
        title: 'Module 1: Writing Task 2',
        sessions: [
          { title: 'Essay Structures & Outlining', date: '2026-11-01', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Lexical Resource & Complex Sentences', date: '2026-11-04', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Speaking',
        sessions: [
          { title: 'Fluency & Coherence Drills', date: '2026-11-10', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Pronunciation & Idioms', date: '2026-11-12', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Reading',
        sessions: [
          { title: 'Skimming & Scanning Techniques', date: '2026-11-18', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Mock Practice & Time Management', date: '2026-11-21', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'Chemistry',
    title: 'Organic Chemistry Reaction Mechanisms',
    tagline: 'Colour-coded reaction maps to conquer name reactions & boards.',
    badge: 'Board Exam Special',
    price: 3999,
    startDate: '2026-11-12',
    endDate: '2026-12-28',
    modules: [
      {
        title: 'Module 1: GOC',
        sessions: [
          { title: 'Inductive & Resonance Effects', date: '2026-11-12', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Reaction Intermediates Stability', date: '2026-11-15', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Hydrocarbons',
        sessions: [
          { title: 'Alkanes, Alkenes & Alkynes', date: '2026-11-22', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Important Name Reactions', date: '2026-11-25', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Physical Chemistry',
        sessions: [
          { title: 'Mole Concept & Stoichiometry', date: '2026-12-01', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Thermodynamics & Equilibrium', date: '2026-12-04', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'French',
    title: 'DELF B2 Mastery & Conversation',
    tagline: 'Master French listening, pronunciation, and advanced syntax.',
    badge: 'DELF Certified',
    price: 4500,
    startDate: '2026-11-06',
    endDate: '2026-12-20',
    modules: [
      {
        title: 'Module 1: Grammar',
        sessions: [
          { title: 'Subjonctif & Complex Tenses', date: '2026-11-06', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Syntax & Connectors', date: '2026-11-09', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Fluency',
        sessions: [
          { title: 'Roleplay Scenarios', date: '2026-11-16', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Listening Comprehension', date: '2026-11-19', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Exam Prep',
        sessions: [
          { title: 'DELF Writing Practice', date: '2026-11-26', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Oral Presentation Mock Test', date: '2026-11-29', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'German',
    title: 'Goethe B1/B2 Intensive German Bootcamp',
    tagline: 'Master German grammar rules, structures, and business vocabulary.',
    badge: 'Goethe Prep',
    price: 4799,
    startDate: '2026-11-08',
    endDate: '2026-12-22',
    modules: [
      {
        title: 'Module 1: Grammar',
        sessions: [
          { title: 'Nebensätze & Advanced Connectors', date: '2026-11-08', time: '02:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Passiv & Konjunktiv II', date: '2026-11-11', time: '02:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Vocabulary',
        sessions: [
          { title: 'Business German Expressions', date: '2026-11-18', time: '02:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Daily Conversation Drills', date: '2026-11-21', time: '02:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Exam Skills',
        sessions: [
          { title: 'Hören & Schreiben Strategies', date: '2026-11-28', time: '02:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Mock Test Evaluation', date: '2026-12-01', time: '02:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'Social Science',
    title: 'Modern Indian History & UPSC Foundations',
    tagline: 'Chronological storytelling and map-based analysis for civil services.',
    badge: 'UPSC Basics',
    price: 3200,
    startDate: '2026-11-03',
    endDate: '2026-12-15',
    modules: [
      {
        title: 'Module 1: History',
        sessions: [
          { title: '1857 Revolt & Reform Movements', date: '2026-11-03', time: '06:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Gandhian Era & Freedom Struggle', date: '2026-11-06', time: '06:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Economy',
        sessions: [
          { title: 'Sectors of Indian Economy', date: '2026-11-13', time: '06:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Globalisation & Fiscal Policies', date: '2026-11-16', time: '06:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Geography',
        sessions: [
          { title: 'Physical Features of India', date: '2026-11-23', time: '06:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Minerals & Energy Resources', date: '2026-11-26', time: '06:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'Mathematics',
    title: 'Coordinate Geometry & Olympiad Tricks',
    tagline: 'Sharpen logical thinking with fast-paced geometric proofs.',
    badge: 'Olympiad Level',
    price: 5200,
    startDate: '2026-11-14',
    endDate: '2026-12-30',
    modules: [
      {
        title: 'Module 1: Geometry',
        sessions: [
          { title: 'Locus, Straight Lines & Circles', date: '2026-11-14', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Conic Sections Visualized', date: '2026-11-17', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Trigonometry',
        sessions: [
          { title: 'Advanced Identities', date: '2026-11-24', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Trigonometric Equations Tricks', date: '2026-11-27', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Puzzles',
        sessions: [
          { title: 'Logical Mathematical Reasoning', date: '2026-12-04', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Olympiad Past Papers Discussion', date: '2026-12-07', time: '04:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'Physics',
    title: 'Advanced Electromagnetism & Research',
    tagline: "Explore Maxwell's equations and university-level particle physics.",
    badge: 'Research Level',
    price: 5999,
    startDate: '2026-11-15',
    endDate: '2027-01-05',
    modules: [
      {
        title: 'Module 1: Fields',
        sessions: [
          { title: "Maxwell's Equations", date: '2026-11-15', time: '07:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Electromagnetic Waves', date: '2026-11-19', time: '07:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Relativity',
        sessions: [
          { title: 'Special Relativity Fundamentals', date: '2026-11-26', time: '07:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Time Dilation & Length Contraction', date: '2026-11-29', time: '07:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Lab Physics',
        sessions: [
          { title: 'Quantum Lab Insights', date: '2026-12-06', time: '07:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Advanced Project Mentoring', date: '2026-12-09', time: '07:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'English',
    title: 'Business English & TOEFL Professional',
    tagline: 'Build unshakeable confidence in corporate communication and TOEFL.',
    badge: 'Corporate & TOEFL',
    price: 3600,
    startDate: '2026-11-05',
    endDate: '2026-12-18',
    modules: [
      {
        title: 'Module 1: Writing',
        sessions: [
          { title: 'Professional Email Writing', date: '2026-11-05', time: '03:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Report & Proposal Structuring', date: '2026-11-08', time: '03:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Speaking',
        sessions: [
          { title: 'Corporate Presentation Skills', date: '2026-11-15', time: '03:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Negotiation Vocabulary', date: '2026-11-18', time: '03:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: TOEFL',
        sessions: [
          { title: 'TOEFL Speaking Templates', date: '2026-11-25', time: '03:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Listening Section Tactics', date: '2026-11-28', time: '03:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'Chemistry',
    title: 'NEET Physical Chemistry Numericals',
    tagline: 'Master mole concepts, thermodynamics, and high-speed formula hacks.',
    badge: 'NEET Focus',
    price: 4800,
    startDate: '2026-11-10',
    endDate: '2026-12-24',
    modules: [
      {
        title: 'Module 1: Stoichiometry',
        sessions: [
          { title: 'Mole Concept Shortcuts', date: '2026-11-10', time: '09:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Concentration Terms & Solutions', date: '2026-11-13', time: '09:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Thermodynamics',
        sessions: [
          { title: 'First & Second Law of Thermodynamics', date: '2026-11-20', time: '09:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Chemical Equilibrium Constants', date: '2026-11-23', time: '09:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Kinetics',
        sessions: [
          { title: 'Electrochemistry & Nernst Equation', date: '2026-11-30', time: '09:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Chemical Kinetics Rate Laws', date: '2026-12-03', time: '09:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'French',
    title: 'French Literature & Creative Writing',
    tagline: 'Immerse in French classics, poems, and advanced essay writing.',
    badge: 'Literature Focus',
    price: 4100,
    startDate: '2026-11-12',
    endDate: '2026-12-22',
    modules: [
      {
        title: 'Module 1: Prose',
        sessions: [
          { title: 'Analyzing French Short Stories', date: '2026-11-12', time: '01:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Classic Poetry Breakdown', date: '2026-11-16', time: '01:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Essays',
        sessions: [
          { title: 'Advanced Stylistic Writing', date: '2026-11-23', time: '01:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Argumentative Structure', date: '2026-11-26', time: '01:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Cinema',
        sessions: [
          { title: 'Cinéma Français Discussion', date: '2026-12-03', time: '01:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Critical Review Writing', date: '2026-12-06', time: '01:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'German',
    title: 'Interactive German for Teens & Juniors',
    tagline: 'Engaging conversations and storytelling for A1-B1 milestone success.',
    badge: 'Youth Program',
    price: 3500,
    startDate: '2026-11-15',
    endDate: '2026-12-20',
    modules: [
      {
        title: 'Module 1: Basics',
        sessions: [
          { title: 'Daily Routine & Vocabulary Games', date: '2026-11-15', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Fun Grammar Drills', date: '2026-11-18', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Speaking',
        sessions: [
          { title: 'Storytelling & Roleplay', date: '2026-11-25', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Pronunciation Practice', date: '2026-11-28', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Exams',
        sessions: [
          { title: 'Goethe A2 Preparation', date: '2026-12-05', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Interactive Quiz Sessions', date: '2026-12-08', time: '10:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'Social Science',
    title: 'Class 9-10 Economics & Geography',
    tagline: 'Simplify macroeconomics, maps, and resource management with charts.',
    badge: 'School Boards',
    price: 3000,
    startDate: '2026-11-01',
    endDate: '2026-12-10',
    modules: [
      {
        title: 'Module 1: Economics',
        sessions: [
          { title: 'Understanding Development', date: '2026-11-01', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Sectors of Indian Economy', date: '2026-11-04', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Globalisation',
        sessions: [
          { title: 'Globalisation & Indian Market', date: '2026-11-11', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Consumer Rights', date: '2026-11-14', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Geography',
        sessions: [
          { title: 'Minerals & Energy Resources', date: '2026-11-21', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Manufacturing Industries', date: '2026-11-24', time: '11:00 AM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
  {
    subject: 'Computer Science',
    title: 'Machine Learning & AI Bootcamp',
    tagline: 'Build real-world Python models, neural networks, and data pipelines.',
    badge: 'AI & ML Pro',
    price: 6000,
    startDate: '2026-11-20',
    endDate: '2027-01-10',
    modules: [
      {
        title: 'Module 1: Data Stack',
        sessions: [
          { title: 'NumPy Arrays & Operations', date: '2026-11-20', time: '08:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Pandas Dataframes & Cleaning', date: '2026-11-23', time: '08:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 2: Machine Learning',
        sessions: [
          { title: 'Linear & Logistic Regression', date: '2026-12-01', time: '08:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Decision Trees & Random Forests', date: '2026-12-04', time: '08:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
      {
        title: 'Module 3: Deep Learning',
        sessions: [
          { title: 'Introduction to Neural Networks', date: '2026-12-11', time: '08:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
          { title: 'Building Simple Model with PyTorch', date: '2026-12-14', time: '08:00 PM', recordingUrl: sampleRecording, notesUrl: sampleNotes },
        ],
      },
    ],
  },
]

const seedCourses = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: 'LMS' })
    

    const tutors = await tutorModel.find({})
    if (tutors.length === 0) {
      
      process.exit(1)
    }

    const courses = courseTemplates.map((template, index) => {
      const sameSubject = tutors.filter((t) => t.subject === template.subject)
      const pool = sameSubject.length > 0 ? sameSubject : tutors
      const tutor = pool[index % pool.length]

      return {
        tutorId: tutor._id,
        subject: template.subject,
        title: template.title,
        tagline: template.tagline,
        badge: template.badge,
        bgImage: uniqueCourseImages[index], // Maps each course to its own distinct unique image
        price: template.price,
        startDate: template.startDate,
        endDate: template.endDate,
        modules: template.modules,
      }
    })

    const titles = courses.map((c) => c.title)
    await courseModel.deleteMany({ title: { $in: titles } })
    await courseModel.insertMany(courses)
    

    process.exit(0)
  } catch (error) {
    console.error('Seeding failed:', error)
    process.exit(1)
  }
}

seedCourses()