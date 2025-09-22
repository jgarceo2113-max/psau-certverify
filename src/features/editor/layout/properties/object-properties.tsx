import {
  AlignmentControls,
  DistributeSettings,
  GroupSettings,
  LayerControls,
  PlaceholderSettings,
  PositionSizeControls,
  PropertyHeader,
  ShapeSettings,
  TextSettings,
} from "./settings";

const ObjectProperties = () => {
  return (
    <div className="grid grid-cols-1 gap-4">
      <PropertyHeader />
      <AlignmentControls />
      <LayerControls />
      <DistributeSettings />
      <GroupSettings />
      <PositionSizeControls />
      <ShapeSettings />
      <TextSettings />
      <PlaceholderSettings />
    </div>
  );
};

export { ObjectProperties };
