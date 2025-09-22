"use client";

import {
  isImage,
  isText,
  type Artboard,
  type Placeholder as PlaceholderObject,
} from "@/features/editor/types";
import { applyDefaults } from "@/features/editor/utils";
import { useToastStore } from "@/stores/toast-store";
import { ID } from "appwrite";
import { Canvas, FabricText, type Rect } from "fabric";
import QRCode from "qrcode";
import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

// Types
export type InputMode = "file" | "manual";

export interface DataRow {
  id: string;
  [key: string]: any;
}

export interface PlaceholderMapping {
  placeholderKey: string;
  columns: string[];
  separator: string;
}

export interface Placeholder {
  key: string;
  label: string;
  mappable: boolean;
}

export interface AppState {
  mode: InputMode;
  data: DataRow[];
  activeRowId: string | null;
  placeholderMappings: PlaceholderMapping[];
  loading: boolean;
  error: string | null;
}

export type AppAction =
  | { type: "SET_MODE"; payload: InputMode }
  | { type: "SET_DATA"; payload: DataRow[] }
  | { type: "ADD_ROW"; payload: DataRow }
  | { type: "DELETE_ROW"; payload: string }
  | { type: "CLEAR_DATA" }
  | { type: "SET_ACTIVE_ROW"; payload: string | null }
  | { type: "SET_PLACEHOLDER_MAPPINGS"; payload: PlaceholderMapping[] }
  | { type: "UPDATE_PLACEHOLDER_MAPPING"; payload: PlaceholderMapping }
  | { type: "RESET_MAPPINGS" }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_PLACEHOLDERS"; payload: Placeholder[] };

const createInitialMappings = (
  placeholders: Placeholder[],
): PlaceholderMapping[] =>
  placeholders.map((p) => ({
    placeholderKey: p.key,
    columns: [],
    separator: " ",
  }));

const createInitialState = (): AppState => ({
  mode: "manual",
  data: [],
  activeRowId: null,
  placeholderMappings: [],
  loading: true,
  error: null,
});

