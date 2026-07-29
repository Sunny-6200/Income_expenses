import React, { useContext, useState, useCallback } from "react"
import { getAuthenticatedClient, getStoredAuth } from '../utils/adminApi'

const GlobalContext = React.createContext()

export const GlobalProvider = ({ children }) => {
    const [incomes, setIncomes] = useState([])
    const [expenses, setExpenses] = useState([])
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    // ─── Helpers ────────────────────────────────────────────────────────────
    const clearError = () => setError(null)

    const resetTransactions = useCallback(() => {
        setIncomes([])
        setExpenses([])
        setError(null)
        setLoading(false)
    }, [])

    const handleError = (err) => {
        const message =
            err?.response?.data?.message ||
            err?.message ||
            "An unexpected error occurred."
        setError(message)
    }

    const getClient = () => getAuthenticatedClient()

    const hasActiveAuth = () => {
        const auth = getStoredAuth()
        return Boolean(auth?.token)
    }

    // ─── Income ─────────────────────────────────────────────────────────────
    const getIncomes = useCallback(async () => {
        const client = getClient()

        if (!hasActiveAuth()) {
            setIncomes([])
            setError(null)
            return
        }

        setLoading(true)
        try {
            const { data } = await client.get('/get-incomes')
            setIncomes(Array.isArray(data) ? data : [])
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }, [])

    const addIncome = async (income) => {
        const client = getClient()
        setLoading(true)
        try {
            await client.post('/add-income', income)
            await getIncomes()
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }

    const deleteIncome = async (id) => {
        const client = getClient()
        setLoading(true)
        try {
            await client.delete(`/delete-income/${id}`)
            await getIncomes()
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }

    const totalIncome = () =>
        incomes.reduce((sum, item) => sum + item.amount, 0)

    // ─── Expenses ───────────────────────────────────────────────────────────
    const getExpenses = useCallback(async () => {
        const client = getClient()

        if (!hasActiveAuth()) {
            setExpenses([])
            setError(null)
            return
        }

        setLoading(true)
        try {
            const { data } = await client.get('/get-expenses')
            setExpenses(Array.isArray(data) ? data : [])
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }, [])

    const addExpense = async (expense) => {
        const client = getClient()
        setLoading(true)
        try {
            await client.post('/add-expense', expense)
            await getExpenses()
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }

    const deleteExpense = async (id) => {
        const client = getClient()
        setLoading(true)
        try {
            await client.delete(`/delete-expense/${id}`)
            await getExpenses()
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }

    const totalExpenses = () =>
        expenses.reduce((sum, item) => sum + item.amount, 0) // ← renamed inner var

    // ─── Derived values ──────────────────────────────────────────────────────
    const totalBalance = () => totalIncome() - totalExpenses()

    const transactionHistory = () => {
        const typedIncomes = incomes.map((item) => ({ ...item, type: 'income' }))
        const typedExpenses = expenses.map((item) => ({ ...item, type: 'expense' }))

        return [...typedIncomes, ...typedExpenses]
            .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
            .slice(0, 3)
    }

    // ─── Extra utilities ─────────────────────────────────────────────────────
    const minIncome = () =>
        incomes.length ? Math.min(...incomes.map((i) => i.amount)) : 0

    const maxIncome = () =>
        incomes.length ? Math.max(...incomes.map((i) => i.amount)) : 0

    const minExpense = () =>
        expenses.length ? Math.min(...expenses.map((e) => e.amount)) : 0

    const maxExpense = () =>
        expenses.length ? Math.max(...expenses.map((e) => e.amount)) : 0

    // ─── Context value ───────────────────────────────────────────────────────
    return (
        <GlobalContext.Provider value={{
            // state
            incomes,
            expenses,
            error,
            loading,
            // income actions
            addIncome,
            getIncomes,
            deleteIncome,
            totalIncome,
            minIncome,
            maxIncome,
            // expense actions
            addExpense,
            getExpenses,
            deleteExpense,
            totalExpenses,
            minExpense,
            maxExpense,
            // shared
            totalBalance,
            transactionHistory,
            clearError,
            resetTransactions,
            setError,
        }}>
            {children}
        </GlobalContext.Provider>
    )
}

export const useGlobalContext = () => useContext(GlobalContext)