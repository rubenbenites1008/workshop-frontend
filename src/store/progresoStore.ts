import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Estado local optimista de lecciones completadas
// Se sincroniza con el backend pero permite UX inmediata
interface ProgresoState {
  leccionesCompletadas: Record<string, Set<string>>; // claseId -> Set<leccionId>

  marcarLeccionCompletada: (claseId: string, leccionId: string) => void;
  isLeccionCompletada: (claseId: string, leccionId: string) => boolean;
  resetProgreso: (claseId: string) => void;
}

export const useProgresoStore = create<ProgresoState>()(
  persist(
    (set, get) => ({
      leccionesCompletadas: {},

      marcarLeccionCompletada: (claseId, leccionId) =>
        set((state) => {
          const existentes = state.leccionesCompletadas[claseId] ?? new Set<string>();
          const nuevas = new Set(existentes);
          nuevas.add(leccionId);
          return {
            leccionesCompletadas: {
              ...state.leccionesCompletadas,
              [claseId]: nuevas,
            },
          };
        }),

      isLeccionCompletada: (claseId, leccionId) => {
        const set = get().leccionesCompletadas[claseId];
        return set ? set.has(leccionId) : false;
      },

      resetProgreso: (claseId) =>
        set((state) => {
          const { [claseId]: _removed, ...rest } = state.leccionesCompletadas;
          return { leccionesCompletadas: rest };
        }),
    }),
    {
      name: 'nymeria-progreso',
      // Los Sets no se serializan bien con JSON — convertir a arrays
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          if (!str) return null;
          const parsed = JSON.parse(str);
          const state = parsed.state;
          const lecciones: Record<string, Set<string>> = {};
          for (const [k, v] of Object.entries(state.leccionesCompletadas ?? {})) {
            lecciones[k] = new Set(v as string[]);
          }
          return { ...parsed, state: { ...state, leccionesCompletadas: lecciones } };
        },
        setItem: (name, value) => {
          const lecciones: Record<string, string[]> = {};
          for (const [k, v] of Object.entries(value.state.leccionesCompletadas)) {
            lecciones[k] = Array.from(v as Set<string>);
          }
          localStorage.setItem(
            name,
            JSON.stringify({ ...value, state: { ...value.state, leccionesCompletadas: lecciones } })
          );
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);