// Memoized reducer creator to prevent recreation
const createAppReducer = (placeholders: Placeholder[]) => {
  return function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
      case "SET_MODE":
        return { ...state, mode: action.payload };

      case "SET_DATA":
        return {
          ...state,
          data: action.payload,
          activeRowId: action.payload.length > 0 ? action.payload[0].id : null,
        };

      case "ADD_ROW":
        return {
          ...state,
          data: [...state.data, action.payload],
          activeRowId: action.payload.id,
        };

      case "DELETE_ROW": {
        const filteredData = state.data.filter(
          (row) => row.id !== action.payload,
        );
        return {
          ...state,
          data: filteredData,
          activeRowId:
            filteredData.length > 0
              ? state.activeRowId === action.payload
                ? filteredData[0].id
                : state.activeRowId
              : null,
        };
      }

      case "CLEAR_DATA":
        return {
          ...state,
          data: [],
          activeRowId: null,
          placeholderMappings: createInitialMappings(placeholders),
        };

      case "SET_ACTIVE_ROW":
        return { ...state, activeRowId: action.payload };

      case "SET_PLACEHOLDER_MAPPINGS":
        return { ...state, placeholderMappings: action.payload };

      case "UPDATE_PLACEHOLDER_MAPPING":
        return {
          ...state,
          placeholderMappings: state.placeholderMappings.map((mapping) =>
            mapping.placeholderKey === action.payload.placeholderKey
              ? action.payload
              : mapping,
          ),
        };

      case "RESET_MAPPINGS":
        return {
          ...state,
          placeholderMappings: createInitialMappings(placeholders),
        };

      case "SET_LOADING":
        return { ...state, loading: action.payload };

      case "SET_ERROR":
        return { ...state, error: action.payload };

      case "SET_PLACEHOLDERS":
        return {
          ...state,
          placeholderMappings: createInitialMappings(action.payload),
        };

      default:
        return state;
    }
  };
};

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  placeholders: Placeholder[];
  generatePreview: (rowId: string | null) => Promise<string>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function DataProvider({
  children,
  id,
  initialData = {},
}: {
  children: ReactNode;
  id: string;
  initialData?: Partial<AppState>;
}) {
  const [placeholders, setPlaceholders] = useState<Placeholder[]>([]);
  const canvasRef = useRef<Canvas | null>(null);
  const artboardRef = useRef<Rect | null>(null);
  const loadingRef = useRef<boolean>(false);
  const defaultPlaceholderTextRef = useRef<Record<string, string>>({});
  const [templateLoaded, setTemplateLoaded] = useState(false);

  const stopError = useToastStore((s) => s.stopError);
  const stopSuccess = useToastStore((s) => s.stopSuccess);

  // Memoize reducer to prevent recreation
  const reducer = useMemo(() => createAppReducer(placeholders), [placeholders]);

  const [state, dispatch] = useReducer(reducer, {
    ...createInitialState(),
    ...initialData,
  });

  // Memoize placeholder mappings lookup
  const mappingsMap = useMemo(() => {
    return new Map(
      state.placeholderMappings.map((mapping) => [
        mapping.placeholderKey,
        mapping,
      ]),
    );
  }, [state.placeholderMappings]);

  // Memoize data lookup
  const dataMap = useMemo(() => {
    return new Map(state.data.map((row) => [row.id, row]));
  }, [state.data]);

  const generatePreview = useCallback(
    async (rowId: string | null): Promise<string> => {
      if (!loadTemplate) {
        throw new Error("Template not loaded");
      }

      if (!rowId) {
        throw new Error("No active row id");
      }

      const canvas = canvasRef.current;
      const artboard = artboardRef.current;

      if (!canvas || !artboard) {
        throw new Error("Canvas or artboard not initialized");
      }

      const row = dataMap.get(rowId);
      if (!row) {
        throw new Error("Row not found");
      }

      // Batch object updates for better performance
      const objects = canvas.getObjects();
      canvas.discardActiveObject();

      const certificateId = ID.unique();

      for (const [index, obj] of objects.entries()) {
        if (!(obj as PlaceholderObject).isPlaceholder) continue;
        const ph = obj as PlaceholderObject;

        if (ph.variant === "certificate-id") {
          if (isText(ph)) ph.set({ text: certificateId });
          continue;
        }

        if (ph.variant === "qr-code") {
          if (isImage(ph)) {
            const qrDataURL = await QRCode.toDataURL(
              certificateId || "unknown",
              {
                margin: 2,
                scale: 3,
              },
            );

            const originalW = ph.width;
            const originalH = ph.height;

            await ph
              .setSrc(qrDataURL, { crossOrigin: "anonymous" })
              .then(() => {
                ph.scaleToHeight(originalH);
                ph.scaleToWidth(originalW);
              });

            continue;
          }
        }

        const key = ph.placeholderId ?? `${ph.variant || "default"}_${index}`;
        const mapping = mappingsMap.get(key);
        const defaultText = defaultPlaceholderTextRef.current[key] ?? "";

        // Handle text placeholders
        let newText = "";
        if (state.mode === "manual") {
          newText = row[key] || "";
        } else if (mapping?.columns.length) {
          const values = mapping.columns
            .map((col) => row[col] || "")
            .filter(Boolean);
          if (values.length > 0) newText = values.join(mapping.separator);
        }

        newText = newText || defaultText;
        if (isText(obj)) obj.set({ text: newText });
      }

      // Single render call after all updates
      canvas.requestRenderAll();
      const jsn = canvas.toJSON();
      const jsonB = new Blob([JSON.stringify(jsn)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(jsonB);

      // window.open(url, "_target");
      URL.revokeObjectURL(url);

      const artboardLeft = artboard.left! - artboard.width! / 2;
      const artboardTop = artboard.top! - artboard.height! / 2;

      // Optimize viewport transformation
      const originalVpt = canvas.viewportTransform!;
      canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);

      try {
        const snapshot = canvas.toDataURL({
          format: "png", // PNG for better quality
          left: artboardLeft,
          top: artboardTop,
          width: artboard.width,
          height: artboard.height,
          multiplier: 2,
          quality: 1,
          enableRetinaScaling: false,
        });

        // Convert directly without extra fetch
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0);

            canvas.toBlob(
              (blob) => {
                if (blob) {
                  resolve(URL.createObjectURL(blob));
                } else {
                  reject(new Error("Failed to create blob"));
                }
              },
              "image/png",
              1,
            );
          };
          img.onerror = () => reject(new Error("Failed to load image"));
          img.src = snapshot;
        });
      } finally {
        canvas.setViewportTransform(originalVpt);
      }
    },
    [templateLoaded, mappingsMap, dataMap, state.mode],
  );

  const loadTemplate = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;

    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });

    try {
      const fetchURL = `/api/templates?fileId=${id}`;
      const res = await fetch(fetchURL);
      if (!res.ok) {
        throw new Error(
          `Template fetch failed: ${res.status} ${res.statusText}`,
        );
      }

      const templateData = await res.json();
      const hiddenCanvas = document.createElement("canvas");
      const fabricCanvas = new Canvas(hiddenCanvas);

      applyDefaults();
      await fabricCanvas.loadFromJSON(templateData);

      const objects = fabricCanvas.getObjects();
      let artboard: Rect | null = null;
      const placeholdersList: Placeholder[] = [];

      // Single loop for better performance
      objects.forEach((obj: any, index: number) => {
        if (obj.type.toLowerCase() === "rect" && (obj as Artboard).isArtboard) {
          artboard = obj as Rect;
        }

        if ((obj as PlaceholderObject).isPlaceholder) {
          const ph = obj as PlaceholderObject;
          const key = ph.placeholderId ?? `${ph.variant || "default"}_${index}`;

          const placeholderName =
            ph.placeholderName || `Placeholder ${index + 1}`;

          const isMappable = !["qr-code", "certificate-id"].includes(
            ph.variant,
          );

          if (isMappable) {
            if (!(key in defaultPlaceholderTextRef.current)) {
              defaultPlaceholderTextRef.current[key] =
                (ph as FabricText).text || "";
            }
          }

          placeholdersList.push({
            key,
            label: placeholderName,
            mappable: isMappable,
          });
        }
      });

      // Batch state updates
      canvasRef.current = fabricCanvas;
      artboardRef.current = artboard;
      setPlaceholders(placeholdersList);
      setTemplateLoaded(true);
      dispatch({ type: "SET_PLACEHOLDERS", payload: placeholdersList });
      stopSuccess("Template loaded");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load template";
      dispatch({ type: "SET_ERROR", payload: message });
      console.error("Template loading error:", err);
      stopError("Something went wrong. Please try again.");
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
      loadingRef.current = false;
    }
  }, [id, stopError, stopSuccess]);

  useEffect(() => {
    loadTemplate();

    return () => {
      if (canvasRef.current) {
        canvasRef.current.dispose();
        canvasRef.current = null;
      }
      artboardRef.current = null;
      setTemplateLoaded(false);
    };
  }, [loadTemplate]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(
    (): AppContextValue => ({
      state,
      dispatch,
      placeholders,
      generatePreview,
    }),
    [state, placeholders, generatePreview],
  );

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
}

export function useData() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
