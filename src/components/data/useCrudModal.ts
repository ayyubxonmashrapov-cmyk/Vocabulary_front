import { useCallback, useState } from 'react';

/**
 * Yaratish/tahrirlash modali holati.
 * @example
 * const modal = useCrudModal<Language>();
 * modal.openCreate(); modal.openEdit(row);
 * <ResourceFormModal open={modal.open} onClose={modal.close} title={modal.editing ? 'Tahrirlash' : "Qo'shish"} …/>
 */
export function useCrudModal<T>() {
  const [state, setState] = useState<{ open: boolean; editing: T | null }>({
    open: false,
    editing: null,
  });
  const openCreate = useCallback(() => setState({ open: true, editing: null }), []);
  const openEdit = useCallback((row: T) => setState({ open: true, editing: row }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  return {
    open: state.open,
    editing: state.editing,
    isEdit: state.editing !== null,
    openCreate,
    openEdit,
    close,
  };
}
