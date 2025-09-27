import {
  AlignmentControls,
  DistributeSettings,
  GroupSettings,
  LayerControls,
  PlaceholderSettings,
  PositionSizeControls,
  PropertyHeader,
  QRCodeSettings,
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
      <QRCodeSettings />
    </div>
  );
};

export { ObjectProperties };
