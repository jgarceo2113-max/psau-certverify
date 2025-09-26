"use client";

import { useEffect } from "react";
import { fontFamilies } from "../../lib/constants/fonts";

const FontLoader = () => {
  useEffect(() => {
    fontFamilies.forEach((family) => {
      // Trigger loading of common variants
      document.fonts.load(`400 16px "${family}"`);
      document.fonts.load(`700 16px "${family}"`);
      document.fonts.load(`400 italic 16px "${family}"`);
      document.fonts.load(`700 italic 16px "${family}"`);
    });
  }, []);

  return null;
};

export { FontLoader };
