// Runtime settings for the React app. This file is public: anyone can read it in the browser,
// so it must NEVER contain passwords, JWT secrets or the OpenRouter key.
// For Docker the address is "/api" (nginx forwards it to the backend).
window.GRADFORK_CONFIG = {
  apiUrl: 'http://localhost:8080/api',
}
