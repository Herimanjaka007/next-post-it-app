"use client"

import { ReactNode } from "react";
import { NotesDataProvider } from "./NotesDataContext";
import { NotesUIProvider } from "./NotesUIContext";

interface NotesProviderProps {
    children: ReactNode;
}

export const NotesProvider = ({ children }: NotesProviderProps) => {
    return (
        <NotesDataProvider>
            <NotesUIProvider>{children}</NotesUIProvider>
        </NotesDataProvider>
    );
};