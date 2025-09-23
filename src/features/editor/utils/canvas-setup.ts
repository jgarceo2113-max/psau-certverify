import { throttle } from "@/lib/utils";
import { BaseFabricObject, type Canvas, InteractiveFabricObject } from "fabric";
import { useCanvasStore } from "../stores/canvas-store";
import type { FabricTransformEvent, SnapContext } from "../types";
import { makeSnapshotHandler } from "./artboard";
import { makeResizeHandler } from "./canvas";
import "./extensions";
import { clearSnapLines, handleObjectMoving, snapToPosition } from "./snapping";

export const applyDefaults = () => {
  InteractiveFabricObject.ownDefaults = {
    ...InteractiveFabricObject.ownDefaults,
    cornerStyle: "circle",
    cornerColor: "#000",
    borderColor: "#000",
    cornerSize: 10,
    padding: 4,
    centeredRotation: true,
    borderDashArray: [5, 5],
    originX: "center",
    originY: "center",
    hoverCursor: "pointer",
    moveCursor: "move",
  };

  InteractiveFabricObject.customProperties = [
    "isPlaceholder",
    "placeholderName",
    "variant",
    "placeholderId",
    "polygonType",
    "variant",
    "sides",
    "isPolygon",
    "starInset",
    "isArtboard",
    "selectable",
    "evented",
  ];

  BaseFabricObject.ownDefaults = {
    ...BaseFabricObject.ownDefaults,
    originX: "center",
    originY: "center",
    strokeUniform: true,
  };

  BaseFabricObject.customProperties = [
    ...(BaseFabricObject.customProperties || []),
    "isArtboard",
  ];
};

const blockContextMenu = (container: HTMLDivElement) => {
  const handler = (e: MouseEvent) => {
    e.preventDefault();
    return false;
  };
  container.addEventListener("contextmenu", handler);
  return () => container.removeEventListener("contextmenu", handler);
};

export const attachCanvasEvents = (
  canvas: Canvas,
  container: HTMLDivElement,
  snapCtx: SnapContext,
) => {
  const { setObjects, setArtboardPreview, artboard, setSaveStatus } =
    useCanvasStore.getState();

  const throttleSetObjects = throttle(() => {
    setObjects(canvas.getActiveObject() ?? null);
    setSaveStatus("unsaved");
  }, 100);

  // Handle artboard snapshot
  const getArtboardSnapshot = makeSnapshotHandler(
    canvas,
    snapCtx.artboard,
    setArtboardPreview,
  );
  getArtboardSnapshot();

  // Selection handlers
  const handleSelectionCreated = () => {
    throttleSetObjects();
  };
  const handleSelectionUpdated = () => {
    throttleSetObjects();
  };
  const handleSelectionCleared = () => {
    setObjects(null);
    getArtboardSnapshot();
    clearSnapLines(canvas, snapCtx);
  };

  const handleObjectScaling = () => {
    throttleSetObjects();
  };

  const handleObjectRotating = () => {
    throttleSetObjects();
  };

  // Movement + snap handlers
  const onObjectMoving = (e: unknown) => {
    const evt = e as FabricTransformEvent;
    handleObjectMoving(snapCtx, evt);
    throttleSetObjects();
  };

  const handleLayerRender = () => {
    if (!artboard) return;

    const objects = canvas.getObjects();
    if (objects.indexOf(artboard) !== 0) {
      canvas.moveObjectTo(artboard, 0);
    }
  };

  const onObjectModifiedSnap = (e: unknown) => {
    snapToPosition(snapCtx, e as FabricTransformEvent);
    throttleSetObjects();
    handleLayerRender();
  };

  // Mouse up => clear lines soon after
  const onMouseUp = () => setTimeout(() => clearSnapLines(canvas, snapCtx), 50);

  // Canvas resize on browser resize
  const handleResize = makeResizeHandler(snapCtx, container);
  handleResize();

  // Block context menu on canvas
  const cleanupContextMenu = blockContextMenu(container);

  // --- Register listeners ---
  window.addEventListener("resize", handleResize);

  canvas.on("object:moving", onObjectMoving);
  canvas.on("object:modified", onObjectModifiedSnap);

  canvas.on("object:scaling", handleObjectScaling);
  canvas.on("object:rotating", handleObjectRotating);

  canvas.on("selection:created", handleSelectionCreated);
  canvas.on("selection:updated", handleSelectionUpdated);
  canvas.on("selection:cleared", handleSelectionCleared);

  canvas.on("mouse:up", onMouseUp);

  // --- Return cleanup ---
  return () => {
    cleanupContextMenu();
    window.removeEventListener("resize", handleResize);

    canvas.off("object:moving", onObjectMoving);
    canvas.off("object:modified", onObjectModifiedSnap);

    canvas.off("object:scaling", handleObjectScaling);
    canvas.off("object:rotating", handleObjectRotating);

    canvas.off("object:added", getArtboardSnapshot);
    canvas.off("object:removed", getArtboardSnapshot);
    canvas.off("object:modified", getArtboardSnapshot);

    canvas.off("selection:created", handleSelectionCreated);
    canvas.off("selection:updated", handleSelectionUpdated);
    canvas.off("selection:cleared", handleSelectionCleared);

    canvas.off("mouse:up", onMouseUp);

    clearSnapLines(canvas, snapCtx);
    setObjects(null);
    setArtboardPreview(null);
    setSaveStatus("unsaved");
  };
};
