import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Plus, Minus, X, Check, UserPlus, Package, Truck, CheckCircle, XCircle } from 'lucide-react';
import { RootState } from '../store/store';
import { fetchCustomers, addCustomer, Customer as ICustomer } from '../store/slice/CustomerSlice';
import { fetchItems, Item } from '../store/slice/itemSlice';
import { creatOrder, fetchOrders, updateOrderStatus } from '../store/slice/orderSlice';
import { clearCart, removeFromCart, updateQuantity } from '../store/slice/cartSlice';
import Swal from 'sweetalert2';

const Orders: React.FC = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { customers } = useSelector((state: RootState) => state.customer);
    const { orders } = useSelector((state: RootState) => state.orders);
    const { items: cartItems } = useSelector((state: RootState) => state.cart);
    const { role } = useSelector((state: RootState) => state.auth);

    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        dispatch(fetchCustomers() as any);
        dispatch(fetchItems() as any);
        dispatch(fetchOrders() as any);
    }, [dispatch]);

    const filteredOrders = orders.filter((order) => {
        const customerName = (order.customerId && typeof order.customerId === 'object' && 'name' in order.customerId)
            ? (order.customerId as ICustomer).name?.toLowerCase()
            : '';

        const matchesCustomer = customerName.includes(searchTerm.toLowerCase());
        const matchesOrderId = (order._id?.toLowerCase() || '').includes(searchTerm.toLowerCase());
        const matchesDate = (new Date(order.date).toLocaleDateString() || '').includes(searchTerm);
        return matchesCustomer || matchesOrderId || matchesDate;
    });

    const handleStatusChange = async (orderId: string, newStatus: string) => {
        try {
            await dispatch(updateOrderStatus({ orderId, status: newStatus as any }) as any);
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Order Status Updated!',
                showConfirmButton: false,
                timer: 1500,
                background: '#e0ffe0',
                color: '#333333',
                iconColor: '#28a745',
                customClass: {
                    popup: 'rounded-xl border border-green-200 shadow-lg',
                }
            });
        } catch (error) {
            console.error('Error updating order status:', error);
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'error',
                title: 'Failed to update status',
                showConfirmButton: false,
                timer: 1500,
                background: '#ffe0e0',
                color: '#333333',
                iconColor: '#dc3545',
                customClass: {
                    popup: 'rounded-xl border border-red-200 shadow-lg',
                }
            });
        }
    };

    const handleViewOrderDetails = (orderId: string) => {
        navigate(`/order-details?id=${orderId}`);
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
                return <Package className="h-4 w-4 mr-1" />;
            case 'preparing':
                return <Truck className="h-4 w-4 mr-1" />;
            case 'completed':
                return <CheckCircle className="h-4 w-4 mr-1" />;
            case 'cancelled':
                return <XCircle className="h-4 w-4 mr-1" />;
            default:
                return null;
        }
    };

    const getStatusClass = (status: string) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'preparing':
                return 'bg-blue-100 text-blue-800';
            case 'completed':
                return 'bg-green-100 text-green-800';
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    if (role === 'barista') {
        return (
            <div className="space-y-6 bg-gray-50 p-6 rounded-2xl shadow-sm border border-gray-200 text-gray-800">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                            <ShoppingCart className="w-6 h-6 mr-2 text-amber-700" />
                            Order Management
                        </h1>
                        <p className="text-sm text-gray-600">{filteredOrders.length} orders found</p>
                    </div>
                </div>

                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search orders..."
                        className="pl-10 pr-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg w-full placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Order ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Customer
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Total
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {filteredOrders.length > 0 ? (
                                filteredOrders.map((order) => (
                                    <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{order._id.substring(0, 8)}...</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-800">
                                                {(order.customerId && typeof order.customerId === 'object' && 'name' in order.customerId)
                                                    ? (order.customerId as ICustomer).name
                                                    : 'Unknown'
                                                }
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-800">
                                                {new Date(order.date).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-gray-900">LKR {order.total.toFixed(2)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                className={`text-xs rounded-full px-3 py-1 font-medium border
                                                ${getStatusClass(order.status)}`}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="preparing">Preparing</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <button
                                                onClick={() => handleViewOrderDetails(order._id)}
                                                className="text-sm text-amber-600 hover:text-amber-800 hover:underline cursor-pointer"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center">
                                        <div className="text-gray-600 flex flex-col items-center">
                                            <Search className="w-8 h-8 mb-2" />
                                            No orders found
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    } else { // Customer View
        const loggedInUserEmail = localStorage.getItem('user');
        
        const customerOrders = orders.filter(order => {
            // Updated filtering logic for safety
            return order.customerId && typeof order.customerId === 'object' && 'email' in order.customerId && (order.customerId as ICustomer).email === loggedInUserEmail;
        });

        const handleCreateOrder = async () => {
             // Find the customer ID based on the logged-in user's email
            const loggedInUser = customers.find(c => c.email === loggedInUserEmail);
            
            if (!loggedInUser || cartItems.length === 0) {
                Swal.fire({
                    title: 'Missing Information',
                    text: 'Please add items to the cart',
                    icon: 'warning',
                    background: '#ffffff',
                    color: '#333333',
                    iconColor: '#ffc107',
                    confirmButtonColor: '#4A2A1A',
                    confirmButtonText: 'Got It!',
                    customClass: {
                        popup: 'rounded-xl border border-gray-200 shadow-lg',
                        title: 'text-2xl font-[Space_Grotesk]',
                        confirmButton: 'px-6 py-2 rounded-lg font-medium'
                    }
                });
                return;
            }
            
            try {
                const orderItem = cartItems.map((item) => ({
                    itemId: item.item._id,
                    quantity: item.quantity,
                    price: item.item.price
                }));
            
                await dispatch(
                    creatOrder({
                        customerId: loggedInUser._id,
                        orderItems: orderItem,
                        total: calculateTotal()
                    }) as any
                );

                Swal.fire({
                    title: 'Order Created!',
                    text: 'The order has been successfully placed',
                    icon: 'success',
                    background: '#e0ffe0',
                    color: '#333333',
                    iconColor: '#28a745',
                    confirmButtonColor: '#4A2A1A',
                    confirmButtonText: 'Great!',
                    customClass: {
                        popup: 'rounded-xl border border-green-200 shadow-lg',
                        title: 'text-2xl font-[Space_Grotesk]',
                        confirmButton: 'px-6 py-2 rounded-lg font-medium'
                    },
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.addEventListener('mouseenter', Swal.stopTimer);
                        toast.addEventListener('mouseleave', Swal.resumeTimer);
                    }
                });
                dispatch(clearCart());
                dispatch(fetchOrders() as any);
                navigate('/');
            
            } catch (error) {
                console.error('Error creating order:', error);
                Swal.fire({
                    title: 'Order Creation Failed',
                    text: 'Failed to create order. Please try again.',
                    icon: 'error',
                    background: '#ffffff',
                    color: '#333333',
                    iconColor: '#dc3545',
                    confirmButtonColor: '#4A2A1A',
                    confirmButtonText: 'OK',
                    customClass: {
                        popup: 'rounded-xl border border-gray-200 shadow-lg',
                        title: 'text-2xl font-[Space_Grotesk]',
                        confirmButton: 'px-6 py-2 rounded-lg font-medium'
                    }
                });
            }
        };

        const handleUpdateQuantity = (itemId: string, quantity: number) => {
            if (quantity <= 0) {
                dispatch(removeFromCart(itemId));
            } else {
                dispatch(updateQuantity({ itemId, quantity }));
            }
        };

        const handleRemoveFromCart = (itemId: string) => {
            dispatch(removeFromCart(itemId));
        };
        
        const calculateTotal = () => {
            return cartItems.reduce((total, item) => total + item.item.price * item.quantity, 0);
        };

        return (
            <div className="space-y-6 bg-gray-50 p-6 rounded-2xl shadow-sm border border-gray-200 text-gray-800">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                            <ShoppingCart className="w-6 h-6 mr-2 text-amber-700" />
                            My Orders
                        </h1>
                        <p className="text-sm text-gray-600">{customerOrders.length} orders found</p>
                    </div>
                    <button
                        onClick={handleCreateOrder}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg flex items-center transition-colors shadow-md"
                        disabled={cartItems.length === 0}
                    >
                        <Check className="w-4 h-4 mr-2" />
                        Confirm Order {cartItems.length > 0 && `(${cartItems.length})`}
                    </button>
                </div>
                
                {cartItems.length > 0 && (
                    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                        <h3 className="text-lg font-medium text-gray-900 p-4 bg-gray-100 border-b border-gray-200">
                            Current Cart
                        </h3>
                        <div className="p-4 bg-white">
                            <ul className="divide-y divide-gray-200">
                                {cartItems.map((cartItem) => (
                                    <li key={cartItem.item._id} className="py-4 flex justify-between items-center">
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-900">{cartItem.item.name}</h4>
                                            <p className="text-xs text-gray-600">{cartItem.item.category}</p>
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <p className="text-sm font-bold text-gray-900">
                                                LKR {(cartItem.item.price * cartItem.quantity).toFixed(2)}
                                            </p>
                                            <div className="flex items-center border border-gray-300 rounded-lg">
                                                <button
                                                    onClick={() => handleUpdateQuantity(cartItem.item._id, cartItem.quantity - 1)}
                                                    className="px-2 py-1 text-gray-700 hover:bg-gray-100"
                                                >
                                                    <Minus className="w-3 h-3" />
                                                </button>
                                                <span className="px-2 text-sm text-gray-900">{cartItem.quantity}</span>
                                                <button
                                                    onClick={() => handleUpdateQuantity(cartItem.item._id, cartItem.quantity + 1)}
                                                    className="px-2 py-1 text-gray-700 hover:bg-gray-100"
                                                >
                                                    <Plus className="w-3 h-3" />
                                                </button>
                                            </div>
                                            <button
                                                onClick={() => handleRemoveFromCart(cartItem.item._id)}
                                                className="text-xs text-red-600 hover:text-red-800"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <div className="flex justify-between text-lg font-medium text-gray-900 mt-6 pt-4 border-t border-gray-200">
                                <span>Total</span>
                                <span>LKR {calculateTotal().toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                )}


                <h2 className="text-xl font-bold text-gray-900 pt-6">Past Orders</h2>

                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Order ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Total
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {customerOrders.length > 0 ? (
                                customerOrders.map((order) => (
                                    <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{order._id.substring(0, 8)}...</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-800">
                                                {new Date(order.date).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-gray-900">LKR {order.total.toFixed(2)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusClass(order.status)}`}>
                                                {getStatusIcon(order.status)}
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <button
                                                onClick={() => handleViewOrderDetails(order._id)}
                                                className="text-sm text-amber-600 hover:text-amber-800 hover:underline cursor-pointer"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center">
                                        <div className="text-gray-600 flex flex-col items-center">
                                            <Search className="w-8 h-8 mb-2" />
                                            No past orders found
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }
};

export default Orders;