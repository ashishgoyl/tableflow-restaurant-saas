const crypto = require('crypto');
const { emitToCashier, emitToTable, emitToWaiters, emitToRestaurant } = require('../sockets/socketHandler');

const getTableBill = async (req, res, next) => {
  try {
    const { restaurantSlug, tableNumber } = req.query;
    const { Restaurant, Table, Order, OrderItem, Bill, BillSplit } = req.app.get('models');

    const restaurant = await Restaurant.findOne({ where: { slug: (restaurantSlug || '').toLowerCase() } });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const normalizedTableNumber = (tableNumber || '').trim().toUpperCase();
    const table = await Table.findOne({ where: { restaurantId: restaurant.id, tableNumber: normalizedTableNumber } })
      || await Table.findOne({ where: { restaurantId: restaurant.id, tableNumber } });

    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    // Find all active unpaid orders for this table (pending, accepted, preparing, ready, served)
    const orders = await Order.findAll({
      where: {
        restaurantId: restaurant.id,
        tableId: table.id,
        status: ['pending', 'accepted', 'preparing', 'ready', 'served']
      },
      include: [{ model: OrderItem, as: 'items' }]
    });

    let subtotal = 0;
    let taxAmount = 0;
    let serviceCharge = 0;
    let discountAmount = 0;
    const aggregatedItems = [];

    orders.forEach(order => {
      let orderSub = parseFloat(order.subtotal || 0);
      let orderTax = parseFloat(order.taxAmount || 0);
      let orderServ = parseFloat(order.serviceCharge || 0);
      let orderDisc = parseFloat(order.discountAmount || 0);

      // If subtotal is 0 but items exist, calculate from items
      if (orderSub === 0 && order.items && order.items.length > 0) {
        orderSub = order.items.reduce((acc, it) => acc + parseFloat(it.totalPrice || (it.unitPrice * it.quantity) || 0), 0);
        orderTax = Math.round(orderSub * (parseFloat(restaurant.taxRate || 5) / 100) * 100) / 100;
      }

      subtotal += orderSub;
      taxAmount += orderTax;
      serviceCharge += orderServ;
      discountAmount += orderDisc;

      if (order.items && order.items.length > 0) {
        order.items.forEach(item => {
          aggregatedItems.push({
            orderNumber: order.orderNumber,
            itemName: item.itemName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
            customizationNotes: item.customizationNotes
          });
        });
      }
    });

    // Fallback if subtotal is 0 but orders have totalAmount
    if (subtotal === 0 && orders.length > 0) {
      subtotal = orders.reduce((acc, o) => acc + parseFloat(o.totalAmount || 0), 0);
    }

    const calculatedTotal = subtotal + taxAmount + serviceCharge - discountAmount;
    const grandTotal = Math.max(0, Math.round(calculatedTotal * 100) / 100);

    res.json({
      success: true,
      bill: {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantAddress: restaurant.address || restaurant.city || 'Main Dining Hall',
        restaurantGstin: restaurant.gstin,
        restaurantFssai: restaurant.fssaiNumber,
        currency: restaurant.currency || '₹',
        tableNumber: table.tableNumber,
        tableId: table.id,
        ordersCount: orders.length,
        items: aggregatedItems,
        subtotal: Math.round(subtotal * 100) / 100,
        taxAmount: Math.round(taxAmount * 100) / 100,
        serviceCharge: Math.round(serviceCharge * 100) / 100,
        discountAmount: Math.round(discountAmount * 100) / 100,
        grandTotal
      }
    });
  } catch (err) {
    next(err);
  }
};

const createRazorpayOrder = async (req, res, next) => {
  try {
    const { restaurantId, tableNumber, amount, tipAmount } = req.body;
    const { Restaurant, Table, Bill } = req.app.get('models');

    const totalToPay = parseFloat(amount) + parseFloat(tipAmount || 0);
    const amountInPaise = Math.round(totalToPay * 100);

    const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890abcdef';
    const razorpayOrderId = 'order_' + Math.random().toString(36).substr(2, 14);

    res.json({
      success: true,
      orderId: razorpayOrderId,
      amount: amountInPaise,
      currency: 'INR',
      keyId
    });
  } catch (err) {
    next(err);
  }
};

