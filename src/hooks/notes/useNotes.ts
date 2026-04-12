"use client"

import { useNotesData } from "@/context/NotesDataContext";
import { useNotesUI } from "@/context/NotesUIContext";

export const useNotes = () => {
    const data = useNotesData();
    const ui = useNotesUI();

    return {
        ...data,
        ...ui,
    };
};