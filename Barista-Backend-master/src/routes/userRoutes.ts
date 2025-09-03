import express from "express";
import User, { UserRole } from "../model/user";
import Customer from "../model/customer"; // Import the Customer model

const userRouter = express.Router();

// 🔐 SIGNUP - Create new user
userRouter.post("/signup", async (req: express.Request, res: express.Response): Promise<void> => {
    try {
        const { name, email, password, telephone, role, secretKey } = req.body;

        if (role === UserRole.BARISTA) {
            const secret = process.env.BARISTA_SECRET_KEY;
            if (!secretKey || secretKey !== secret) {
                res.status(401).json({ error: "Invalid secret key for barista registration" });
                return;
            }
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(400).json({ error: "Email already exists" });
            return;
        }

        const newUserRole = (role === UserRole.BARISTA || role === UserRole.CUSTOMER)
            ? role
            : UserRole.CUSTOMER;

        const newUser = new User({
            name,
            email,
            password,
            telephone,
            role: newUserRole,
        });
        await newUser.save();

        // 🟢 New: If the user is a customer, create a new customer record
        if (newUserRole === UserRole.CUSTOMER) {
            const newCustomer = new Customer({
                name: newUser.name,
                email: newUser.email,
                telephone: newUser.telephone
            });
            await newCustomer.save();
        }

        res.status(201).json({
            message: "User created successfully",
            email: newUser.email,
            name: newUser.name,
            telephone: newUser.telephone,
            role: newUser.role,
            joinedDate: newUser.joinedDate ? newUser.joinedDate.toISOString().split('T')[0] : undefined
        });
    } catch (error) {
        console.error("Signup Error:", error);
        res.status(500).json({ error: "Signup failed" });
    }
});

// 🔑 LOGIN
userRouter.post("/login", async (req: express.Request, res: express.Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            res.status(400).json({ error: "User not found" });
            return;
        }

        if (user.password === password) {
            const sendingUser = {
                email: user.email,
                name: user.name,
                telephone: user.telephone,
                role: user.role,
                joinedDate: user.joinedDate ? user.joinedDate.toISOString().split('T')[0] : undefined
            };
            res.status(200).json({ sendingUser });
        } else {
            res.status(401).json({ error: "Invalid password" });
        }

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// 🧑 GET ALL USERS (without passwords)
userRouter.get("/", async (req: express.Request, res: express.Response): Promise<void> => {
    try {
        const users = await User.find().select("-password");
        const formattedUsers = users.map(user => ({
            ...user.toObject(),
            joinedDate: user.joinedDate ? user.joinedDate.toISOString().split('T')[0] : undefined
        }));
        res.json(formattedUsers);
    } catch (error) {
        console.error("Get Users Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// 🔍 GET USER BY EMAIL (without password)
userRouter.get("/:email", async (req, res): Promise<void> => {
    try {
        const user = await User.findOne({ email: req.params.email }).select("-password");

        if (!user) {
            res.status(400).json({ error: "User not found" });
            return;
        }

        const formattedUser = {
            ...user.toObject(),
            joinedDate: user.joinedDate ? user.joinedDate.toISOString().split('T')[0] : undefined
        };

        res.json(formattedUser);
    } catch (error) {
        console.error("Get User by Email Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default userRouter;