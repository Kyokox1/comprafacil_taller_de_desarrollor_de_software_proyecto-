/// <reference types="cypress" />

describe('Administrador (R4) - Verificar log de auditoría', () => {
  beforeEach(() => {
    cy.loginUI('admin')
    cy.location('pathname', { timeout: 10000 }).should('include', '/dashboard')
    cy.visit('/audit')
  })

  it('muestra el evento LOGIN más reciente en el log de auditoría', () => {
    // El login que se acaba de hacer en beforeEach debió generar un evento LOGIN
    cy.get('[data-testid="audit-search"]').should('be.visible')
    cy.get('[data-testid="datatable-row"]').first().within(() => {
      cy.contains('LOGIN').should('exist')
    })
  })

  it('filtra el log de auditoría por texto de búsqueda', () => {
    cy.get('[data-testid="audit-search"]').type('LOGIN')
    cy.get('[data-testid="datatable-row"]').should('have.length.greaterThan', 0)
  })
})
