// customerRoutes.ts
import express from "express";
import Customer from "../model/customer";

const customerRouter = express.Router();

//get all customers
customerRouter.get("/", async (req , res ):Promise<void> => {
    try {
        const customers = await Customer.find();
        console.log(customers);
        res.json(customers);
    } catch (error) {
        console.error("Error retrieving customers:", error); // Added more specific error logging
        res.status(500).json({ message: 'Error retrieving customers' });
    }
});

//get customer by ID
customerRouter.get("/:id", async (req , res ):Promise<void> => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            res.status(404).json({ message: 'Customer not found' }); // Changed to 404 for not found
            return;
        }

        res.json(customer);

    } catch (error) {
        console.error("Error retrieving customer by ID:", error); // Added more specific error logging
        res.status(500).json({ message: 'Error retrieving customer' });
    }
})

//create a new customer
customerRouter.post("/",  async (req, res): Promise<void> => { // Explicitly define return type
    try{
        const {name, email, telephone} = req.body;

        if (!name || !email || !telephone) { // Added basic validation
            res.status(400).json({ message: 'Name, email, and telephone are required.' });
            return;
        }

        const customer = new Customer({name, email, telephone});
        await customer.save();
        res.status(201).json(customer);
        console.log(customer);
    }catch (error){
        console.error("Error creating customer:", error); // Added more specific error logging
        res.status(500).json({ message: 'Error creating customer' }); // Ensure a response is always sent
    }
});

//update a customer
customerRouter.put("/:id", async (req, res):Promise<void> => {
    try {
        const id = req.params.id;
        const updateBody = req.body;

        const updatedCustomer =
            await Customer.findByIdAndUpdate(id, updateBody, { new: true });

        if (!updatedCustomer) {
            res.status(404).json({ message: 'Customer not found' }); // Changed to 404
            return;
        }

        res.status(200).json(updatedCustomer); // Changed to 200 and return the updated customer

    } catch (error) {
        console.error("Error updating customer:", error); // Added more specific error logging
        res.status(500).json({ message: 'Error updating customer' });
    }
});

//delete a customer
customerRouter.delete("/:id", async (req, res):Promise<void> => {
    try {
        const id = req.params.id;
        const deletedCustomer = await Customer.findByIdAndDelete(id)

        console.log("delete customer - ", deletedCustomer);

        if (!deletedCustomer) {
            res.status(404).json({ message: 'Customer not found' }); // Changed to 404
            return;
        }

        res.status(200).json({ message: 'Customer deleted successfully' }); // Changed to 200 and more informative message

    } catch (error) {
        console.error("Error deleting customer:", error); // Added more specific error logging
        res.status(500).json({ message: 'Error deleting customer' });
    }
});

export default customerRouter;