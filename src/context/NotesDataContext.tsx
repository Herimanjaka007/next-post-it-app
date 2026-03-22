"use client"

import { Color } from "@/types/Color";
import { Note } from "@/types/note";
import { NoteFrontEnd } from "@/types/noteFrontend";
import { NotePayload } from "@/types/notePayload";
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";

interface NotesDataContextType {
    notes: NoteFrontEnd[];
    addNote: (note: Note) => Promise<void>;
    updateNote: (noteId: string, note: NotePayload) => Promise<void>;
    deleteNote: (noteId: string) => Promise<void>;
    loading: boolean;
    error: Error | null;
}

const NotesDataContext = createContext<NotesDataContextType | undefined>(undefined);

export const NotesDataProvider = ({ children }: { children: ReactNode }) => {
    const [notes, setNotes] = useState<NoteFrontEnd[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const addNote = useCallback(async (note: Note) => {
        try {
            const res = await fetch("/api/notes", {
                method: "POST",
                body: JSON.stringify(note),
            });
            if (!res.ok) throw new Error(`Failed to add note: ${res.status} ${res.statusText}`);
            const newNote = await res.json();
            setNotes(prevNotes => [...prevNotes, newNote]);
        } catch (err) {
            const e = err instanceof Error ? err : new Error("Unknown error occurred");
            setError(e);
            throw e;
        }
    }, []);

    const updateNote = useCallback(async (noteId: string, note: NotePayload) => {
        try {
            const res = await fetch(`/api/notes/${noteId}`, {
                method: "PUT",
                body: JSON.stringify(note),
            });
            if (!res.ok) throw new Error(`Failed to update note: ${res.status} ${res.statusText}`);
            setNotes(prevNotes => prevNotes.map(n =>
                n.id === noteId
                    ? ({ ...n, ...note } as NoteFrontEnd)
                    : n
            ));
        } catch (err) {
            const e = err instanceof Error ? err : new Error("Unknown error occurred");
            setError(e);
            throw e;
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
            const e = err instanceof Error ? err : new Error("Unknown error occurred");
            setError(e);
            throw e;
        }
    }, []);

    const getNotes = useCallback(async () => {
        try {
            const res = await fetch("/api/notes");
            if (!res.ok) throw new Error(`Failed to fetch notes: ${res.status} ${res.statusText}`);
            const notes = await res.json();
            setError(null);
            setNotes(notes);
        } catch (err) {
            const e = err instanceof Error ? err : new Error("Unknown error occurred");
            setError(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        getNotes();
    }, [getNotes]);

    const value: NotesDataContextType = {
        notes,
        addNote,
        updateNote,
        deleteNote,
        loading,
        error,
    };

    return <NotesDataContext.Provider value={value}>{children}</NotesDataContext.Provider>;
};

export const useNotesData = (): NotesDataContextType => {
    const context = useContext(NotesDataContext);
    if (!context) throw new Error("useNotesData must be used within a NotesDataProvider");
    return context;
};
