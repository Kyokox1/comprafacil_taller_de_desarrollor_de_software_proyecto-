const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173', // URL del frontend (Vite dev server)
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.js',
    video: false,
    viewportWidth: 1366,
    viewportHeight: 800,
    env: {
      apiUrl: 'http://localhost:8000/api',
    },
  },
})
