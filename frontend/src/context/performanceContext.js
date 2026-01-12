"use client";

import {createContext, useContext, useState} from "react";

const PerformanceContext = createContext();

export function PerformanceProvider({children}) {
    const [correctCount, setCorrectCount] = useState(0);
    const [incorrectCount, setIncorrectCount] = useState(0);

    return (
        <PerformanceContext.Provider
        value={{correctCount, incorrectCount, setCorrectCount, setIncorrectCount}}>
        {children}
        </PerformanceContext.Provider>
    );
}

export function usePerformance() {
    return useContext(PerformanceContext);
}