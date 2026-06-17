const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const upload = require('../middleware/upload');

router.get('/', productController.getProducts);
router.get('/stats', productController.getStats);
router.get('/export', productController.exportToExcel);
router.get('/:id', productController.getProductById);

router.post('/', upload.single('product_image'), productController.createProduct);
router.post('/import', upload.single('excel_file'), productController.importFromExcel);

router.put('/:id', upload.single('product_image'), productController.updateProduct);

router.delete('/:id', productController.deleteProduct);

module.exports = router;
