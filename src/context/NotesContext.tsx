"use client"

import { Color } from "@/types/Color";
import { Note } from "@/types/note";
import { NoteFrontEnd } from "@/types/noteFrontend";
import { NotePayload } from "@/types/notePayload";
import { createContext, useState, useContext, ReactNode, useCallback, useEffect } from "react";

interface NotesContextType {
    notes: NoteFrontEnd[];
    activeNoteId: string | null;
    setActiveNoteId: (id: string | null) => void;
    addNote: (note: Note) => void;
    updateNote: (noteId: string, note: NotePayload) => void;
    deleteNote: (noteId: string) => void;
    selectedColor: Color;
    setSelectedColor: (color: Color) => void;
    loading: boolean;
    error: Error | null;
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const NotesProvider = ({ children }: { children: ReactNode }) => {
    const [notes, setNotes] = useState<NoteFrontEnd[]>([]);
    const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<Color>("cyan");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const addNote = useCallback(async (note: Note) => {
        try {
            const res = await fetch("/api/notes", {
                method: "POST",
                body: JSON.stringify(note)
            });
            if (!res.ok) throw new Error(`Failed to add note: ${res.status} ${res.statusText}`);
            const newNote = await res.json();
            setNotes(prevNotes => [...prevNotes, newNote]);
        } catch (err) {
            const error = err instanceof Error ? err : new Error("Unknown error occurred");
            console.error("Error adding note:", error);
            setError(error);
        }
    }, []);

    const updateNote = useCallback(async (noteId: string, note: NotePayload) => {
        try {
            const res = await fetch(`/api/notes/${noteId}`, {
                method: "PUT",
                body: JSON.stringify(note)
            });
            if (!res.ok) throw new Error(`Failed to update note: ${res.status} ${res.statusText}`);
            // Update local state immediately for better UX
            setNotes(prevNotes =>
                prevNotes.map(n => n.id === noteId ? { ...n, ...note } : n)
            );
        } catch (err) {
            const error = err instanceof Error ? err : new Error("Unknown error occurred");
            console.error("Error updating note:", error);
            setError(error);
        }
    }, []);

    const deleteNote = useCallback(async (noteId: string) => {
        try {
            const res = await fetch(`/api/notes/${noteId}`, {
                method: "DELETE",
            });
            if (!res.ok) throw new Error(`Failed to delete note: ${res.status} ${res.statusText}`);
            setNotes(prevNotes => prevNotes.filter(note => note.id !== noteId));
        } catch (err) {
            const error = err instanceof Error ? err : new Error("Unknown error occurred");
            console.error("Error deleting note:", error);
            setError(error);
        }
    }, []);

    const getNotes = useCallback(async (): Promise<NoteFrontEnd[]> => {
        try {
            const res = await fetch("/api/notes");
            if (!res.ok) throw new Error(`Failed to fetch notes: ${res.status} ${res.statusText}`);
            const notes = await res.json();
            setError(null);
            return notes;
        } catch (err) {
            const error = err instanceof Error ? err : new Error("Unknown error occurred");
            console.error("Error fetching notes:", error);
            setError(error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);


    useEffect(() => {
        getNotes().then(setNotes);
    }, [getNotes]);

    const value = {
        loading,
        notes,
        activeNoteId,
        setActiveNoteId,
        addNote,
        updateNote,
        deleteNote,
        selectedColor,
        setSelectedColor,
        error
    };
    return (
        <NotesContext.Provider value={value}>
            {children}
        </NotesContext.Provider>
    );
};

export const useNotes = (): NotesContextType => {
    const context = useContext(NotesContext);
    if (!context) {
        throw new Error("useNotes must be used within a NotesProvider");
    }
    return context;
};
