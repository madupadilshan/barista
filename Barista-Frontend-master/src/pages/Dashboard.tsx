import React, { useEffect, useState } from 'react';
import { Users, ShoppingBag, ClipboardList, TrendingUp, Coffee } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { fetchItems } from '../store/slice/itemSlice';
import { fetchCustomers } from '../store/slice/CustomerSlice';
import { fetchOrders } from '../store/slice/orderSlice';

const Dashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { customers } = useSelector((state: RootState) => state.customer);
  const { items } = useSelector((state: RootState) => state.items);
  const { orders } = useSelector((state: RootState) => state.orders);
  const [categoryItems, setCategoryItems] = useState<Record<string, number>>({});

  useEffect(() => {
    dispatch(fetchItems() as any);
    dispatch(fetchCustomers() as any);
    dispatch(fetchOrders() as any);

  }, [dispatch]);

  useEffect(() => {
    const categoryCounts: Record<string, number> = {};
    items.forEach((item) => {
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    })
    setCategoryItems(categoryCounts);
  }, [items]);

  // Filter out cancelled orders for revenue and total order count
  const nonCancelledOrders = orders.filter(order => order.status !== 'cancelled');

  // Calculate total revenue, excluding cancelled orders (already implemented)
  const totalRevenue = nonCancelledOrders.reduce((sum, order) => {
    return sum + order.total;
  }, 0);

  // Calculate total non-cancelled orders
  const totalNonCancelledOrders = nonCancelledOrders.length;

  const stats = [
    { name: 'Total Customers', value: customers.length, icon: <Users className="h-6 w-6 text-blue-500" /> },
    { name: 'Total Items', value: items.length, icon: <ShoppingBag className="h-6 w-6 text-green-500" /> },
    { name: 'Total Orders', value: totalNonCancelledOrders, icon: <ClipboardList className="h-6 w-6 text-purple-500" /> },
    { name: 'Total Revenue', value: `LKR ${totalRevenue.toFixed(2)}`, icon: <TrendingUp className="h-6 w-6 text-yellow-500" /> },
  ];
  
  // Helper function to get the full image URL
  const getImageUrl = (imagePath: string) => {
    return `http://localhost:3000${imagePath}`;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-xl shadow-md p-6 flex items-center space-x-4 border border-gray-200">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              {stat.icon}
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Item Categories */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-medium text-gray-700 mb-4 flex items-center">
          <Coffee className="w-5 h-5 mr-2" />Item Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Object.entries(categoryItems).map(([category, count]) => (
            <div key={category} className="p-4 rounded-lg border border-gray-200 flex justify-between items-center bg-gray-50 hover:bg-gray-100 transition">
              <span className="font-medium text-gray-700">{category}</span>
              <span className="bg-gray-200 text-gray-700 py-1 px-3 rounded-full text-xs font-bold">
                {count} {count === 1 ? 'item' : 'items'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Items */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-medium text-gray-700 mb-4 flex items-center">
          <ClipboardList className="w-5 h-5 mr-2" />Recent Items</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {items.slice(0, 8).map((item) => (
            <div key={item._id} className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50 hover:translate-y-[-4px] transition-transform">
              {/* Corrected the image source URL */}
              <img
                src={getImageUrl(item.image)}
                alt={item.name}
                className="w-full h-40 object-cover"
              />
              <div className="p-3">
                <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
                <p className="text-sm text-gray-500">{item.category}</p>
                <p className="text-md font-bold text-gray-700 mt-1">LKR {item.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;