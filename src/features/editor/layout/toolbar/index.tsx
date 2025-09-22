import { TypeIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Panel, ToolButton } from "../../components";
import { useTools } from "../../hooks/use-tools";
import { PlaceholderDropdown } from "./dropdown-placeholders";
import { FileDropdown } from "./file-dropdown";
import { ObjectActions } from "./object-actions";
import { SaveStatusBadge } from "./save-badge";
import { ShapeButtons } from "./shape-buttons";

const Toolbar = () => {
  const { handleAddText, handleAddShape, handleAddPlaceholder } = useTools();

  return (
    <Panel className="top-2 left-1/2 min-w-0 -translate-x-1/2">
      <FileDropdown />
      <Separator orientation="vertical" className="!h-8" />
      <ToolButton
        title="Add Text"
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={handleAddText}
      >
        <TypeIcon className="size-4" />
      </ToolButton>
      <Separator orientation="vertical" className="!h-8" />
      <ShapeButtons onAddShape={handleAddShape} />
      <Separator orientation="vertical" className="!h-8" />
      <PlaceholderDropdown onClick={handleAddPlaceholder} />
      <Separator orientation="vertical" className="!h-8" />
      <ObjectActions />
      <Separator orientation="vertical" className="!h-8" />
      <SaveStatusBadge />
    </Panel>
  );
};

export { Toolbar };
