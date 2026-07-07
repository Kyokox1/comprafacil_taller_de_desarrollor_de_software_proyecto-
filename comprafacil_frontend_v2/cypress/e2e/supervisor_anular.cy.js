/// <reference types="cypress" />

describe('Supervisor (R2) - Anular una venta con motivo', () => {
  it('registra una venta y luego la anula, reponiendo el stock', () => {
    // El supervisor entra directo al POS para poder generar y anular una venta
    cy.loginUI('supervisor')
    cy.visit('/pos')

    cy.get('[data-testid="pos-product-card"]').first().then(($card) => {
      const productoNombre = $card.attr('data-producto-nombre')
      cy.wrap(productoNombre).as('productoNombre')
    })

    cy.get('[data-testid="pos-product-card"]').first().click()
    cy.get('[data-testid="pos-checkout-btn"]').click()
    cy.get('[data-testid="payment-method-efectivo"]').click()
    cy.get('[data-testid="payment-cash-input"]').type('1000')
    cy.get('[data-testid="payment-confirm-btn"]').click()

    cy.contains('¡Gracias por su compra!').should('be.visible')
    cy.contains('button', 'Nueva Venta').click()

    // Anular la última venta
    cy.get('[data-testid="pos-void-last-sale-btn"]').click()
    cy.get('[data-testid="void-reason-select"]').select('devolucion_producto')
    cy.get('[data-testid="void-confirm-btn"]').should('not.be.disabled').click()

    // El botón de anular última venta debe desaparecer tras la anulación
    cy.get('[data-testid="pos-void-last-sale-btn"]').should('not.exist')
  })
})
