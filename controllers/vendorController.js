import express, { json, Router } from 'express';
import pool from '../config/db.js';
import protect from '../middleware/authMiddleware.js';


export const registerVendor = async(req, res) => {
    try{

        const {business_name, business_email, business_phone, description, address} = req.body;

        if(!business_name){
             return res.status(400).json({
                message: 'Business name is required'
            });
        }

        // checking if vendor already registered

        const existingVendor = await pool.query('SELECT * FROM vendors WHERE user_id = $1', [req.user.id]);

        if(existingVendor.rows.length > 0){
            return res.status(400).json({
                message: 'Business profile already exists'
            });
        }

        const newVendor = await pool.query(`
            INSERT INTO vendors(
            
            user_id, business_name, business_email, business_phone, description, address

            )  VALUES($1, $2, $3, $4, $5, $6)
            RETURNING *`,  [
                req.user.id,
                business_name,
                business_email,
                business_phone,
                description,
                address
            ]);

             return res.status(201).json({
            vendor: newVendor.rows[0]
        });

    } catch(e){

          return res.status(500).json({
            message: e.message
        });
    }
}

export const addProduct = async(req, res) => {
    try {

        const {name , description, price, stock,  category_id} = req.body;

        if (!name || !price || !category_id) {
            return res.status(400).json({
                message: 'Name, price and category are required'
            });
        }

        // check if vendor exists 

        const vendorResult = await pool.query('SELECT * FROM vendors WHERE user_id = $1', [req.user.id]);

        if(vendorResult.rows.length === 0){
            return res.status(403).json({
                message: 'Please register as a vendor first'
            });
        }

                const vendor = vendorResult.rows[0];

                 // insert product
        const newProduct = await pool.query(
            `INSERT INTO products 
            (vendor_id, name, description, price, stock, category_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                vendor.id,
                name,
                description,
                price,
                stock || 0,
                category_id
            ]
        );

        return res.status(201).json({
            product: newProduct.rows[0]
        });

    } catch(e){
        return res.status(500).json({
            message: e.message
        })
    }
}

export const getAllProducts = async(req, res) => {
    try{

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const category = req.query.category;

                const offset = (page - 1) * limit;

                let values = [];

               let query = `
            SELECT 
                p.id,
                p.name,
                p.description,
                p.price,
                p.stock,
                c.name AS category,
                v.business_name AS vendor
            FROM products p
            JOIN categories c ON p.category_id = c.id
            JOIN vendors v ON p.vendor_id = v.id
        `;

           if (category) {
            values.push(category);
            query += ` WHERE p.category_id = $${values.length}`;
        }

        // pagination
        values.push(limit);
        query += ` ORDER BY p.id DESC LIMIT $${values.length}`;

         values.push(offset);
        query += ` OFFSET $${values.length}`;

                const result = await pool.query(query, values);

                  return res.status(200).json({
            page,
            limit,
            count: result.rows.length,
            products: result.rows
        });


    } catch(e){
        return res.status(500).json({
            message: e.message
        })
    }
}


export const updateProduct = async(req, res) => {
    try{

            const {
            name,
            description,
            price,
            stock,
            category_id
        } = req.body;

        const productId = req.params.id;

         // 1. Check vendor
        const vendorResult = await pool.query(
            'SELECT * FROM vendors WHERE user_id = $1',
            [req.user.id]
        );

        if (vendorResult.rows.length === 0) {
            return res.status(403).json({
                message: 'Only vendors can update products'
            });
        }

        const vendor = vendorResult.rows[0];

        // check if product exists and belongs to the vendor 

        const productResult = await pool.query('SELECT * FROM products WHERE id = $1 AND vendor_id = $2', [productId, vendor.id]);

         if (productResult.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        const product = productResult.rows[0];

        // 3. Update product (keep old values if not provided)
        const updatedProduct = await pool.query(
            `UPDATE products
             SET
                name = COALESCE($1, name),
                description = COALESCE($2, description),
                price = COALESCE($3, price),
                stock = COALESCE($4, stock),
                category_id = COALESCE($5, category_id),
                updated_at = NOW()
             WHERE id = $6
             RETURNING *`,
            [
                name,
                description,
                price,
                stock,
                category_id,
                productId
            ]
        );

        return res.status(200).json({
            product: updatedProduct.rows[0]
        });

         
    } catch(e){
        return res.status(500).json({
            message: e.message
        })
    }
}



export const deleteProduct = async(req, res) => {
    try{

        const productId = req.params.id;

        // check vendor 

        const vendorResult = await pool.query('SELECT * FROM vendors  WHERE user_id = $1', [req.user.id]);

        if(vendorResult.rows.length === 0){
            return res.status(403).json({
                message: 'Only vendors can delete products'
            });
        }

            const vendor = vendorResult.rows[0];

            // check product ownership

            const productResult = await pool.query('SELECT * FROM products WHERE id = $1 AND vendor_id = $2', [productId, vendor.id]);

            if(productResult.rows.length === 0){
                return res.status(404).json({
                    message: 'Product not found'
                });
            }
            // delete product 
        
            await pool.query('DELETE FROM products WHERE id = $1', [productId]);

            return res.status(200).json({
                message: 'Product deleted successfully'
            });

        } catch (e){
        return res.status(500).json({
            message: e.message
        });
    }
}