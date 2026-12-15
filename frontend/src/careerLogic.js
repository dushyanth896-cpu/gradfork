// careerLogic.js
// Simple rule-based career comparison. It uses plain JavaScript only:
// if/else, loops and array methods. No AI, no machine learning, no outside services.
//
// The three career paths are scored with these weights:
//   Educational qualification match ... 50
//   CGPA match ........................ 25
//   Skills match ...................... 15
//   Student's selected career interest  10
//
// Important rules:
//  - If a factor cannot be checked (the information is missing), it is marked
//    "not evaluated". It is NEVER counted as a successful match.
//  - The score is the points earned out of the points that could be checked.
//    So a path that could only be checked on fewer factors shows that clearly.
//  - The score is rounded to the nearest 5 so it does not look more exact than it is.
//  - The result is only an indication. It is not an official eligibility decision.

export const WEIGHTS = {
  qualification: 50,
  cgpa: 25,
  skills: 15,
  interest: 10,
}

export const INTEREST_OPTIONS = ['Not Sure', 'Higher Studies', 'Government Jobs', 'Private Jobs']

// A path needs at least this many weight points to be checked before we recommend it.
const MIN_WEIGHT_FOR_RECOMMENDATION = 40

// Paths whose scores differ by this many points or less are treated as equally suitable.
const SIMILAR_SCORE_GAP = 10

const LEVEL_NAMES = {
  1: '10th',
  2: '12th',
  3: 'Diploma',
  4: "Bachelor's Degree",
  5: "Master's Degree",
}

// ---------------------------------------------------------------------------
// Small helper functions
// ---------------------------------------------------------------------------

// Turns the student's qualification into a level number. 0 means "not known".
export function getStudentLevel(qualification) {
  if (qualification === 'Diploma') {
    return 3
  }
  if (qualification === "Bachelor's Degree") {
    return 4
  }
  if (qualification === "Master's Degree") {
    return 5
  }
  return 0 // "Other", empty or old records without a qualification
}

// Reads a qualification text such as "B.E./B.Tech or Diploma" and returns the LOWEST
// level it mentions (here Diploma = 3). Returns 0 if the text is not clear.
export function getRequiredLevel(text) {
  let t = (text || '').toLowerCase()

  // "post graduate" contains the word "graduate", so change it to "master" first
  t = t.replace('post graduate', 'master')
  t = t.replace('post-graduate', 'master')
  t = t.replace('postgraduate', 'master')

  const levels = []

  if (t.includes('10th')) {
    levels.push(1)
  }
  if (t.includes('12th') || t.includes('higher secondary')) {
    levels.push(2)
  }
  if (t.includes('diploma')) {
    levels.push(3)
  }

  const bachelorWords = ['bachelor', 'graduat', 'b.e', 'b.tech', 'btech', 'b.sc', 'bsc', 'b.com', 'bca', 'b.arch']
  for (const word of bachelorWords) {
    if (t.includes(word)) {
      levels.push(4)
      break
    }
  }

  const masterWords = ['master', 'm.tech', 'mtech', 'm.sc', 'msc', 'mba', 'mca']
  for (const word of masterWords) {
    if (t.includes(word)) {
      levels.push(5)
      break
    }
  }

  // only use the general word "degree" if nothing more specific was found
  if (levels.length === 0 && t.includes('degree')) {
    levels.push(4)
  }

  if (levels.length === 0) {
    return 0
  }
  return Math.min(...levels)
}

// The higher-study records only have a course name, so we guess the level needed from it.
// A postgraduate course (M.Tech, MS, MBA ...) needs a Bachelor's Degree. A PhD needs a Master's.
export function getCourseRequiredLevel(courseName) {
  const t = (courseName || '').toLowerCase()

  if (/ph\.?d|doctor/.test(t)) {
    return 5
  }
  if (/m\.?tech|m\.?sc|mba|mca|\bms\b|\bm\.?e\b|master|pgdm|post.?graduate/.test(t)) {
    return 4
  }
  return 0 // not clear from the name
}

// Splits "Java, SQL; React" into ["Java", "SQL", "React"]
function splitSkills(text) {
  const result = []
  const parts = (text || '').split(/[,;|\n]/)
  for (const part of parts) {
    const skill = part.trim()
    if (skill !== '') {
      result.push(skill)
    }
  }
  return result
}

function sameSkill(a, b) {
  return a.toLowerCase().replace(/\s+/g, ' ') === b.toLowerCase().replace(/\s+/g, ' ')
}

