import express from "express";
import Item from "../model/item";
import multer from "multer"; // Import multer
import path from "path"; // Import path module
import fs from "fs"; // Import fs module

const itemRouter = express.Router();

// Ensure the uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir); // Set the destination directory for uploaded files
    },
    filename: (req, file, cb) => {
        // Create a unique file name by adding a timestamp
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

//get all items
itemRouter.get("/", async (req, res):Promise<void> => {
    try {
        const items = await Item.find();
        // Construct full image URLs for the frontend
        const itemsWithFullUrl = items.map(item => ({
            ...item.toObject(),
            image: item.image ? `/uploads/${path.basename(item.image)}` : null,
        }));
        res.json(itemsWithFullUrl);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving items", error });
    }
});

//get item by ID
itemRouter.get("/:id", async (req, res):Promise<void> => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            res.status(404).json({message: 'Item not found'});
            return
        }
        
        // Construct full image URL for the frontend
        const itemWithFullUrl = {
            ...item.toObject(),
            image: item.image ? `/uploads/${path.basename(item.image)}` : null,
        };

        res.json(itemWithFullUrl);

    } catch (error) {
        res.status(500).json({ message: "Error retrieving item" });
    }
})

//add new item with image upload
itemRouter.post("/", upload.single('image'), (req, res) => {
    try{
        const itemData = req.body;
        // Save the image path to the database
        if (req.file) {
            itemData.image = req.file.path;
        }

        const item = new Item(itemData);
        item.save()
            .then(r => res.send(r))
            .catch(e => res.send(e));
    }catch (error){
        console.log(error);
        res.status(500).json({ message: "Item add error" });
    }
});

//update item with optional new image upload
itemRouter.put("/:id", upload.single('image'), async (req, res):Promise<void> => {
    try {
        const itemData = req.body;

        // If a new file is uploaded, update the image path
        if (req.file) {
            itemData.image = req.file.path;
        }

        const item = await Item.findByIdAndUpdate(req.params.id, itemData, { new: true });

        if (!item) {
            res.status(404).json({message: 'Item not found'});
            return
        }

        // Construct the full image URL before sending the response
        const itemWithFullUrl = {
            ...item.toObject(),
            image: item.image ? `/uploads/${path.basename(item.image)}` : null,
        };

        res.status(200).json(itemWithFullUrl); // Changed to 200 to return updated item

    } catch (error) {
        res.status(400).json({ message: "Item Update error" });
    }
});

//delete items
itemRouter.delete("/:id", async (req, res):Promise<void> => {
    try {
        const id  = req.params.id;

        const item = await Item.findByIdAndDelete(id);

        if (!item) {
            res.status(404).json({ message: 'Item not found' });
            return
        }

        res.status(204).json();

    } catch (error) {
        res.status(500).json({ message: "Item delete error" });
    }
});

export default itemRouter;