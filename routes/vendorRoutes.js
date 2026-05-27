import express from 'express';
import  {addProduct, registerVendor, updateProduct, deleteProduct, getAllProducts}  from '../controllers/vendorController.js';
import protect from '../middleware/authMiddleware.js';


const router = express.Router();

router.post('/register', protect, registerVendor);
router.post('/add-product', protect, addProduct);
router.put('/update-product/:id', protect, updateProduct);
router.delete('/delete/product/:id', protect, deleteProduct);
router.get('/products', protect, getAllProducts);

 
export default router;
