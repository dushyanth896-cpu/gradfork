import OpportunityManager from '../components/OpportunityManager.jsx'

const config = {
  title: 'Higher Studies',
  intro: 'Master\'s and other courses you may want to apply for.',
  singular: 'Course',
  path: '/higher-studies',
  searchPlaceholder: 'Search by course, university or country',
  searchKeys: ['courseName', 'universityName', 'country'],
  fields: [
    { name: 'courseName', label: 'Course name', type: 'text', required: true, placeholder: 'e.g. M.Tech Computer Science' },
    { name: 'universityName', label: 'University', type: 'text', required: true },
    { name: 'country', label: 'Country', type: 'text', required: true },
    { name: 'minimumCgpa', label: 'Minimum CGPA', type: 'number', min: 0, max: 10, step: '0.1', help: 'Use 0 if it is not specified.' },
    { name: 'estimatedFees', label: 'Estimated fees (INR)', type: 'number', min: 0, step: '1000' },
    { name: 'applicationDeadline', label: 'Application deadline', type: 'date', help: 'Leave empty if unknown.' },
    { name: 'officialWebsite', label: 'Official website', type: 'url', wide: true, placeholder: 'https://...' },
  ],
  columns: [
    { key: 'courseName', label: 'Course' },
    { key: 'universityName', label: 'University' },
    { key: 'country', label: 'Country' },
    { key: 'minimumCgpa', label: 'Min CGPA', type: 'cgpa' },
    { key: 'estimatedFees', label: 'Fees (INR)', type: 'money' },
    { key: 'applicationDeadline', label: 'Deadline', type: 'deadline' },
    { key: 'officialWebsite', label: 'Website', type: 'url' },
  ],
}

function HigherStudies() {
  return <OpportunityManager config={config} />
}

export default HigherStudies
