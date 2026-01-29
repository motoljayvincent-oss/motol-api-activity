const express = require('express');
const router = express.Router();
const data = require('../models/dishModel');

// 1. GET (Read All with Filtering)
router.get('/dishes', (req, res) => {
    const { category, price, name, isVegetarian } = req.query;

    let filteredDishes = data.filter((dish) => {
        return (
            (!category || dish.category.toLowerCase() === category.toLowerCase()) &&
            (!price || dish.price === parseFloat(price)) &&
            (!name || dish.name.toLowerCase().includes(name.toLowerCase())) &&
            (isVegetarian === undefined || String(dish.isVegetarian) === isVegetarian)
        );
    });

    if (filteredDishes.length === 0) {
        return res.status(404).json({
            status: 404,
            message: 'No dishes found matching the criteria',
        });
    }

    res.status(200).json({
        status: 200,
        message: 'Retrieved dishes successfully',
        data: filteredDishes,
    });
});

// 2. POST (Create)
router.post('/dishes', (req, res) => {
    const { name, price, category, isVegetarian } = req.body;

    // Validation
    if (!name || !price || !category || isVegetarian === undefined) {
        return res.status(400).json({
            status: 400,
            message: 'Bad Request: Name, Price, Category, and IsVegetarian are required',
        });
    }

    const newItem = {
        id: data.length + 1,
        name,
        price,
        category,
        isVegetarian
    };

    data.push(newItem);

    res.status(201).json({
        status: 201,
        message: 'Dish created successfully',
        data: newItem,
    });
});

// 3. PUT (Update)
router.put('/dishes/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = data.findIndex((d) => d.id === id);

    if (index === -1) {
        return res.status(404).json({
            status: 404,
            message: `Dish with ID ${id} not found`,
        });
    }

    // Update the data preserving the ID
    data[index] = { id, ...req.body };

    res.status(200).json({
        status: 200,
        message: 'Dish updated successfully',
        data: data[index],
    });
});

// 4. DELETE (Remove)
router.delete('/dishes/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = data.findIndex((d) => d.id === id);

    if (index === -1) {
        return res.status(404).json({
            status: 404,
            message: `Dish with ID ${id} not found`,
        });
    }

    data.splice(index, 1);

    // Note: PDF uses 203, standard is usually 200 or 204, but following module spec:
    res.status(203).json({
        status: 203,
        message: 'Dish deleted successfully',
    });
});

module.exports = router;