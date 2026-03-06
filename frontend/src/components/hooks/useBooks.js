import { useState, useEffect, useCallback } from 'react'
import { bookAPI, getErrorMessage } from '../services/api'
import toast from 'react-hot-toast'

export const useBooks = (params = {}) => {
    const [books, setBooks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(0)

    const fetchBooks = useCallback(async (queryParams) => {
        setLoading(true)
        setError(null)
        try {
            const res = await bookAPI.getAll(queryParams)
            setBooks(res.data.books)
            setTotal(res.data.total)
            setTotalPages(res.data.totalPages)
        } catch (err) {
            const msg = getErrorMessage(err)
            setError(msg)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchBooks(params)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(params)])

    return { books, loading, error, total, totalPages, refetch: fetchBooks }
}

export const useBook = (id) => {
    const [book, setBook] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (!id) return
        setLoading(true)
        bookAPI.getById(id)
            .then(res => setBook(res.data.book))
            .catch(err => setError(getErrorMessage(err)))
            .finally(() => setLoading(false))
    }, [id])

    return { book, loading, error }
}