"use client"

import { Color } from "@/types/Color";
import { createContext, useContext, useState, ReactNode } from "react";

interface NotesUIContextType {
    activeNoteId: string | null;
    setActiveNoteId: (id: string | null) => void;
    selectedColor: Color;
    setSelectedColor: (color: Color) => void;
}

const NotesUIContext = createContext<NotesUIContextType | undefined>(undefined);

export const NotesUIProvider = ({ children }: { children: ReactNode }) => {
    const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<Color>("cyan");

    const value = {
        activeNoteId,
        setActiveNoteId,
        selectedColor,
        setSelectedColor,
    };

    return <NotesUIContext.Provider value={value}>{children}</NotesUIContext.Provider>;
};

export const useNotesUI = (): NotesUIContextType => {
    const context = useContext(NotesUIContext);
    if (!context) throw new Error("useNotesUI must be used within a NotesUIProvider");
    return context;
};