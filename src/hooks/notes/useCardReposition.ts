import { useState, useRef, useCallback, useEffect } from "react";
import { useWaitUpdate } from "./useWaitUpdate";
import { NotePayload } from "@/types/notePayload";

export function useCardReposition(
    noteId: string,
    { x, y }: NotePayload,
    noteContainerRef: { current: HTMLDivElement | null }) {

    const [position, setPosition] = useState({ x, y });
    const [dragging, setDragging] = useState(false);
    const dragStartPos = useRef<{ mouseX: number; mouseY: number; cardX: number; cardY: number } | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const rafId = useRef<number | null>(null);
    const { waitAndUpdate } = useWaitUpdate(noteId, 1.5);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        if (cardRef.current) {
            setDragging(true);
            dragStartPos.current = {
                mouseX: e.clientX,
                mouseY: e.clientY,
                cardX: position.x!,
                cardY: position.y!,
            };
            e.preventDefault();
        }
    }, [position]);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (dragging && dragStartPos.current && cardRef.current && noteContainerRef.current) {
            const deltaX = e.clientX - dragStartPos.current.mouseX;
            const deltaY = e.clientY - dragStartPos.current.mouseY;

            const newX = dragStartPos.current.cardX + deltaX;
            const newY = dragStartPos.current.cardY + deltaY;

            const maxX = window.innerWidth - cardRef.current.offsetWidth;
            const noteContainerBottom = noteContainerRef.current.getBoundingClientRect()?.bottom;
            const noteCardBottom = cardRef.current.getBoundingClientRect().bottom;
            if (noteCardBottom + 50 >= noteContainerBottom) {
                noteContainerRef.current.scrollTop += 100;
            }

            const newPosition = {
                x: Math.min(Math.max(0, newX), maxX),
                y: Math.max(0, newY),
            };

            // Throttle position updates using requestAnimationFrame
            if (rafId.current === null) {
                rafId.current = requestAnimationFrame(() => {
                    setPosition(newPosition);
                    rafId.current = null;
                });
            }
        }
    }, [dragging, noteContainerRef]);

    const handleMouseUp = useCallback(() => {
        setDragging(false);
        if (rafId.current !== null) {
            cancelAnimationFrame(rafId.current);
            rafId.current = null;
        }
        waitAndUpdate(position);
        dragStartPos.current = null;
    }, [waitAndUpdate, position]);

    useEffect(() => {
        if (dragging) {
            document.addEventListener("mousemove", handleMouseMove);
            document.addEventListener("mouseup", handleMouseUp);
        } else {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
        }
        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
            if (rafId.current !== null) {
                cancelAnimationFrame(rafId.current);
                rafId.current = null;
            }
        };
    }, [dragging, handleMouseMove, handleMouseUp]);

    // Sync position when props change
    useEffect(() => {
        setPosition({ x, y });
    }, [x, y]);

    return {
        position,
        cardRef,
        handleMouseDown,
    };
}
