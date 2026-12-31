"use client";

import { createContext, useContext } from "react";

const SettingsContext = createContext(null);

/**
 * Store settings, published pages and the category tree. The root layout loads
 * them on the server, so every page renders with them already in place.
 */
export const SettingsProvider = ({ value, children }) => (
  <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
);

export const useSettings = () => useContext(SettingsContext).settings;
export const usePublishedPages = () => useContext(SettingsContext).pages;
export const useCategoryTree = () => useContext(SettingsContext).categories;
