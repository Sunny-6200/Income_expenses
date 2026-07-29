const IncomeSchema = require("../models/IncomeModel")


exports.addIncome = async (req, res) => {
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

        const income = new IncomeSchema({
            userId: req.user._id,
            title: title.trim(),
            amount: parsedAmount,
            category: category.trim(),
            description: description.trim(),
            date,
        })

        await income.save()
        res.status(200).json({ message: 'Income Added', income })
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' })
    }
}

exports.getIncomes = async (req, res) => {
    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Authentication required.' })
        }

        const incomes = await IncomeSchema.find({ userId: req.user._id }).sort({ createdAt: -1 })
        res.status(200).json(incomes)
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' })
    }
}

exports.deleteIncome = async (req, res) => {
    const { id } = req.params

    try {
        if (!req.user?._id) {
            return res.status(401).json({ message: 'Authentication required.' })
        }

        const deletedIncome = await IncomeSchema.findOneAndDelete({ _id: id, userId: req.user._id })

        if (!deletedIncome) {
            return res.status(404).json({ message: 'Income not found' })
        }

        res.status(200).json({ message: 'Income Deleted' })
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' })
    }
}
