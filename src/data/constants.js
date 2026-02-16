export const AVATARS = [
  { id: 1, image: '/images/avatar1.jpg', alt: 'Student Avatar 1' },
  { id: 2, image: '/images/avatar2.png', alt: 'Student Avatar 2' },
  { id: 3, image: '/images/avatar3.jpg', alt: 'Happy Student' },
];

export const DECORATIONS = {
  stars: [
    { id: 1, top: '10%', left: '5%', size: 'small', color: 'yellow' },
    { id: 2, top: '15%', right: '8%', size: 'medium', color: 'pink' },
    { id: 3, bottom: '20%', left: '10%', size: 'large', color: 'purple' },
    { id: 4, bottom: '15%', right: '5%', size: 'small', color: 'blue' },
  ],
  clouds: [
    { id: 1, top: '25%', left: '15%', size: 'small' },
    { id: 2, bottom: '30%', right: '12%', size: 'medium' },
  ],
};

export const WELCOME_TEXT = {
  title: 'FunLearn Jr.',
  subtitle: 'Are you Ready for a fun filled learning adventure?',
  welcomeMessage: 'Welcome lil Genius',
  namePrompt: "What's your Good Name?",
  namePlaceholder: 'Your Name',
  nameHint: 'TAP PEN TO EDIT',
  buttonText: "LET'S GO!",
};

// --- COMPREHENSIVE DATA FOR STANDARDS 1-5 ---
const generateChapters = (subjectName, std) => [
  {
    id: `ch-1-${subjectName}-${std}`,
    title: `${subjectName} Chapter 1`,
    introduction: `Welcome to the first chapter of ${subjectName} for ${std} Standard.`,
    topics: "Basic Concepts, Introduction, Key Terms",
    lessons: ["Lesson 1.1", "Lesson 1.2", "Lesson 1.3"]
  },
  {
    id: `ch-2-${subjectName}-${std}`,
    title: `${subjectName} Chapter 2`,
    introduction: `Deep dive into second level ${subjectName} concepts.`,
    topics: "Advanced Theory, Practice, Summary",
    lessons: ["Lesson 2.1", "Lesson 2.2"]
  },
  {
    id: `ch-3-${subjectName}-${std}`,
    title: `${subjectName} Chapter 3`,
    introduction: `Exploring the third module of the ${subjectName} curriculum.`,
    topics: "Experiments, Case Studies, Application",
    lessons: ["Lesson 3.1", "Lesson 3.2", "Lesson 3.3"]
  },
  {
    id: `ch-4-${subjectName}-${std}`,
    title: `${subjectName} Chapter 4`,
    introduction: `Final review and complex topics for ${subjectName}.`,
    topics: "Complex Problems, Revision, Final Quiz",
    lessons: ["Lesson 4.1", "Lesson 4.2"]
  }
];

const subjectsList = ["English", "Science", "Mathematics", "Social Studies"];

export const CLASSES_DATA = ["1st", "2nd", "3rd", "4th", "5th"].map((std) => ({
  id: std,
  className: `${std} Standard`,
  subjects: subjectsList.map((sub) => ({
    id: `${sub.toLowerCase()}-${std}`,
    name: sub,
    chapters: generateChapters(sub, std)
  }))
}));