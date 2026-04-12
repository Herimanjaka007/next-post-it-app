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
    const resizeRafId = useRef<number | null>(null);
    const prevWindowSize = useRef({ width: window.innerWidth, height: window.innerHeight });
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

    const handleResize = useCallback(() => {
        if (cardRef.current && resizeRafId.current === null) {
            resizeRafId.current = requestAnimationFrame(() => {
                const newWidth = window.innerWidth;
                const newHeight = window.innerHeight;
                const cardWidth = cardRef.current!.offsetWidth;
                const cardHeight = cardRef.current!.offsetHeight;

                let newX = position.x!;
                let newY = position.y!;

                const threshold = 50; // Distance pour considérer "près du bord"

                if (prevWindowSize.current.width - (position.x! + cardWidth) < threshold) {
                    newX = newWidth - cardWidth - 10;
                } else if (position.x! < threshold) {
                    newX = Math.max(0, newX);
                } else {
                    const ratioX = position.x! / prevWindowSize.current.width;
                    newX = ratioX * newWidth;
                }

                if (position.y! < threshold) {
                    newY = Math.max(0, newY);
                } else {
                    const ratioY = position.y! / prevWindowSize.current.height;
                    newY = ratioY * newHeight;
                }

                newX = Math.min(Math.max(0, newX), newWidth - cardWidth);
                newY = Math.max(0, newY);

                const newPosition = { x: newX, y: newY };
                setPosition(newPosition);
                waitAndUpdate(newPosition);

                prevWindowSize.current = { width: newWidth, height: newHeight };
                resizeRafId.current = null;
            });
        }
    }, [position, waitAndUpdate]);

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

    useEffect(() => {
        window.addEventListener("resize", handleResize);
        return () => {
            window.removeEventListener("resize", handleResize);
            if (resizeRafId.current !== null) {
                cancelAnimationFrame(resizeRafId.current);
                resizeRafId.current = null;
            }
        };
    }, [handleResize]);

    useEffect(() => {
        setPosition({ x, y });
    }, [x, y]);

    return {
        position,
        cardRef,
        handleMouseDown,
    };
}
