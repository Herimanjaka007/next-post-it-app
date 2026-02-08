"use client"

import { useEffect } from "react"
import Link from "next/link"

interface ErrorProps {
    error: Error & { digest?: string }
    reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Post-it Card Error */}
                <div className="mb-8 relative">
                    {/* Decorative post-it cards in background */}
                    <div className="absolute -top-4 -left-4 w-20 h-24 bg-yellow-300 rounded-lg shadow-lg opacity-50 transform -rotate-12"></div>
                    <div className="absolute -bottom-4 -right-4 w-24 h-20 bg-orange-300 rounded-lg shadow-lg opacity-50 transform rotate-12"></div>

                    {/* Main error card */}
                    <div className="relative bg-red-300 rounded-xl shadow-xl p-8 border border-red-400 flex flex-col items-center text-center gap-4">
                        {/* Error Icon */}
                        <div className="text-5xl">
                            <span className="text-6xl">⚠️</span>
                        </div>

                        <h1 className="text-3xl font-bold text-gray-800">Oops!</h1>

                        <p className="text-gray-700 font-medium">
                            Une erreur s'est produite lors du chargement de vos notes
                        </p>

                        <div className="text-sm text-gray-600 bg-white bg-opacity-60 rounded-lg p-3 max-h-24 overflow-auto w-full">
                            <p className="mb-1 font-semibold text-left">Détails de l'erreur:</p>
                            <p className="text-left break-words font-mono">
                                {error.message || "Une erreur inconnue s'est produite"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-3 mt-12">
                    <button
                        onClick={reset}
                        className="w-full bg-green-300 hover:bg-green-400 text-gray-800 font-semibold py-3 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-green-400"
                    >
                        Réessayer
                    </button>

                    <Link
                        href="/"
                        className="w-full bg-cyan-300 hover:bg-cyan-400 text-gray-800 font-semibold py-3 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-cyan-400 text-center"
                    >
                        Retour à l'accueil
                    </Link>
                </div>

                {/* Decorative elements */}
                <div className="mt-16 flex justify-center gap-4 opacity-70">
                    <div className="w-16 h-16 bg-green-300 rounded-lg transform rotate-45 shadow-md"></div>
                    <div className="w-12 h-12 bg-yellow-300 rounded-lg shadow-md"></div>
                    <div className="w-16 h-16 bg-cyan-300 rounded-lg transform -rotate-12 shadow-md"></div>
                </div>
            </div>
        </div>
    )
}
