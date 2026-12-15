import OpportunityManager from '../components/OpportunityManager.jsx'

const config = {
  title: 'Government Jobs',
  intro: 'Government posts and examinations. Eligibility always comes from the official notification.',
  singular: 'Job',
  path: '/government-jobs',
  searchPlaceholder: 'Search by job, organization, qualification or location',
  searchKeys: ['jobName', 'organization', 'qualification', 'location'],
  fields: [
    { name: 'jobName', label: 'Job / post name', type: 'text', required: true },
    { name: 'organization', label: 'Organization', type: 'text', required: true },
    { name: 'qualification', label: 'Required qualification', type: 'text', required: true, placeholder: 'e.g. Bachelor\'s Degree or Diploma' },
    { name: 'ageLimit', label: 'Age limit (maximum)', type: 'number', min: 0, step: '1', help: 'Use 0 if it is not specified.' },
    { name: 'location', label: 'Location', type: 'text' },
    { name: 'applicationDeadline', label: 'Application deadline', type: 'date', help: 'Leave empty if unknown.' },
    { name: 'officialWebsite', label: 'Official website', type: 'url', wide: true, placeholder: 'https://...' },
  ],
  columns: [
    { key: 'jobName', label: 'Job' },
    { key: 'organization', label: 'Organization' },
    { key: 'qualification', label: 'Qualification' },
    { key: 'ageLimit', label: 'Age limit' },
    { key: 'location', label: 'Location' },
    { key: 'applicationDeadline', label: 'Deadline', type: 'deadline' },
    { key: 'officialWebsite', label: 'Website', type: 'url' },
  ],
}

function GovernmentJobs() {
  return <OpportunityManager config={config} />
}

export default GovernmentJobs
