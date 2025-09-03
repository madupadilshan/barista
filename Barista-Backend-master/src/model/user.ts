import mongoose from "mongoose";

// Role types definition
export enum UserRole {
  BARISTA = 'barista',
  CUSTOMER = 'customer'
}

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    telephone: { type: String, required: false },
    role: { 
      type: String, 
      enum: Object.values(UserRole), 
      required: true,
      default: UserRole.CUSTOMER 
    },
    joinedDate: { type: Date, default: Date.now }
});

export default mongoose.model('User', userSchema);
export { UserRole };