function hasSkill(skillList, skill) {
  return skillList.some((s) => sameSkill(s, skill))
}

// Adds a skill to a list only if it is not already there (ignoring upper/lower case)
function addUnique(list, skill) {
  if (!hasSkill(list, skill)) {
    list.push(skill)
  }
}

// The database stores 0 when no minimum CGPA was entered, so 0 means "not specified"
function hasMinCgpa(value) {
  return Number(value) > 0
}

// Does one of the words of the department appear in the text? (only a hint, not scored)
function departmentMatches(department, text) {
  const words = (department || '').toLowerCase().split(/[^a-z]+/)
  const lowerText = (text || '').toLowerCase()
  for (const word of words) {
    if (word.length >= 4 && lowerText.includes(word)) {
      return true
    }
  }
  return false
}

function makeFactor(key, available, fraction, note) {
  return {
    key: key,
    name: FACTOR_NAMES[key],
    weight: WEIGHTS[key],
    available: available,
    fraction: fraction,
    note: note,
  }
}

const FACTOR_NAMES = {
  qualification: 'Qualification match',
  cgpa: 'CGPA match',
  skills: 'Skills match',
  interest: 'Career interest',
}

function interestFactor(pathKey, interest) {
  const chosen = interestToKey(interest)
  if (chosen === 'none') {
    return makeFactor('interest', false, 0, 'Not evaluated: no career interest selected')
  }
  if (chosen === pathKey) {
    return makeFactor('interest', true, 1, 'You selected this path as your interest')
  }
  return makeFactor('interest', true, 0, 'You selected a different path as your interest')
}

function interestToKey(interest) {
  if (interest === 'Higher Studies') {
    return 'higher'
  }
  if (interest === 'Government Jobs') {
    return 'government'
  }
  if (interest === 'Private Jobs') {
    return 'private'
  }
  return 'none'
}

// Adds up the factors. Only factors that could be checked are used.
function calculateScore(factors) {
  let availableWeight = 0
  let earned = 0
  for (const factor of factors) {
    if (factor.available) {
      availableWeight = availableWeight + factor.weight
      earned = earned + factor.weight * factor.fraction
    }
  }
  if (availableWeight === 0) {
    return { score: null, availableWeight: 0 }
  }
  const percent = (earned / availableWeight) * 100
  const rounded = Math.round(percent / 5) * 5 // nearest 5, no false precision
  return { score: rounded, availableWeight: availableWeight }
}

export function getScoreLabel(score) {
  if (score === null) {
    return 'Not enough information'
  }
  if (score >= 75) {
    return 'Strong match'
  }
  if (score >= 50) {
    return 'Moderate match'
  }
  return 'Limited match'
}

// Builds the object that the page displays for one path
function makePath(key, title, recordCount, factors, extra) {
  const result = calculateScore(factors)
  return {
    key: key,
    title: title,
    recordCount: recordCount,
    hasData: recordCount > 0,
    factors: factors,
    score: result.score,
    availableWeight: result.availableWeight,
    label: getScoreLabel(result.score),
    important: extra.important || [],
    missing: extra.missing || [],
    verify: extra.verify || [],
    matchingSkills: extra.matchingSkills || [],
    missingSkills: extra.missingSkills || [],
    money: extra.money,
    prep: extra.prep,
    considerations: extra.considerations,
    nextSteps: extra.nextSteps || [],
  }
}

// Used when a path has no records in the database
function noRecordsPath(key, title, extra) {
  const note = 'Not evaluated: no ' + title + ' records are available'
  const factors = [
    makeFactor('qualification', false, 0, note),
    makeFactor('cgpa', false, 0, note),
    makeFactor('skills', false, 0, note),
    makeFactor('interest', false, 0, note),
  ]
  const path = makePath(key, title, 0, factors, extra)
  path.score = null
  path.label = 'No data'
  return path
}

