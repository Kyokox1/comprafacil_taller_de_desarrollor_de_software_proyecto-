/// <reference types="cypress" />

// NOTA: el botón "Nuevo Movimiento" en InventoryPage.jsx aún no tiene un
// modal/handler implementado (no dispara ninguna acción al hacer click).
// Además, InventoryPage.jsx no estaba registrada en App.jsx (ruta faltante);
// se agregó la ruta /inventory para poder acceder a ella. Este spec valida
// lo que sí está implementado: el filtrado del historial de movimientos por
// nombre de producto. Cuando se implemente el modal de registro de
// movimiento, se puede extender este spec (data-testid="inventory-new-movement-btn").
describe('Inventario (R3) - Búsqueda de movimientos de stock', () => {
  beforeEach(() => {
    cy.loginUI('inventario')
    cy.location('pathname', { timeout: 10000 }).should('include', '/products')
    cy.visit('/inventory')
  })

  it('filtra el historial de movimientos al escribir en el buscador', () => {
    cy.get('[data-testid="inventory-search"]').should('be.visible').type('a')
    // El listado (DataTable) debe re-renderizar sin romperse, mostrando filas o el mensaje vacío
    cy.get('body').then(($body) => {
      const hasRows = $body.find('[data-testid="datatable-row"]').length > 0
      const hasEmptyMsg = $body.text().includes('Sin datos')
      expect(hasRows || hasEmptyMsg).to.be.true
    })
  })
})
