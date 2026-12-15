// roadmapData.js
// The DEFAULT roadmap for each career path, written as simple JavaScript arrays.
//
// How it connects to the database (roadmap_tasks table):
//  - The default activities below are NOT stored in the database. They are always shown.
//  - When a student ticks a default activity, ONE row is saved with the same
//    activity name, career category and stage (phase). Unticking only changes its status.
//    Opening or refreshing the page never creates rows, so there are no duplicates.
//  - Rows whose name is not in the default list are the student's own (custom) activities.
//
// The career category text must stay the same as in the database / Career Comparison page.

export const CAREERS = [
  { category: 'Higher Studies', label: 'Higher Studies', summary: 'Prepare for a Master\'s degree or another course.' },
  { category: 'Government Jobs', label: 'Government Jobs', summary: 'Prepare for government examinations and selection.' },
  { category: 'Private Jobs', label: 'Private Sector Jobs', summary: 'Prepare for company jobs and placements.' },
]

export const ROADMAPS = {
  'Higher Studies': {
    title: 'Higher Studies Career Path',
    note: 'Which examinations you need depends on the university and the course you choose. You do not have to take every exam listed here. Always check the official website of each course.',
    stages: [
      {
        title: 'Academic Preparation',
        description: 'Understand where you stand and which courses and universities suit you.',
        activities: [
          { name: 'Check CGPA and academic requirements', description: 'Compare your CGPA and subjects with the requirements of the courses you like.' },
          { name: 'Identify suitable courses', description: 'List the courses that match your department and interests.' },
          { name: 'Research universities', description: 'Read about the universities, their departments and their official requirements.' },
          { name: 'Shortlist universities based on budget and preferences', description: 'Choose a few universities that fit your budget, country and location preference.' },
        ],
      },
      {
        title: 'Entrance and Language Examinations',
        description: 'Prepare only for the tests that your chosen courses actually ask for.',
        activities: [
          { name: 'Identify required entrance examinations', description: 'Check each course page to see which exams, if any, are required.' },
          { name: 'Prepare for GATE/GRE/GMAT as applicable', description: 'Study for the entrance exam your chosen course accepts.' },
          { name: 'Prepare for IELTS/TOEFL if required', description: 'Needed mostly for courses taught in English abroad. Skip it if not required.' },
          { name: 'Attempt practice tests', description: 'Take full practice tests and note your weak areas.' },
        ],
      },
      {
        title: 'Application Preparation',
        description: 'Get all your application documents ready.',
        activities: [
          { name: 'Prepare Statement of Purpose', description: 'Write about your goals and why you chose the course and university.' },
          { name: 'Arrange Letters of Recommendation', description: 'Request letters from teachers or mentors who know your work.' },
          { name: 'Prepare academic transcripts', description: 'Collect your mark sheets and certificates from the college.' },
          { name: 'Prepare resume/CV', description: 'Create a clear resume with your projects, internships and achievements.' },
          { name: 'Check application deadlines', description: 'Write down the deadline of every application you plan to send.' },
        ],
      },
      {
        title: 'Application and Admission',
        description: 'Apply, follow up and finally choose your admission.',
        activities: [
          { name: 'Submit applications', description: 'Submit each application before its deadline.' },
          { name: 'Track application status', description: 'Check the application portal and your email regularly.' },
          { name: 'Attend interviews if required', description: 'Prepare for interviews if the university asks for them.' },
          { name: 'Compare admission offers', description: 'Compare fees, scholarships, location and course details.' },
          { name: 'Complete admission formalities', description: 'Pay fees, submit documents and complete the joining steps.' },
        ],
      },
    ],
  },

  'Government Jobs': {
    title: 'Government Job Career Path',
    note: 'Requirements are different for every examination. Always check the official notification of each exam for the qualification, age limit, syllabus and selection process.',
    stages: [
      {
        title: 'Identify Suitable Examinations',
        description: 'Find the government examinations that match your qualification and age.',
        activities: [
          { name: 'Explore government examinations', description: 'Read about central and state government exams and the posts they offer.' },
          { name: 'Check educational qualifications', description: 'Check that your degree or diploma is accepted for the exam.' },
          { name: 'Check age limits', description: 'Check the minimum and maximum age in the official notification.' },
          { name: 'Shortlist suitable examinations', description: 'Choose the exams you will prepare for.' },
        ],
      },
      {
        title: 'Syllabus and Preparation',
        description: 'Study the syllabus topic by topic.',
        activities: [
          { name: 'Download the official syllabus', description: 'Get the syllabus and exam pattern from the official website.' },
          { name: 'Prepare quantitative aptitude', description: 'Practise arithmetic, percentages, ratios, time and work, and similar topics.' },
          { name: 'Prepare reasoning', description: 'Practise logical and analytical reasoning questions.' },
          { name: 'Prepare general awareness', description: 'Read current affairs and basic general knowledge regularly.' },
          { name: 'Study technical subjects where required', description: 'Revise the subjects of your branch if the exam has a technical paper.' },
        ],
      },
      {
        title: 'Practice and Assessment',
        description: 'Test yourself and improve your weak areas.',
        activities: [
          { name: 'Solve previous-year question papers', description: 'Solve old papers to understand the question style.' },
          { name: 'Take mock tests', description: 'Take timed mock tests to build speed and accuracy.' },
          { name: 'Identify weak subjects', description: 'Check your mock test results and find the weak topics.' },
          { name: 'Revise important topics', description: 'Revise regularly using short notes.' },
        ],
      },
      {
        title: 'Examination and Selection',
        description: 'Apply for the exams and follow the selection process.',
        activities: [
          { name: 'Track official notifications', description: 'Follow the official websites for new notifications and dates.' },
          { name: 'Complete application forms', description: 'Fill in and submit the application forms before the last date.' },
          { name: 'Attend examinations', description: 'Attend the written exams and keep your admit cards safe.' },
          { name: 'Prepare for interviews where applicable', description: 'Prepare for the interview or personality test if the process has one.' },
          { name: 'Track results and selection stages', description: 'Follow the results and the next stages, such as document verification.' },
        ],
      },
    ],
  },

  'Private Jobs': {
    title: 'Private Sector Career Path',
    note: 'These are general preparation stages. Every company has its own recruitment process, so check the job description and the company\'s careers page.',
    stages: [
      {
        title: 'Technical Foundation',
        description: 'Build the core computer science knowledge that most technical roles expect.',
        activities: [
          { name: 'Strengthen programming fundamentals', description: 'Revise variables, loops, functions, arrays, strings and object-oriented concepts.' },
          { name: 'Learn data structures and algorithms', description: 'Learn lists, stacks, queues, trees, sorting and searching.' },
          { name: 'Study DBMS', description: 'Study SQL, normalization, keys, joins and transactions.' },
          { name: 'Study operating systems', description: 'Study processes, threads, memory management and scheduling.' },
          { name: 'Study computer networks', description: 'Study the OSI model, TCP/IP, HTTP, DNS and IP addressing.' },
          { name: 'Improve problem-solving skills', description: 'Practise solving logical and coding problems regularly.' },
        ],
      },
      {
        title: 'Skill Development',
        description: 'Pick a domain and build real, practical skills in it.',
        activities: [
          { name: 'Select a technical domain', description: 'Choose a domain such as web development, data, testing or cloud.' },
          { name: 'Learn relevant technologies', description: 'Learn the main languages and tools used in your chosen domain.' },
          { name: 'Complete practical exercises', description: 'Complete small hands-on exercises for each technology you learn.' },
          { name: 'Build projects', description: 'Build at least one or two complete projects.' },
          { name: 'Learn Git and GitHub', description: 'Learn to commit, push, branch and use pull requests.' },
        ],
      },
      {
        title: 'Portfolio and Resume',
        description: 'Present your skills clearly to recruiters.',
        activities: [
          { name: 'Build a strong resume', description: 'Write a one-page resume with your skills, projects and education.' },
          { name: 'Upload projects to GitHub', description: 'Upload your projects with a clear README for each one.' },
          { name: 'Prepare a portfolio', description: 'Create a simple portfolio page or document showing your best work.' },
          { name: 'Improve LinkedIn profile', description: 'Complete your profile with a photo, summary, skills and projects.' },
          { name: 'Prepare project explanations', description: 'Be ready to explain what each project does and what you learned.' },
        ],
      },
      {
        title: 'Placement Preparation',
        description: 'Practise for tests and interviews, then apply.',
        activities: [
          { name: 'Practise aptitude', description: 'Practise quantitative, logical and verbal aptitude questions.' },
          { name: 'Practise coding problems', description: 'Solve coding problems on a practice website every week.' },
          { name: 'Prepare technical interview questions', description: 'Revise the common questions from your skills and subjects.' },
          { name: 'Practise HR interview questions', description: 'Prepare answers about yourself, strengths, weaknesses and goals.' },
          { name: 'Apply for relevant jobs', description: 'Apply through company careers pages, job portals and campus drives.' },
          { name: 'Track applications and interviews', description: 'Keep a list of where you applied and the status of each application.' },
        ],
      },
    ],
  },
}