// ---------------------------------------------------------------------------
// Path 1: Higher Studies
// ---------------------------------------------------------------------------
function analyseHigherStudies(student, courses, interest) {
  const level = getStudentLevel(student.qualification)
  const cgpa = Number(student.cgpa)
  const cgpaKnown = cgpa > 0

  const extra = {
    prep: 'General guidance: entrance or language tests and application documents may be needed. Check each course on its official website.',
    considerations: 'Meeting a minimum CGPA does not guarantee admission. Check fees, deadlines and the university\'s own requirements.',
    money: 'No fees listed in the course records.',
    nextSteps: [
      'Shortlist the courses whose listed requirements you meet.',
      'Open the official website of each shortlisted course and read the full requirements.',
      'Note the application deadlines and plan any entrance or language test preparation.',
      'Add these steps as tasks in your Preparation Roadmap.',
    ],
  }

  if (courses.length === 0) {
    return noRecordsPath('higher', 'Higher Studies', extra)
  }

  let understood = 0 // courses whose required level we could work out
  let qualMet = 0
  let cgpaChecked = 0 // suitable courses that list a minimum CGPA
  let cgpaMet = 0
  const important = []
  const missing = []
  const fees = []

  for (const course of courses) {
    const requiredLevel = getCourseRequiredLevel(course.courseName)
    const minCgpa = Number(course.minimumCgpa)
    const name = course.courseName + ' – ' + course.universityName + ' (' + course.country + ')'

    // qualification check for this course
    let qualStatus = 'unclear'
    if (level > 0 && requiredLevel > 0) {
      understood = understood + 1
      if (level >= requiredLevel) {
        qualStatus = 'met'
        qualMet = qualMet + 1
      } else {
        qualStatus = 'not-met'
        missing.push(name + ': needs ' + LEVEL_NAMES[requiredLevel] + ', your profile has ' + student.qualification + '.')
      }
    }

    // CGPA check for this course (only for courses the qualification does not rule out)
    let cgpaStatus = 'unknown'
    if (hasMinCgpa(minCgpa) && cgpaKnown && qualStatus !== 'not-met') {
      cgpaChecked = cgpaChecked + 1
      if (cgpa >= minCgpa) {
        cgpaStatus = 'met'
        cgpaMet = cgpaMet + 1
      } else {
        cgpaStatus = 'not-met'
        missing.push(name + ': listed minimum CGPA is ' + minCgpa + ', your CGPA is ' + cgpa + '. You may not meet this course\'s listed CGPA requirement.')
      }
    }

    // text for the "important requirements" list
    let details = 'Level needed: ' + (requiredLevel > 0 ? LEVEL_NAMES[requiredLevel] : 'not clear from the course name')
    details = details + '. Minimum CGPA: ' + (hasMinCgpa(minCgpa) ? minCgpa : 'not specified')
    if (course.applicationDeadline) {
      details = details + '. Deadline: ' + course.applicationDeadline
    }
    if (departmentMatches(student.department, course.courseName)) {
      details = details + '. Field looks related to your department.'
    } else {
      details = details + '. Check that the field suits your department.'
    }

    let statusClass = 'good'
    let statusText = 'Listed requirements met'
    if (qualStatus === 'not-met' || cgpaStatus === 'not-met') {
      statusClass = 'bad'
      statusText = 'Requirement not met'
    } else if (qualStatus === 'unclear' || cgpaStatus === 'unknown') {
      statusClass = 'unknown'
      statusText = 'Some requirements unknown'
    }
    important.push({ text: name, details: details, statusClass: statusClass, statusText: statusText })

    if (Number(course.estimatedFees) > 0) {
      fees.push(Number(course.estimatedFees))
    }
  }

  if (fees.length > 0) {
    const low = Math.min(...fees)
    const high = Math.max(...fees)
    extra.money = 'Estimated fees in the course records: ₹' + low.toLocaleString('en-IN') + ' to ₹' + high.toLocaleString('en-IN') + '.'
  }
  extra.important = important
  extra.missing = missing

  // ----- factors -----
  const factors = []

  if (level === 0) {
    factors.push(makeFactor('qualification', false, 0, 'Not evaluated: your highest qualification is missing or "Other"'))
  } else if (understood === 0) {
    factors.push(makeFactor('qualification', false, 0, 'Not evaluated: the course level could not be read from the course names'))
  } else {
    factors.push(makeFactor('qualification', true, qualMet / understood, 'Meets the likely level for ' + qualMet + ' of ' + understood + ' courses'))
  }

  if (!cgpaKnown) {
    factors.push(makeFactor('cgpa', false, 0, 'Not evaluated: no CGPA in your profile'))
  } else if (cgpaChecked === 0) {
    factors.push(makeFactor('cgpa', false, 0, 'Not evaluated: no suitable course lists a minimum CGPA'))
  } else {
    factors.push(makeFactor('cgpa', true, cgpaMet / cgpaChecked, 'CGPA meets the listed minimum for ' + cgpaMet + ' of ' + cgpaChecked + ' suitable courses'))
  }

  factors.push(makeFactor('skills', false, 0, 'Not evaluated: course records do not list skills'))
  factors.push(interestFactor('higher', interest))

  return makePath('higher', 'Higher Studies', courses.length, factors, extra)
}

