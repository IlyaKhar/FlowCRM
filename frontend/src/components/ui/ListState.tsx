/** Состояние загрузки / ошибки для списков */
export function ListState({
  loading,
  error,
  empty,
  onRetry,
}: {
  loading: boolean
  error: string
  empty?: boolean
  onRetry: () => void
}) {
  if (loading) {
    return <p className="mb-4 text-sm text-[#8e8e93]">Загрузка…</p>
  }
  if (error) {
    return (
      <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
        <p className="text-sm text-red-400">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-full bg-white/10 px-4 py-2 text-sm text-white"
        >
          Обновить
        </button>
      </div>
    )
  }
  if (empty) {
    return (
      <p className="mb-4 text-sm text-[#8e8e93]">
        Пока пусто. Выйди и зайди снова — подтянутся демо-записи, или создай вручную.
      </p>
    )
  }
  return null
}
