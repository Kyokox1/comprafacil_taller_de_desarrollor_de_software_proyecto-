import { cn } from '../../utils/helpers'

export default function DataTable({ columns, data, className, emptyMessage = 'Sin datos' }) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b-2 border-outline-variant">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn('table-header pb-3 text-left pr-4', col.className)}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-12 text-center text-on-surface-variant text-sm">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={row.id || i} data-testid="datatable-row" className="table-row">
                {columns.map((col) => (
                  <td key={col.key} className={cn('py-3 pr-4', col.cellClassName)}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
