"use client";

import { SharedImageProvider } from "./SharedImageContext";
import { ThemeProvider } from "./ThemeProvider";

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProvider>
            <SharedImageProvider>{children}</SharedImageProvider>
        </ThemeProvider>
    );
}
