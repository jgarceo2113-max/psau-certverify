import { Canvas } from "fabric";
import { applyDefaults } from "@/features/editor/utils";
import type { DataRow, InputMode, PlaceholderMapping } from "../contexts";

export const getPreviewValue = (
  inputMode: InputMode,
  placeholderKey: string,
  placeholderMappings: PlaceholderMapping[],
  activeRow?: DataRow,
): string => {
  const mapping = placeholderMappings.find(
    (m) => m.placeholderKey === placeholderKey,
  );
  if (!mapping || !activeRow) return "";

  if (inputMode === "manual") {
    // In manual mode, use the direct field value
    return activeRow[placeholderKey] || "";
  } else {
    // In file mode, concatenate mapped columns
    const values = mapping.columns
      .map((column) => activeRow[column] || "")
      .filter((value) => String(value).trim() !== "");

    return values.join(mapping.separator);
  }
};

export const getPlaceholders = async (
  id: string,
  canvas: HTMLCanvasElement | null,
) => {
  if (!canvas || !id) return;

  const res = await fetch(`/api/templates?fileId=${id}`);
  if (!res.ok) throw new Error(`Template fetch failed: ${res.status}`);

  const templateData = await res.json();
  const fabricCanvas = new Canvas(canvas);

  applyDefaults();

  // v6: loadFromJSON returns a Promise
  await fabricCanvas.loadFromJSON(templateData);

  // all objects are available now
  const objects = fabricCanvas.getObjects();

  // return only placeholders
  return objects.filter((obj) => (obj as any).isPlaceholder === true);
};
