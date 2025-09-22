import { ToolButton } from "../../components";
import { ShapeItems } from "../../constants/shapes";
import type { ShapeType } from "../../types";

const ShapeButtons = ({
  onAddShape,
}: {
  onAddShape: (shape: ShapeType) => void;
}) => {
  return Object.entries(ShapeItems).map(([key, { label, icon: Icon }]) => (
    <ToolButton
      key={key}
      title={label}
      variant="ghost"
      size="icon"
      className="size-8"
      onClick={() => onAddShape(key as ShapeType)}
    >
      <Icon className="size-4" />
    </ToolButton>
  ));
};

export { ShapeButtons };
