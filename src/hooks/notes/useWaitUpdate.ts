import { useNotes } from "@/context/NotesContext";
import { NotePayload } from "@/types/notePayload";
import { useCallback, useEffect, useRef, useState } from "react";

export const useWaitUpdate = (
    noteId: string,
    timeout: number = 1.5
) => {
    const timerRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const [loading, setLoading] = useState(false);
    const { updateNote } = useNotes();

    const waitAndUpdate = useCallback(async (payload: NotePayload) => {
        setLoading(true);

        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        const idTimer = setTimeout(() => {
            try {
                updateNote(noteId, payload);
            } catch (error) {
                console.error("Failed to update note:", error);
            } finally {
                setLoading(false);
            }
            timerRef.current = undefined;
        }, timeout * 1000);
        timerRef.current = idTimer;
    }, [updateNote, timeout, noteId]);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    return { loading, waitAndUpdate };
};