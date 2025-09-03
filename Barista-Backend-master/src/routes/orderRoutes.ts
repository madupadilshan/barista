// orderRoutes.ts
import express from "express";
import Order from "../model/order"; // Assuming your Order model is correctly defined

const orderRouter = express.Router();

//get all orders
orderRouter.get("/", async (req, res): Promise<void> => {
    try {
        const orders = await Order.find()
            .populate("customerId")
            .populate('orderItems.itemId');
        res.json(orders);
    } catch (error) {
        console.error("Error getting order details:", error); // Log the actual error
        res.status(500).json({ message: 'Error getting order details' });
    }
});

//get order by ID
orderRouter.get("/:id", async (req, res): Promise<void> => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("customerId")
            .populate("orderItems.itemId");

        if (!order) {
            res.status(404).json({ message: 'Order not found' });
            return;
        }

        res.json(order);

    } catch (error) {
        console.error("Error getting order details by ID:", error); // Log the actual error
        res.status(500).json({ message: 'Error getting order details' });
    }
});

//Create new order
orderRouter.post("/", async (req, res): Promise<void> => {
    try {
        const { customerId, total, orderItems } = req.body;

        if (!customerId || !total || !orderItems || orderItems.length === 0) {
            res.status(400).json({ message: 'Invalid order data: Missing customerId, total, or orderItems' });
            return;
        }

        const newOrder = new Order({
            customerId,
            total,
            orderItems,
            status: 'pending' // ✅ Set default status to 'pending' here
        });

        const saveOrder = await newOrder.save();
        res.status(201).json(saveOrder);

    } catch (error) {
        console.error("Error creating order:", error); // Log the actual error
        res.status(500).json({ message: 'Error creating order' });
    }
});

// ✅ Update order status by ID
orderRouter.put("/:id/status", async (req, res): Promise<void> => {
    try {
        const { status } = req.body; // Expecting { status: 'new_status_value' }

        if (!status) {
            res.status(400).json({ message: 'Status is required' });
            return;
        }

        // Validate if the status is one of the allowed values
        const allowedStatuses = ['pending', 'preparing', 'completed', 'cancelled'];
        if (!allowedStatuses.includes(status)) {
            res.status(400).json({ message: `Invalid status: ${status}. Allowed values are: ${allowedStatuses.join(', ')}` });
            return;
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { status: status },
            { new: true } // Return the updated document
        )
            .populate("customerId")
            .populate("orderItems.itemId");

        if (!updatedOrder) {
            res.status(404).json({ message: 'Order not found' });
            return;
        }

        res.json(updatedOrder);

    } catch (error) {
        console.error("Error updating order status:", error); // Log the actual error
        res.status(500).json({ message: 'Error updating order status' });
    }
});


export default orderRouter;