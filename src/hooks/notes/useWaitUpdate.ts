import { useNotes } from "@/context/NotesContext";
import { NotePayload } from "@/types/notePayload";
import { useCallback, useEffect, useRef, useState } from "react";

export const useWaitUpdate = (
    noteId: string,
    timeout: number = 2
) => {
    const timerRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const isMountedRef = useRef(true);
    const [loading, setLoading] = useState(false);
    const { updateNote } = useNotes();

    const waitAndUpdate = useCallback(async (payload: NotePayload) => {
        setLoading(true);
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        const idTimer = setTimeout(async () => {
            try {
                await updateNote(noteId, payload);
            } catch (error) {
                console.error("Failed to update note:", error);
            } finally {
                if (isMountedRef.current) {
                    setLoading(false);
                }
            }
            timerRef.current = undefined;
        }, timeout * 1000);
        timerRef.current = idTimer;
    }, [updateNote, timeout, noteId]);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            isMountedRef.current = false;
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    return { loading, waitAndUpdate };
};