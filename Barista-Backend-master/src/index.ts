import express, {Express} from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import router from './routes/routes';
import userRouter from "./routes/userRoutes";
import customerRouter from "./routes/customerRoutes";
import itemRouter from "./routes/itemRoutes";
import orderRouter from "./routes/orderRoutes";
import cors from 'cors';
import path from 'path'; // Import path module

const app = express();

dotenv.config();
app.use(cors());
app.use(express.json());

// Serve static files from the 'uploads' directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get("/", (req, res) => {
    res.send("server is running");
});


app.use("/router", router);
app.use("/users", userRouter);
app.use("/customers", customerRouter);
app.use("/items", itemRouter);
app.use("/orders", orderRouter);

// @ts-ignore
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log('MongoDB Connection error', err));


const PORT = process.env.PORT || 3000;

app.listen(PORT,() => {
    console.log("Server is running on port 3000");
});