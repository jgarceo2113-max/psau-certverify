"use client";

import { useRef } from "react";
import { MobileNotice } from "./components";
import { DragConstraintsProvider } from "./context/drag-context";
import { Background, Canvas, Properties, Toolbar, Zoom } from "./layout";

const EditorPage = () => {
  const constraintsRef = useRef<HTMLDivElement>(null);

  return (
    <div className="bg-secondary h-screen w-full">
      <Background />
      <MobileNotice />

      <div className="relative hidden size-full overflow-hidden sm:block">
        <Canvas />
        <div
          ref={constraintsRef}
          className="pointer-events-none fixed inset-0"
        />
        <DragConstraintsProvider value={constraintsRef}>
          <Toolbar />
          <Zoom />
          <Properties />
        </DragConstraintsProvider>
      </div>
    </div>
  );
};

export { EditorPage };