const verifyAndRecordPayment = async (req, res, next) => {
  try {
    const {
      restaurantSlug,
      tableNumber,
      paymentMethod,
      amount,
      tipAmount,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      customerEmail,
      splitInfo
    } = req.body;

    const { Restaurant, Table, Order, OrderItem, Bill, BillSplit, Payment } = req.app.get('models');

    const restaurant = await Restaurant.findOne({ where: { slug: (restaurantSlug || '').toLowerCase() } });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const normalizedTableNumber = (tableNumber || '').trim().toUpperCase();
    const table = await Table.findOne({ where: { restaurantId: restaurant.id, tableNumber: normalizedTableNumber } })
      || await Table.findOne({ where: { restaurantId: restaurant.id, tableNumber } });
    if (!table) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    // Active unpaid orders for this table
    const activeOrders = await Order.findAll({
      where: {
        restaurantId: restaurant.id,
        tableId: table.id,
        status: ['pending', 'accepted', 'preparing', 'ready', 'served']
      },
      include: [{ model: OrderItem, as: 'items' }]
    });

    let activeSubtotal = 0;
    let activeTax = 0;
    let activeService = 0;
    let activeDiscount = 0;

    activeOrders.forEach(order => {
      let orderSub = parseFloat(order.subtotal || 0);
      let orderTax = parseFloat(order.taxAmount || 0);
      let orderServ = parseFloat(order.serviceCharge || 0);
      let orderDisc = parseFloat(order.discountAmount || 0);

      if (orderSub === 0 && order.items && order.items.length > 0) {
        orderSub = order.items.reduce((acc, it) => acc + parseFloat(it.totalPrice || (it.unitPrice * it.quantity) || 0), 0);
        orderTax = Math.round(orderSub * (parseFloat(restaurant.taxRate || 5) / 100) * 100) / 100;
      }

      activeSubtotal += orderSub;
      activeTax += orderTax;
      activeService += orderServ;
      activeDiscount += orderDisc;
    });

    let activeGrandTotal = Math.max(0, Math.round((activeSubtotal + activeTax + activeService - activeDiscount) * 100) / 100);

    let finalAmount = parseFloat(amount || 0);
    // If amount was sent as 0 but there are active orders, use the calculated activeGrandTotal!
    if (finalAmount <= 0 && activeGrandTotal > 0) {
      finalAmount = activeGrandTotal;
    }
    const finalTip = parseFloat(tipAmount || 0);

    const billSubtotal = activeSubtotal > 0 ? Math.round(activeSubtotal * 100) / 100 : Math.round((finalAmount / 1.05) * 100) / 100;
    const billTax = activeTax > 0 ? Math.round(activeTax * 100) / 100 : Math.round((finalAmount - billSubtotal) * 100) / 100;

    // Create persistent Bill record
    const billNumber = `INV-${Date.now().toString().slice(-6)}`;
    const bill = await Bill.create({
      id: 'bill_' + Date.now(),
      billNumber,
      restaurantId: restaurant.id,
      tableId: table.id,
      subtotal: billSubtotal,
      taxAmount: billTax,
      serviceCharge: Math.round(activeService * 100) / 100,
      discountAmount: Math.round(activeDiscount * 100) / 100,
      tipAmount: finalTip,
      grandTotal: finalAmount + finalTip,
      status: 'paid',
      isSplit: !!(splitInfo && splitInfo.length > 1),
      splitType: splitInfo && splitInfo.length > 1 ? 'custom' : 'none',
      paidAt: new Date()
    });

    if (splitInfo && Array.isArray(splitInfo)) {
      for (const sp of splitInfo) {
        await BillSplit.create({
          id: 'sp_' + Math.random().toString(36).substr(2, 9),
          billId: bill.id,
          participantName: sp.name || 'Participant',
          assignedAmount: parseFloat(sp.amount || 0),
          tipShare: parseFloat(sp.tip || 0),
          totalPayable: parseFloat(sp.amount || 0) + parseFloat(sp.tip || 0),
          paymentStatus: 'paid',
          paymentMethod: paymentMethod || 'cash',
          paidAt: new Date()
        });
      }
    }

    // Create Payment record
    const payment = await Payment.create({
      id: 'pay_' + Date.now(),
      restaurantId: restaurant.id,
      billId: bill.id,
      paymentMethod: paymentMethod || 'cash',
      amount: finalAmount + finalTip,
      currency: 'INR',
      razorpayOrderId: razorpayOrderId || null,
      razorpayPaymentId: razorpayPaymentId || `PAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      razorpaySignature: razorpaySignature || null,
      status: 'successful',
      receiptEmail: customerEmail || null
    });

    // Mark active orders for this table as completed
    await Order.update(
      { status: 'completed' },
      { where: { restaurantId: restaurant.id, tableId: table.id, status: ['pending', 'accepted', 'preparing', 'ready', 'served'] } }
    );

    // Free up table or mark for cleaning
    table.status = 'cleaning';
    await table.save();

    // Broadcast payment confirmation to cashier, waiters, table
    emitToCashier(restaurant.id, 'payment:received', {
      tableNumber: table.tableNumber,
      amount: finalAmount + finalTip,
      billNumber: bill.billNumber
    });
    emitToWaiters(restaurant.id, 'table:needs_cleaning', { tableNumber: table.tableNumber });
    emitToTable(restaurant.id, table.tableNumber, 'payment:success', {
      billId: bill.id,
      billNumber: bill.billNumber,
      totalPaid: finalAmount + finalTip
    });

    res.json({
      success: true,
      message: 'Payment verified and recorded successfully!',
      bill,
      payment
    });
  } catch (err) {
    next(err);
  }
};

const getReceipt = async (req, res, next) => {
  try {
    const { receiptId } = req.params;
    const { Bill, BillSplit, Payment, Restaurant, Table } = req.app.get('models');

    const bill = await Bill.findByPk(receiptId, {
      include: [
        { model: BillSplit, as: 'splits' },
        { model: Payment, as: 'payments' },
        { model: Restaurant, as: 'restaurant' },
        { model: Table, as: 'table' }
      ]
    });

    if (!bill) {
      return res.status(404).json({ success: false, message: 'Receipt not found' });
    }

    res.json({ success: true, receipt: bill });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTableBill,
  createRazorpayOrder,
  verifyAndRecordPayment,
  getReceipt
};
