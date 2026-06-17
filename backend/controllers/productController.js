const Product = require('../models/productModel');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

exports.getProducts = async (req, res) => {
    try {
        const { page, limit, search, sortBy, order } = req.query;
        const data = await Product.getAll(page, limit, search, sortBy, order);
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getProductById = async (req, res) => {
    try {
        const product = await Product.getById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createProduct = async (req, res) => {
    try {
        console.log('--- CREATE PRODUCT ---');
        console.log('Body:', req.body);
        console.log('File:', req.file);
        const productData = {
            ...req.body,
            product_image: req.file ? `/uploads/${req.file.filename}` : null
        };
        const product = await Product.create(productData);
        res.status(201).json(product);
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Duplicate Item ID' });
        }
        res.status(500).json({ message: err.message });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const productData = {
            ...req.body,
            product_image: req.file ? `/uploads/${req.file.filename}` : undefined
        };
        const product = await Product.update(req.params.id, productData);
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        await Product.delete(req.params.id);
        res.json({ message: 'Product deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const stats = await Product.getStats();
        res.json(stats);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.exportToExcel = async (req, res) => {
    try {
        const { products } = await Product.getAll(1, 1000000); // Get all products
        const worksheet = xlsx.utils.json_to_sheet(products);
        const workbook = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(workbook, worksheet, "Products");
        
        const filePath = path.join(__dirname, '../../uploads/products_export.xlsx');
        xlsx.writeFile(workbook, filePath);
        
        res.download(filePath, "products_export.xlsx", () => {
            fs.unlinkSync(filePath);
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.importFromExcel = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
        
        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
        
        for (const item of data) {
            try {
                await Product.create(item);
            } catch (err) {
                console.error(`Failed to import item ${item.item_id}:`, err.message);
                // Continue with other items
            }
        }
        
        fs.unlinkSync(req.file.path);
        res.json({ message: 'Import completed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
