import { DataRow, InputMode, PlaceholderMapping } from '../contexts';

export const getPreviewValue = (
  inputMode: InputMode,
  placeholderKey: string,
  placeholderMappings: PlaceholderMapping[],
  activeRow?: DataRow,
): string => {
  const mapping = placeholderMappings.find(
    (m) => m.placeholderKey === placeholderKey,
  );
  if (!mapping || !activeRow) return '';

  if (inputMode === 'manual') {
    // In manual mode, use the direct field value
    return activeRow[placeholderKey] || '';
  } else {
    // In file mode, concatenate mapped columns
    const values = mapping.columns
      .map((column) => activeRow[column] || '')
      .filter((value) => String(value).trim() !== '');

    return values.join(mapping.separator);
  }
};
