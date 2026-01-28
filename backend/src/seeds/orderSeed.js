import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

const seedOrders = async () => {
  try {
    console.log('Starting order seeding...');
    
    // Check if orders already exist
    const existingOrders = await Order.countDocuments();
    if (existingOrders > 0) {
      console.log(`Found ${existingOrders} orders, skipping seeding`);
      return;
    }

    // Get customers and merchants
    const customers = await User.find({ role: 'customer' });
    const merchants = await User.find({ role: 'merchant' });
    
    if (customers.length === 0 || merchants.length === 0) {
      console.log('No customers or merchants found, skipping order seeding');
      return;
    }

    // Get products to create orders for
    const products = await Product.find({ status: 'active' });
    if (products.length === 0) {
      console.log('No products found, skipping order seeding');
      return;
    }

    const orderStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'on-the-way', 'delivered', 'completed'];
    const paymentMethods = ['cash', 'card', 'wallet'];
    const paymentStatuses = ['pending', 'paid', 'refunded'];

    let totalOrdersCreated = 0;

    // Create sample orders for the last 30 days
    for (let i = 0; i < 50; i++) {
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const merchant = merchants[Math.floor(Math.random() * merchants.length)];
      
      // Get products from this merchant
      const merchantProducts = products.filter(p => String(p.merchantId) === String(merchant._id));
      if (merchantProducts.length === 0) continue;

      // Select 1-3 random products
      const numItems = Math.floor(Math.random() * 3) + 1;
      const selectedProducts = [];
      let totalAmount = 0;

      for (let j = 0; j < numItems && j < merchantProducts.length; j++) {
        const product = merchantProducts[Math.floor(Math.random() * merchantProducts.length)];
        const quantity = Math.floor(Math.random() * 3) + 1;
        const price = product.price;
        const subtotal = price * quantity;
        
        selectedProducts.push({
          type: 'product',
          itemId: product._id,
          name: product.name,
          description: product.description,
          price: price,
          quantity: quantity,
          subtotal: subtotal
        });
        
        totalAmount += subtotal;
      }

      if (selectedProducts.length === 0) continue;

      // Generate order date within last 30 days
      const daysAgo = Math.floor(Math.random() * 30);
      const orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - daysAgo);

      const status = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];
      const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const paymentStatus = status === 'delivered' || status === 'completed' ? 'paid' : 
                           paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)];

      const order = new Order({
        orderNumber: `ORD${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        customerId: customer._id,
        merchantId: merchant._id,
        type: 'product',
        status: status,
        items: selectedProducts,
        pricing: {
          subtotal: totalAmount,
          tax: Math.round(totalAmount * 0.14 * 100) / 100, // 14% tax
          deliveryFee: Math.random() > 0.5 ? 20 : 0,
          serviceFee: Math.random() > 0.7 ? 10 : 0,
          discount: Math.random() > 0.8 ? Math.round(totalAmount * 0.1 * 100) / 100 : 0,
          total: 0 // Will be calculated below
        },
        payment: {
          method: paymentMethod,
          status: paymentStatus,
          paidAt: paymentStatus === 'paid' ? orderDate : undefined
        },
        delivery: {
          type: Math.random() > 0.3 ? 'delivery' : 'pickup',
          address: Math.random() > 0.3 ? {
            street: `${Math.floor(Math.random() * 999)} شارع الرئيسي`,
            city: 'القاهرة',
            zipCode: `${Math.floor(Math.random() * 90000) + 10000}`
          } : undefined,
          estimatedTime: status === 'on-the-way' ? new Date(orderDate.getTime() + 60 * 60 * 1000) : undefined,
          actualTime: status === 'delivered' ? new Date(orderDate.getTime() + 90 * 60 * 1000) : undefined,
          trackingNumber: status === 'on-the-way' || status === 'delivered' ? 
            `TRK${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}` : undefined
        },
        createdAt: orderDate,
        updatedAt: orderDate
      });

      // Calculate total
      order.pricing.total = order.pricing.subtotal + 
                           order.pricing.tax + 
                           order.pricing.deliveryFee + 
                           order.pricing.serviceFee - 
                           order.pricing.discount;

      try {
        await order.save();
        totalOrdersCreated++;

        // Update product daily sales for delivered/completed orders
        if (status === 'delivered' || status === 'completed') {
          for (const item of selectedProducts) {
            await Product.findByIdAndUpdate(item.itemId, {
              $inc: { dailySales: item.quantity }
            });
          }
        }
      } catch (error) {
        console.error(`Error creating order:`, error);
      }
    }

    console.log(`Created ${totalOrdersCreated} orders successfully`);
  } catch (error) {
    console.error('Error seeding orders:', error);
    throw error;
  }
};

export default seedOrders;
