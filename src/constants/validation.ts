export const CERTIFICATE_FILE = {
  ACCEPTED_TYPES: {
    "image/png": [".png"],
    "image/jpeg": [".jpg", ".jpeg"],
    "application/pdf": [".pdf"],
  } as const,
  MAX_FILE: 1,
  MAX_FILE_SIZE: 10 * 1024 ** 2,
};
