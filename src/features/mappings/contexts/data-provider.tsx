'use client';

import type React from 'react';
import { createContext, useContext, useReducer, type ReactNode } from 'react';

// Types
export type InputMode = 'file' | 'manual';

export interface DataRow {
  id: string;
  [key: string]: any;
}

export interface PlaceholderMapping {
  placeholderKey: string;
  columns: string[];
  separator: string;
}

export interface AppState {
  mode: InputMode;
  data: DataRow[];
  activeRowId: string | null;
  placeholderMappings: PlaceholderMapping[];
}

export interface Placeholder {
  key: string;
  label: string;
}

export type AppAction =
  | { type: 'SET_MODE'; payload: InputMode }
  | { type: 'SET_DATA'; payload: DataRow[] }
  | { type: 'ADD_ROW'; payload: DataRow }
  | { type: 'DELETE_ROW'; payload: string }
  | { type: 'CLEAR_DATA' }
  | { type: 'SET_ACTIVE_ROW'; payload: string | null }
  | { type: 'SET_PLACEHOLDER_MAPPINGS'; payload: PlaceholderMapping[] }
  | { type: 'UPDATE_PLACEHOLDER_MAPPING'; payload: PlaceholderMapping }
  | { type: 'RESET_MAPPINGS' };

const createInitialMappings = (
  placeholders: Placeholder[],
): PlaceholderMapping[] =>
  placeholders.map((p) => ({
    placeholderKey: p.key,
    columns: [],
    separator: ' ',
  }));

const createInitialState = (placeholders: Placeholder[]): AppState => ({
  mode: 'manual',
  data: [],
  activeRowId: null,
  placeholderMappings: createInitialMappings(placeholders),
});

function createAppReducer(placeholders: Placeholder[]) {
  return function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
      case 'SET_MODE':
        return { ...state, mode: action.payload };

      case 'SET_DATA':
        return {
          ...state,
          data: action.payload,
          activeRowId: action.payload.length > 0 ? action.payload[0].id : null,
        };

      case 'ADD_ROW':
        const newData = [...state.data, action.payload];
        return {
          ...state,
          data: newData,
          activeRowId: action.payload.id,
        };

      case 'DELETE_ROW':
        const filteredData = state.data.filter(
          (row) => row.id !== action.payload,
        );
        const newActiveRowId =
          filteredData.length > 0
            ? state.activeRowId === action.payload
              ? filteredData[0].id
              : state.activeRowId
            : null;
        return {
          ...state,
          data: filteredData,
          activeRowId: newActiveRowId,
        };

      case 'CLEAR_DATA':
        return {
          ...state,
          data: [],
          activeRowId: null,
          placeholderMappings: createInitialMappings(placeholders),
        };

      case 'SET_ACTIVE_ROW':
        return { ...state, activeRowId: action.payload };

      case 'SET_PLACEHOLDER_MAPPINGS':
        return { ...state, placeholderMappings: action.payload };

      case 'UPDATE_PLACEHOLDER_MAPPING':
        return {
          ...state,
          placeholderMappings: state.placeholderMappings.map((mapping) =>
            mapping.placeholderKey === action.payload.placeholderKey
              ? action.payload
              : mapping,
          ),
        };

      case 'RESET_MAPPINGS':
        return {
          ...state,
          placeholderMappings: createInitialMappings(placeholders),
        };

      default:
        return state;
    }
  };
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  placeholders: Placeholder[];
} | null>(null);

export function DataProvider({
  children,
  initialData = {},
  placeholders,
}: {
  children: ReactNode;
  initialData?: Partial<AppState>;
  placeholders: Placeholder[];
}) {
  const initialState = createInitialState(placeholders);
  const appReducer = createAppReducer(placeholders);

  const [state, dispatch] = useReducer(appReducer, {
    ...initialState,
    ...initialData,
  });

  return (
    <AppContext.Provider value={{ state, dispatch, placeholders }}>
      {children}
    </AppContext.Provider>
  );
}

export function useData() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an DataProvider');
  }
  return context;
}
