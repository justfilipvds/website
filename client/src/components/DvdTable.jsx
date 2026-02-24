export default function DvdTable({ dvds, onEdit, onDelete, busyId }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
          <tr>
            <Th>Title</Th>
            <Th>Year</Th>
            <Th>Director</Th>
            <Th>Genre</Th>
            <Th>Watched</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {dvds.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                No DVDs yet.
              </td>
            </tr>
          ) : (
            dvds.map((d) => (
              <tr key={d.id} className="border-t border-slate-100 dark:border-slate-800">
                <Td className="font-medium text-slate-900 dark:text-slate-100">{d.title}</Td>
                <Td>{d.year ?? ''}</Td>
                <Td>{d.director ?? ''}</Td>
                <Td>{d.genre ?? ''}</Td>
                <Td>{d.watched ? 'Yes' : 'No'}</Td>
                <Td className="text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      onClick={() => onEdit(d)}
                      className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(d)}
                      disabled={busyId === d.id}
                      className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                </Td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

function Th({ children, className = '' }) {
  return <th className={`px-4 py-3 font-semibold ${className}`}>{children}</th>
}

function Td({ children, className = '' }) {
  return <td className={`px-4 py-3 text-slate-700 dark:text-slate-300 ${className}`}>{children}</td>
}