// ---------------------------------------------------------------------------
// Path 2: Government Jobs
// ---------------------------------------------------------------------------
function analyseGovernmentJobs(student, jobs, interest) {
  const level = getStudentLevel(student.qualification)

  const extra = {
    prep: 'General guidance: most government posts have a selection exam and/or interview. Read the official notification for each post.',
    considerations: 'Age limits, category rules, examination requirements and other official conditions must be checked separately. This page does not decide eligibility.',
    money: 'Salary is not stored in the government job records.',
    nextSteps: [
      'Read the official notification of each job for the full eligibility rules.',
      'Check the age limit and the application deadline.',
      'Find the exam pattern and syllabus on the official website.',
      'Add your exam preparation steps to the Preparation Roadmap.',
    ],
    verify: [
      'Age limit and age relaxation rules',
      'Category or reservation rules',
      'Examination and selection requirements',
      'Any other condition in the official notification',
    ],
  }

  if (jobs.length === 0) {
    return noRecordsPath('government', 'Government Jobs', extra)
  }

  let understood = 0
  let qualMet = 0
  const important = []
  const missing = []

  for (const job of jobs) {
    const requiredLevel = getRequiredLevel(job.qualification)
    const name = job.jobName + ' – ' + job.organization

    let qualStatus = 'unclear'
    if (level > 0 && requiredLevel > 0) {
      understood = understood + 1
      if (level >= requiredLevel) {
        qualStatus = 'met'
        qualMet = qualMet + 1
      } else {
        qualStatus = 'not-met'
        missing.push(name + ': needs ' + LEVEL_NAMES[requiredLevel] + ' or higher, your profile has ' + student.qualification + '.')
      }
    }

    let details = 'Qualification listed: "' + job.qualification + '". Age limit: ' + job.ageLimit + ' years'
    if (job.applicationDeadline) {
      details = details + '. Deadline: ' + job.applicationDeadline
    }

    let statusClass = 'unknown'
    let statusText = 'Qualification text unclear – verify'
    if (qualStatus === 'met') {
      statusClass = 'good'
      statusText = 'Qualification appears to match'
    } else if (qualStatus === 'not-met') {
      statusClass = 'bad'
      statusText = 'Qualification not met'
    }
    important.push({ text: name, details: details, statusClass: statusClass, statusText: statusText })

    // extra things the student has to check by reading the notification
    const lowerQual = (job.qualification || '').toLowerCase()
    if (/branch|discipline|relevant|stream|specialization|specialisation/.test(lowerQual)) {
      extra.verify.push(name + ': the qualification mentions a branch or discipline. Check that "' + student.department + '" is accepted.')
    }
    if (/\d+\s*%/.test(lowerQual)) {
      extra.verify.push(name + ': a minimum percentage is mentioned. Check your marks against it.')
    }
  }

  extra.important = important
  extra.missing = missing

  const factors = []
  if (level === 0) {
    factors.push(makeFactor('qualification', false, 0, 'Not evaluated: your highest qualification is missing or "Other"'))
  } else if (understood === 0) {
    factors.push(makeFactor('qualification', false, 0, 'Not evaluated: the qualification text of the jobs is not clear'))
  } else {
    factors.push(makeFactor('qualification', true, qualMet / understood, 'Qualification appears to match ' + qualMet + ' of ' + understood + ' jobs'))
  }
  factors.push(makeFactor('cgpa', false, 0, 'Not evaluated: government job records do not list a CGPA requirement'))
  factors.push(makeFactor('skills', false, 0, 'Not evaluated: government job records do not list skills'))
  factors.push(interestFactor('government', interest))

  return makePath('government', 'Government Jobs', jobs.length, factors, extra)
}

