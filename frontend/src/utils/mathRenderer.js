/**
 * Trigger MathJax to re-render LaTeX in the given DOM element
 */
export const renderMath = (element) => {
    if (window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise(element ? [element] : undefined).catch(console.warn)
    }
}

/**
 * Check if a string contains LaTeX patterns
 */
export const hasLatex = (text) => {
    return /(\$[^$]+\$|\\\(|\\\[|\\begin\{)/.test(text)
}