import OpportunityManager from '../components/OpportunityManager.jsx'

const config = {
  title: 'Private Jobs',
  intro: 'Company roles with the skills they ask for.',
  singular: 'Job',
  path: '/private-jobs',
  searchPlaceholder: 'Search by role, company, skill or location',
  searchKeys: ['jobRole', 'companyName', 'requiredSkills', 'location'],
  fields: [
    { name: 'jobRole', label: 'Job role', type: 'text', required: true },
    { name: 'companyName', label: 'Company', type: 'text', required: true },
    { name: 'requiredSkills', label: 'Required skills', type: 'text', wide: true, placeholder: 'Java, SQL, React', help: 'Separate skills with commas.' },
    { name: 'minimumCgpa', label: 'Minimum CGPA', type: 'number', min: 0, max: 10, step: '0.1', help: 'Use 0 if it is not specified.' },
    { name: 'location', label: 'Location', type: 'text' },
    { name: 'salaryRange', label: 'Salary range', type: 'text', placeholder: 'e.g. 4 - 8 LPA' },
    { name: 'applicationLink', label: 'Application link', type: 'url', placeholder: 'https://...' },
  ],
  columns: [
    { key: 'jobRole', label: 'Role' },
    { key: 'companyName', label: 'Company' },
    { key: 'requiredSkills', label: 'Skills' },
    { key: 'minimumCgpa', label: 'Min CGPA', type: 'cgpa' },
    { key: 'location', label: 'Location' },
    { key: 'salaryRange', label: 'Salary' },
    { key: 'applicationLink', label: 'Link', type: 'url' },
  ],
}

function PrivateJobs() {
  return <OpportunityManager config={config} />
}

export default PrivateJobs