// ---------------------------------------------------------------------------
// Remembering the selected career path (per logged-in user)
// We keep it in the browser's localStorage (it is only a convenience, not important data). It stays after refresh. If localStorage
// is not available, the page simply works without remembering.
// ---------------------------------------------------------------------------
// One key per user, so two students using the same browser do not share the choice.
function storageKey(userId) {
  return 'gradforkCareer_' + userId
}

export function saveCareer(category, userId) {
  try {
    localStorage.setItem(storageKey(userId), category)
  } catch (error) {
    // ignore: remembering is optional
  }
}

export function loadCareer(userId) {
  try {
    const saved = localStorage.getItem(storageKey(userId))
    if (saved && ROADMAPS[saved]) {
      return saved
    }
  } catch (error) {
    // ignore
  }
  return ''
}

// ---------------------------------------------------------------------------
// Combines the default template with the saved database records of ONE career path.
// This function only builds data for the screen. It never changes the database.
// ---------------------------------------------------------------------------
export function buildRoadmap(category, tasks) {
  const template = ROADMAPS[category]
  const careerTasks = tasks.filter((t) => t.careerCategory === category)

  const stages = []
  let totalActivities = 0
  let completedActivities = 0
  let completedStages = 0
  let currentFound = false

  for (let i = 0; i < template.stages.length; i++) {
    const stage = template.stages[i]
    const activities = []

    // 1. default activities (completed if a saved record with the same name says "Completed")
    for (const item of stage.activities) {
      const saved = careerTasks.find((t) => t.phase === stage.title && t.taskName === item.name)
      activities.push({
        name: item.name,
        description: item.description,
        isDefault: true,
        saved: saved || null,
        completed: saved ? saved.status === 'Completed' : false,
      })
    }

    // 2. custom activities: saved records of this stage whose name is not a default one
    for (const t of careerTasks) {
      const isDefaultName = stage.activities.some((item) => item.name === t.taskName)
      if (t.phase === stage.title && !isDefaultName) {
        activities.push({
          name: t.taskName,
          description: t.description || '',
          isDefault: false,
          saved: t,
          completed: t.status === 'Completed',
        })
      }
    }

    const done = activities.filter((a) => a.completed).length
    const total = activities.length
    const stageCompleted = total > 0 && done === total // only when ALL activities are done

    // the first stage that is not completed is the current stage
    let state = 'upcoming'
    if (stageCompleted) {
      state = 'completed'
    } else if (!currentFound) {
      state = 'current'
      currentFound = true
    }

    if (stageCompleted) {
      completedStages = completedStages + 1
    }
    totalActivities = totalActivities + total
    completedActivities = completedActivities + done

    stages.push({
      number: i + 1,
      title: stage.title,
      description: stage.description,
      activities: activities,
      done: done,
      total: total,
      state: state,
    })
  }

  // Saved records of this career that do not belong to any stage (for example old records)
  const stageTitles = template.stages.map((s) => s.title)
  const otherTasks = careerTasks.filter((t) => !stageTitles.includes(t.phase))

  let percent = 0
  if (totalActivities > 0) {
    percent = Math.round((completedActivities / totalActivities) * 100)
  }

  return {
    category: category,
    title: template.title,
    note: template.note,
    stages: stages,
    otherTasks: otherTasks,
    totalActivities: totalActivities,
    completedActivities: completedActivities,
    completedStages: completedStages,
    totalStages: stages.length,
    percent: percent,
  }
}
