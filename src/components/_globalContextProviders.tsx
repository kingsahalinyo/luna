import { ReactNode } from "react";
import { ThemeModeProvider } from "../helpers/themeMode";
import { TooltipProvider } from "./Tooltip";
import { Toaster } from "./Toaster";
import { ScrollToHashElement } from "./ScrollToHashElement";

export const GlobalContextProviders = ({ children }: { children: ReactNode }) => (
  <ThemeModeProvider>
    <ScrollToHashElement />
    <TooltipProvider>
      {children}
      <Toaster />
    </TooltipProvider>
  </ThemeModeProvider>
);
