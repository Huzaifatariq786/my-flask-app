const db = require('../config/db');

class Product {
    static async getAll(page = 1, limit = 10, search = '', sortBy = 'created_at', order = 'DESC') {
        const offset = (page - 1) * limit;
        let query = 'SELECT * FROM products';
        let params = [];

        if (search) {
            query += ' WHERE item_id LIKE ? OR item_name LIKE ?';
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ` ORDER BY ${sortBy} ${order} LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const [rows] = await db.query(query, params);
        
        const countQuery = search 
            ? 'SELECT COUNT(*) as total FROM products WHERE item_id LIKE ? OR item_name LIKE ?'
            : 'SELECT COUNT(*) as total FROM products';
        const countParams = search ? [`%${search}%`, `%${search}%`] : [];
        const [[{ total }]] = await db.query(countQuery, countParams);

        return { products: rows, total };
    }

    static async getById(id) {
        const [rows] = await db.query('SELECT * FROM products WHERE item_id = ?', [id]);
        return rows[0];
    }

    static async create(data) {
        const { item_id, item_name, product_image, sell_price, costing_price, commission, packaging_price, other_expenses } = data;
        const query = `
            INSERT INTO products (item_id, item_name, product_image, sell_price, costing_price, commission, packaging_price, other_expenses)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            item_id, 
            item_name, 
            product_image, 
            parseFloat(sell_price) || 0, 
            parseFloat(costing_price) || 0, 
            parseFloat(commission) || 0, 
            parseFloat(packaging_price) || 0, 
            parseFloat(other_expenses) || 0
        ];
        await db.query(query, params);
        return await this.getById(item_id);
    }

    static async update(id, data) {
        const { item_name, product_image, sell_price, costing_price, commission, packaging_price, other_expenses } = data;
        let query = 'UPDATE products SET item_name = ?, sell_price = ?, costing_price = ?, commission = ?, packaging_price = ?, other_expenses = ?';
        let params = [
            item_name, 
            parseFloat(sell_price) || 0, 
            parseFloat(costing_price) || 0, 
            parseFloat(commission) || 0, 
            parseFloat(packaging_price) || 0, 
            parseFloat(other_expenses) || 0
        ];

        if (product_image) {
            query += ', product_image = ?';
            params.push(product_image);
        }

        query += ' WHERE item_id = ?';
        params.push(id);

        await db.query(query, params);
        return await this.getById(id);
    }

    static async delete(id) {
        await db.query('DELETE FROM products WHERE item_id = ?', [id]);
    }

    static async getStats() {
        const query = `
            SELECT 
                COUNT(*) as totalProducts,
                SUM(costing_price + commission + packaging_price + other_expenses) as totalCost,
                SUM(sell_price) as totalRevenue,
                SUM(profit) as totalProfit
            FROM products
        `;
        const [rows] = await db.query(query);
        return rows[0];
    }
}

module.exports = Product;
