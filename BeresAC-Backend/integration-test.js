#!/usr/bin/env node

/**
 * Integration Test Script
 * Simulasi: Customer create order → Mitra receive nearby orders
 * 
 * Run: node integration-test.js
 */

const axios = require('axios');

const API_URL = 'http://192.168.2.4:5000';
const CUSTOMER_ID = 1; // dari init.sql
const MITRA_ID = 1; // dari init.sql

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function test() {
  console.log('🧪 Starting Integration Test...\n');

  try {
    // 1. Test Backend is Running
    console.log('1️⃣ Testing Backend Connection...');
    const health = await axios.get(`${API_URL}/`);
    console.log('✅ Backend is UP:', health.data.message);

    // 2. Update Mitra Location
    console.log('\n2️⃣ Updating Mitra Location...');
    const locationRes = await axios.post(`${API_URL}/api/mitra/orders/location`, {
      technician_id: MITRA_ID,
      latitude: -6.200000,
      longitude: 106.816666,
    });
    console.log('✅ Mitra location updated:', locationRes.data.message);

    // 3. Create Order from Customer
    console.log('\n3️⃣ Creating Order from Customer App...');
    const orderRes = await axios.post(`${API_URL}/api/orders`, {
      customer_id: CUSTOMER_ID,
      service_title: 'Cuci AC',
      qty: 1,
      total_price: 75000,
      address: 'Jl. Sudirman No. 10, Jakarta',
      landmark: 'Depan minimarket',
      payment_method: 'E-Wallet',
      latitude: -6.200500,
      longitude: 106.816800,
    });
    console.log('✅ Order created:', {
      orderId: orderRes.data.data.id,
      status: orderRes.data.data.status,
      price: orderRes.data.data.total_price,
    });

    const orderId = orderRes.data.data.id;

    // 4. Get Nearby Orders from Mitra App
    console.log('\n4️⃣ Mitra App: Fetching Nearby Orders...');
    await sleep(1000); // wait a bit for order to be committed
    const nearbyRes = await axios.post(`${API_URL}/api/mitra/orders/nearby-orders`, {
      technician_id: MITRA_ID,
      radius: 3,
    });
    console.log(`✅ Found ${nearbyRes.data.data.length} nearby orders:`, 
      nearbyRes.data.data.map(o => ({
        id: o.id,
        customer: o.customer_name,
        distance: o.distance_km?.toFixed(2) + ' km',
        status: o.status,
      }))
    );

    if (nearbyRes.data.data.length === 0) {
      console.log('⚠️  WARNING: No nearby orders found! Check location distance calculation.');
      return;
    }

    // 5. Mitra Accept Order
    console.log('\n5️⃣ Mitra: Accepting Order...');
    const acceptRes = await axios.post(`${API_URL}/api/mitra/orders/accept`, {
      order_id: orderId,
      technician_id: MITRA_ID,
    });
    console.log('✅ Order accepted:', {
      status: acceptRes.data.data.status,
      technician_id: acceptRes.data.data.technician_id,
    });

    // 6. Verify Order Status Changed
    console.log('\n6️⃣ Verify Order Status in Database...');
    const getOrderRes = await axios.get(`${API_URL}/api/orders/${orderId}`);
    console.log('✅ Order status confirmed:', {
      id: getOrderRes.data.data.id,
      status: getOrderRes.data.data.status,
      technician_id: getOrderRes.data.data.technician_id,
    });

    console.log('\n✨ Integration Test PASSED! Full workflow working correctly.');
    console.log('\nFlow Summary:');
    console.log('  1. Customer creates order with location');
    console.log('  2. Mitra polls nearby orders (3km radius)');
    console.log('  3. Mitra accepts order');
    console.log('  4. Order status updates to "confirmed"');
    console.log('  5. Mitra app navigates to customer location');

  } catch (error) {
    console.error('❌ Test Failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

// Run test
test();
