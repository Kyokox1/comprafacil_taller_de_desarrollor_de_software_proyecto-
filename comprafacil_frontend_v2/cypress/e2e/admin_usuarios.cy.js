/// <reference types="cypress" />

describe('Administrador (R4) - Crear nuevo usuario', () => {
  beforeEach(() => {
    cy.loginUI('admin')
    cy.location('pathname', { timeout: 10000 }).should('include', '/dashboard')
    cy.visit('/users')
  })

  it('crea un usuario con rol cajero desde el formulario', () => {
    const email = `test.cypress.${Date.now()}@comprafacil.bo`

    cy.get('[data-testid="users-new-btn"]').click()
    cy.get('[data-testid="user-form-nombre"]').type('Usuario De Prueba Cypress')
    cy.get('[data-testid="user-form-email"]').type(email)
    cy.get('[data-testid="user-form-password"]').type('demo1234')
    cy.get('[data-testid="user-form-password-confirm"]').type('demo1234')
    cy.get('[data-testid="user-form-rol"]').select('cajero')
    cy.get('[data-testid="user-form-save"]').click()

    // El nuevo usuario debe aparecer en el directorio
    cy.contains('[data-testid="datatable-row"]', email, { timeout: 10000 }).should('be.visible')
  })
})
