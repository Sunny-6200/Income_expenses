const ExpenseSchema = require("../models/ExpenseModel")


exports.addExpense = async (req, res) => {
    const { title, amount, category, description, date } = req.body
    const parsedAmount = Number(amount)

    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Authentication required.' })
        }

        if (!title || !category || !description || !date || amount === undefined || amount === null || amount === '') {
            return res.status(400).json({ message: 'All fields are required!' })
        }

        if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({ message: 'Amount must be a positive number!' })
        }

        const expense = new ExpenseSchema({
            userId: req.user._id,
            title: title.trim(),
            amount: parsedAmount,
            category: category.trim(),
            description: description.trim(),
            date,
        })

        await expense.save()
        res.status(200).json({ message: 'Expense Added', expense })
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' })
    }
}

exports.getExpenses = async (req, res) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Authentication required.' })
        }

        const expenses = await ExpenseSchema.find({ userId: req.user._id }).sort({ createdAt: -1 })
        res.status(200).json(expenses)
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' })
    }
}

exports.deleteExpense = async (req, res) => {
    const { id } = req.params

    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Authentication required.' })
        }

        const deletedExpense = await ExpenseSchema.findOneAndDelete({ _id: id, userId: req.user._id })

        if (!deletedExpense) {
            return res.status(404).json({ message: 'Expense not found' })
        }

        res.status(200).json({ message: 'Expense Deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' })
    }
}
