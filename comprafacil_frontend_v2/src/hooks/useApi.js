import { useState, useEffect, useCallback } from 'react'

/**
 * Hook genérico para consumir la API.
 *
 * Uso:
 *   const { data, loading, error, refetch } = useApi(() => productoService.listar())
 *
 * Con parámetros dinámicos (refetch automático cuando cambian):
 *   const { data, loading } = useApi(() => productoService.listar({ search }), [search])
 */
export function useApi(fn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fn()
      setData(result)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar los datos')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    fetch()
  }, [fetch])

  return { data, loading, error, refetch: fetch }
}

/**
 * Hook para mutaciones (POST, PUT, PATCH): no ejecuta automáticamente.
 *
 * Uso:
 *   const { execute, loading, error } = useMutation((payload) => ventaService.crear(payload))
 *   await execute({ metodo_pago: 'efectivo', items: [...] })
 */
export function useMutation(fn) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fn(...args)
      return { ok: true, data: result }
    } catch (err) {
      const msg = err.response?.data?.message || 'Ocurrió un error'
      const errors = err.response?.data?.errors || null
      setError(msg)
      return { ok: false, message: msg, errors }
    } finally {
      setLoading(false)
    }
  }, [fn])

  return { execute, loading, error }
}