// ---------------------------------------------------------------------------
// Path 3: Private Sector Jobs
// ---------------------------------------------------------------------------
function analysePrivateJobs(student, jobs, interest) {
  const cgpa = Number(student.cgpa)
  const cgpaKnown = cgpa > 0
  const studentSkills = splitSkills(student.skills)

  const extra = {
    prep: 'General guidance: build the listed skills, prepare a resume and projects, and practise for interviews.',
    considerations: 'Matching skills does not guarantee a job. Every company has its own selection process. Check the application link.',
    money: 'No salary range listed in the job records.',
    nextSteps: [
      'Learn or improve the missing skills shown above.',
      'Build a small project that uses the required skills.',
      'Update your resume and apply through the application links.',
      'Add your skill-building tasks to the Preparation Roadmap.',
    ],
  }

  if (jobs.length === 0) {
    return noRecordsPath('private', 'Private Jobs', extra)
  }

  let cgpaChecked = 0
  let cgpaMet = 0
  let skillJobs = 0 // jobs that list skills (only counted when the student has skills)
  let skillFractionTotal = 0
  const important = []
  const missing = []
  const matchingSkills = []
  const missingSkills = []
  const salaries = []

  for (const job of jobs) {
    const minCgpa = Number(job.minimumCgpa)
    const required = splitSkills(job.requiredSkills)
    const name = job.jobRole + ' – ' + job.companyName

    // CGPA
    let cgpaStatus = 'unknown'
    if (hasMinCgpa(minCgpa) && cgpaKnown) {
      cgpaChecked = cgpaChecked + 1
      if (cgpa >= minCgpa) {
        cgpaStatus = 'met'
        cgpaMet = cgpaMet + 1
      } else {
        cgpaStatus = 'not-met'
        missing.push(name + ': listed minimum CGPA is ' + minCgpa + ', your CGPA is ' + cgpa + '.')
      }
    }

    // Skills (case-insensitive, whole skill must be the same text)
    const jobMatching = []
    const jobMissing = []
    for (const skill of required) {
      if (hasSkill(studentSkills, skill)) {
        jobMatching.push(skill)
        addUnique(matchingSkills, skill)
      } else {
        jobMissing.push(skill)
        addUnique(missingSkills, skill)
      }
    }
    if (required.length > 0 && studentSkills.length > 0) {
      skillJobs = skillJobs + 1
      skillFractionTotal = skillFractionTotal + jobMatching.length / required.length
    }

    let details = 'Minimum CGPA: ' + (hasMinCgpa(minCgpa) ? minCgpa : 'not specified')
    if (required.length === 0) {
      details = details + '. Required skills: not listed'
    } else if (studentSkills.length === 0) {
      details = details + '. Required skills: ' + required.join(', ') + ' (no skills in your profile to compare)'
    } else {
      details = details + '. Matching skills: ' + (jobMatching.length > 0 ? jobMatching.join(', ') : 'none')
      details = details + '. Missing skills: ' + (jobMissing.length > 0 ? jobMissing.join(', ') : 'none')
    }

    let statusClass = 'good'
    let statusText = 'CGPA and skills match'
    if (cgpaStatus === 'not-met') {
      statusClass = 'bad'
      statusText = 'CGPA below listed minimum'
    } else if (required.length === 0 || studentSkills.length === 0 || cgpaStatus === 'unknown') {
      statusClass = 'unknown'
      statusText = 'Some information unavailable'
    } else if (jobMissing.length > 0) {
      statusClass = 'warn'
      statusText = 'Some skills missing'
    }
    important.push({ text: name, details: details, statusClass: statusClass, statusText: statusText })

    if (job.salaryRange && job.salaryRange.trim() !== '' && salaries.indexOf(job.salaryRange.trim()) === -1) {
      salaries.push(job.salaryRange.trim())
    }
  }

  if (salaries.length > 0) {
    extra.money = 'Salary ranges in the job records: ' + salaries.join('; ') + '.'
  }
  extra.important = important
  extra.missing = missing
  extra.matchingSkills = matchingSkills
  extra.missingSkills = missingSkills

  const factors = []
  factors.push(makeFactor('qualification', false, 0, 'Not evaluated: private job records do not list a qualification requirement'))

  if (!cgpaKnown) {
    factors.push(makeFactor('cgpa', false, 0, 'Not evaluated: no CGPA in your profile'))
  } else if (cgpaChecked === 0) {
    factors.push(makeFactor('cgpa', false, 0, 'Not evaluated: no job lists a minimum CGPA'))
  } else {
    factors.push(makeFactor('cgpa', true, cgpaMet / cgpaChecked, 'CGPA meets the listed minimum for ' + cgpaMet + ' of ' + cgpaChecked + ' jobs'))
  }

  if (studentSkills.length === 0) {
    factors.push(makeFactor('skills', false, 0, 'Not evaluated: no skills in your profile'))
  } else if (skillJobs === 0) {
    factors.push(makeFactor('skills', false, 0, 'Not evaluated: no job lists required skills'))
  } else {
    const average = skillFractionTotal / skillJobs
    factors.push(makeFactor('skills', true, average, matchingSkills.length + ' required skills match, ' + missingSkills.length + ' are missing'))
  }

  factors.push(interestFactor('private', interest))

  return makePath('private', 'Private Jobs', jobs.length, factors, extra)
}

