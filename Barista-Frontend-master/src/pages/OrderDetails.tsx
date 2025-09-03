import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Package, Truck, CheckCircle, XCircle, PackageIcon } from 'lucide-react';
import { RootState } from '../store/store';
import { fetchOrderById, updateOrderStatus } from '../store/slice/orderSlice'; // Make sure updateOrderStatus is imported
import Select from 'react-select';
import Swal from 'sweetalert2'; // Assuming Swal is used for notifications

const OrderDetails: React.FC = () => {
  const dispatch = useDispatch();
  const { selectedOrder } = useSelector((state: RootState) => state.orders);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [currentStatus, setCurrentStatus] = useState<string>('');

  useEffect(() => {
    const parms = new URLSearchParams(location.search);
    const id = parms.get('id');
    setOrderId(id);

    if (id) {
      dispatch(fetchOrderById(id) as any);
    }
  }, [dispatch, orderId]);

  useEffect(() => {
    if (selectedOrder) {
      setCurrentStatus(selectedOrder.status);
    }
  }, [selectedOrder]);

  const handleStatusChange = async (selectedOption: any) => {
    if (!selectedOrder || !selectedOption) return;

    const newStatus = selectedOption.value;

    Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to change the order status to ${newStatus}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#4CAF50', // Green for confirm
      cancelButtonColor: '#EF4444', // Red for cancel
      confirmButtonText: 'Yes, change it!',
      background: '#FFFFFF', // Light background
      color: '#333333', // Dark text
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await dispatch(updateOrderStatus({ id: selectedOrder.id, status: newStatus }) as any);
          setCurrentStatus(newStatus);
          Swal.fire({
            title: 'Updated!',
            text: `Order status changed to ${newStatus}.`,
            icon: 'success',
            confirmButtonColor: '#4CAF50',
            background: '#FFFFFF',
            color: '#333333',
          });
        } catch (error) {
          Swal.fire({
            title: 'Error!',
            text: 'Failed to update order status.',
            icon: 'error',
            confirmButtonColor: '#EF4444',
            background: '#FFFFFF',
            color: '#333333',
          });
        }
      }
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Package className="h-6 w-6 text-yellow-500" />;
      case 'completed':
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      case 'cancelled':
        return <XCircle className="h-6 w-6 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!selectedOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 text-gray-700">
        Loading order details or order not found...
      </div>
    );
  }

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center">
      <div className="w-full max-w-4xl bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6 flex justify-between items-center">
          <button onClick={() => window.history.back()} className="flex items-center text-white hover:text-blue-200">
            <ArrowLeft className="h-5 w-5 mr-2" />
            <span className="font-medium">Back to Orders</span>
          </button>
          <h1 className="text-2xl font-bold">Order Details</h1>
        </div>

        {/* Order Info */}
        <div className="p-6 border-b border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
          <div>
            <p className="text-sm font-medium text-gray-500">Order ID:</p>
            <p className="text-gray-800 font-semibold">{selectedOrder.id}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Customer Name:</p>
            <p className="text-gray-800 font-semibold">{selectedOrder.customer?.name || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Customer Email:</p>
            <p className="text-gray-800">{selectedOrder.customer?.email || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Customer Phone:</p>
            <p className="text-gray-800">{selectedOrder.customer?.telephone || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Order Date:</p>
            <p className="text-gray-800">{new Date(selectedOrder.date).toLocaleString()}</p>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-gray-500">Status:</p>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusClass(currentStatus)}`}
            >
              {getStatusIcon(currentStatus)}
              <span className="ml-1">{currentStatus}</span>
            </span>
            <div className="ml-4 w-40">
              <Select
                options={statusOptions}
                value={statusOptions.find(option => option.value === currentStatus)}
                onChange={handleStatusChange}
                classNamePrefix="react-select"
                styles={{
                  control: (baseStyles) => ({
                    ...baseStyles,
                    backgroundColor: '#F3F4F6', // Light gray background for select
                    borderColor: '#D1D5DB', // Light border
                    color: '#374151', // Dark text
                  }),
                  singleValue: (baseStyles) => ({
                    ...baseStyles,
                    color: '#374151',
                  }),
                  option: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: state.isFocused ? '#E5E7EB' : '#FFFFFF',
                    color: '#374151',
                  }),
                }}
              />
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Ordered Items</h2>
          <table className="min-w-full divide-y divide-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {selectedOrder.orderItems && selectedOrder.orderItems.length > 0 ? (
                selectedOrder.orderItems.map((orderItem) => (
                  <tr key={orderItem.itemId}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img
                            className="h-10 w-10 rounded-full object-cover"
                            src={orderItem.item?.image || 'https://via.placeholder.com/40'}
                            alt={orderItem.item?.name || 'Item image'}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{orderItem.item?.name || 'N/A'}</div>
                          <div className="text-sm text-gray-500">
                            {orderItem.item?.category || 'No Category'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      LKR {orderItem.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {orderItem.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                      LKR {(orderItem.price * orderItem.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                    No items in this order
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot className="bg-gray-50 border-t border-gray-200">
              <tr>
                <th colSpan={3} className="px-6 py-3 text-right text-sm font-medium text-gray-700">
                  Total:
                </th>
                <th className="px-6 py-3 text-left text-sm font-bold text-gray-900">
                  LKR {selectedOrder.total.toFixed(2)}
                </th>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;