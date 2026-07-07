// ─── Usuarios de prueba (sembrados por UsuarioSeeder.php, password: demo1234) ──
export const USERS = {
  admin: { email: 'maria.garcia@comprafacil.bo', password: 'demo1234', nombre: 'María García' },
  cajero: { email: 'juan.mamani@comprafacil.bo', password: 'demo1234', nombre: 'Juan Mamani' },
  inventario: { email: 'rosa.flores@comprafacil.bo', password: 'demo1234', nombre: 'Rosa Flores' },
  supervisor: { email: 'ana.condori@comprafacil.bo', password: 'demo1234', nombre: 'Ana Condori' },
}

/**
 * Inicia sesión a través de la UI real (LoginPage), usando los data-testid
 * agregados a los inputs de email/password y al botón de submit.
 */
Cypress.Commands.add('loginUI', (role) => {
  const user = USERS[role]
  cy.visit('/login')
  cy.get('[data-testid="login-email"]').clear().type(user.email)
  cy.get('[data-testid="login-password"]').clear().type(user.password)
  cy.get('[data-testid="login-submit"]').click()
})

/**
 * Inicia sesión directamente contra la API (más rápido para specs que no
 * necesitan probar el propio formulario de login) y deja el token en
 * localStorage tal como lo hace authService.js.
 */
Cypress.Commands.add('loginAPI', (role) => {
  const user = USERS[role]
  cy.request('POST', `${Cypress.env('apiUrl')}/auth/login`, {
    email: user.email,
    password: user.password,
  }).then((resp) => {
    window.localStorage.setItem('comprafacil_token', resp.body.token)
    window.localStorage.setItem('comprafacil_user', JSON.stringify(resp.body.usuario))
  })
})