// ---------------------------------------------------------------------------
// Main function used by the Comparison page
// ---------------------------------------------------------------------------
export function analyseCareers(student, interest, courses, govJobs, privateJobs) {
  const paths = [
    analyseHigherStudies(student, courses, interest),
    analyseGovernmentJobs(student, govJobs, interest),
    analysePrivateJobs(student, privateJobs, interest),
  ]
  const recommendation = makeRecommendation(student, paths)
  return { paths: paths, recommendation: recommendation }
}

function makeRecommendation(student, paths) {
  // information that is missing in the student profile
  const neededInfo = []
  if (getStudentLevel(student.qualification) === 0) {
    neededInfo.push('Your highest qualification (Diploma, Bachelor\'s Degree or Master\'s Degree). Edit your profile to add it.')
  }
  if (!(Number(student.cgpa) > 0)) {
    neededInfo.push('Your CGPA.')
  }
  if (splitSkills(student.skills).length === 0) {
    neededInfo.push('Your skills (needed to compare with private job requirements).')
  }

  // only paths with enough checked factors can be recommended
  const candidates = []
  for (const path of paths) {
    if (path.score !== null && path.availableWeight >= MIN_WEIGHT_FOR_RECOMMENDATION) {
      candidates.push(path)
    }
  }

  // The qualification is the most important factor (50%), so without it we do not recommend.
  if (getStudentLevel(student.qualification) === 0 || candidates.length === 0) {
    return {
      status: 'more-info',
      bestPaths: [],
      reasons: [],
      improve: [],
      neededInfo: neededInfo.length > 0 ? neededInfo : ['More opportunity records (courses or jobs) are needed to compare.'],
    }
  }

  let highest = 0
  for (const path of candidates) {
    if (path.score > highest) {
      highest = path.score
    }
  }
  const bestPaths = candidates.filter((path) => path.score >= highest - SIMILAR_SCORE_GAP)

  // explain the best path(s)
  const reasons = []
  const improve = []
  for (const path of bestPaths) {
    for (const factor of path.factors) {
      if (factor.available && factor.fraction >= 0.5) {
        reasons.push(path.title + ' – ' + factor.name + ': ' + factor.note + '.')
      }
      if (factor.available && factor.fraction < 1 && factor.key !== 'interest') {
        improve.push(path.title + ' – ' + factor.name + ': ' + factor.note + '.')
      }
      if (!factor.available && path.hasData) {
        neededInfo.push(path.title + ' – ' + factor.note.replace('Not evaluated: ', '') + '.')
      }
    }
    for (const skill of path.missingSkills) {
      improve.push(path.title + ' – missing skill: ' + skill + '.')
    }
  }

  return {
    status: 'ok',
    bestPaths: bestPaths,
    reasons: reasons,
    improve: improve,
    neededInfo: neededInfo,
  }
}

// ---------------------------------------------------------------------------
// V3: extra information from the profile (budget and location).
// These are shown as plain notes. They are NOT part of the score, so the 50/25/15/10 weights stay the same.
// ---------------------------------------------------------------------------
export function profileNotes(student, courses, govJobs, privateJobs) {
  const notes = []
  const budget = Number(student.approximateBudget)
  if (budget > 0) {
    const priced = courses.filter((c) => Number(c.estimatedFees) > 0)
    if (priced.length > 0) {
      const affordable = priced.filter((c) => Number(c.estimatedFees) <= budget)
      notes.push(
        'Budget: ' + affordable.length + ' of ' + priced.length + ' courses with a listed fee are within your approximate budget of ' +
          budget.toLocaleString('en-IN') + '. Fees can change, so check the official website.'
      )
    }
  } else {
    notes.push('Budget: add your approximate budget in the profile to compare it with course fees.')
  }

  const place = (student.preferredLocation || '').trim().toLowerCase()
  if (place !== '') {
    const inPlace = (text) => (text || '').toLowerCase().includes(place)
    const gov = govJobs.filter((j) => inPlace(j.location)).length
    const priv = privateJobs.filter((j) => inPlace(j.location)).length
    const uni = courses.filter((c) => inPlace(c.country)).length
    notes.push(
      'Preferred location "' + student.preferredLocation + '": ' + uni + ' courses, ' + gov + ' government jobs and ' + priv +
        ' private jobs in the records mention it.'
    )
  }
  return notes
}
