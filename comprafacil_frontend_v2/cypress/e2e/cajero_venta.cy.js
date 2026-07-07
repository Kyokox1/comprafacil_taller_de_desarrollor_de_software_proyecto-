/// <reference types="cypress" />

describe('Cajero (R1) - Registrar venta en el POS', () => {
  beforeEach(() => {
    cy.loginUI('cajero')
    cy.location('pathname', { timeout: 10000 }).should('include', '/pos')
  })

  it('agrega productos al carrito, cobra en efectivo y muestra el recibo', () => {
    // Agregar 2 productos distintos al carrito
    cy.get('[data-testid="pos-product-card"]').eq(0).click()
    cy.get('[data-testid="pos-product-card"]').eq(1).click()

    // El botón de cobro debe habilitarse solo cuando hay items en el carrito
    cy.get('[data-testid="pos-checkout-btn"]').should('not.be.disabled').click()

    // Seleccionar método de pago efectivo
    cy.get('[data-testid="payment-method-efectivo"]').click()

    // Ingresar un monto recibido claramente mayor al total para forzar cambio > 0
    cy.get('[data-testid="payment-cash-input"]').type('500')

    cy.get('[data-testid="payment-confirm-btn"]').should('not.be.disabled').click()

    // Debe aparecer el recibo de la venta generada
    cy.contains('N° Transacción').should('be.visible')
    cy.contains('¡Gracias por su compra!').should('be.visible')
  })

  it('no permite cobrar con el carrito vacío', () => {
    cy.get('[data-testid="pos-checkout-btn"]').should('be.disabled')
  })
})
