import { postData } from './api.js'

// The browser only calls GradFork's own backend. The OpenRouter key never reaches the browser.
export function getCareerSuggestions() {
  return postData('/ai/career-suggestions')
}

export function getSkillSuggestions(privateJobIds) {
  return postData('/ai/skill-suggestions', { privateJobIds: privateJobIds })
}

export function getPreparationPlan(careerPath, weeksAvailable) {
  return postData('/ai/preparation-plan', { careerPath: careerPath, weeksAvailable: weeksAvailable })
}

export function getCareerExplanation(careerPath) {
  return postData('/ai/career-explanation', { careerPath: careerPath })
}
