import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { Search, Plus, Edit, Trash2, X, Users, SearchIcon } from 'lucide-react';
import { addCustomer, Customer, deleteCustomer, fetchCustomers, updateCustomer } from '../store/slice/CustomerSlice';
import Swal from 'sweetalert2';

const Customers: React.FC = () => {
  const dispatch = useDispatch();
  const { customers } = useSelector((state: RootState) => state.customer);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [currentCustomer, setCurrentCustomer] = useState<Customer>({
    _id: '',
    name: '',
    email: '',
    telephone: '',
    createdAt: '',
    updatedAt: '',
    __v: 0,
  });

  useEffect(() => {
    dispatch(fetchCustomers() as any);
  }, [dispatch]);

  const filteredCustomers = customers.filter((customer) =>
    [customer.name, customer.email, customer.telephone]
      .join(' ')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (customer?: Customer) => {
    if (customer) {
      setCurrentCustomer(customer);
      setIsEditing(true);
    } else {
      setCurrentCustomer({
        _id: '',
        name: '',
        email: '',
        telephone: '',
        createdAt: '',
        __v: 0,
      });
      setIsEditing(false);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentCustomer({
      _id: '',
      name: '',
      email: '',
      telephone: '',
      createdAt: '',
      updatedAt: '',
      __v: 0,
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCurrentCustomer({ ...currentCustomer, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await dispatch(updateCustomer(currentCustomer) as any);
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Customer Updated Successfully!',
          showConfirmButton: false,
          timer: 1500,
          background: '#e0ffe0', // Lighter green for success toast
          color: '#333333',
          iconColor: '#28a745',
          customClass: {
            popup: 'rounded-xl border border-green-200 shadow-lg',
          }
        });
      } else {
        await dispatch(addCustomer(currentCustomer) as any);
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Customer Added Successfully!',
          showConfirmButton: false,
          timer: 1500,
          background: '#e0ffe0', // Lighter green for success toast
          color: '#333333',
          iconColor: '#28a745',
          customClass: {
            popup: 'rounded-xl border border-green-200 shadow-lg',
          }
        });
      }
      handleCloseModal();
      dispatch(fetchCustomers() as any);
    } catch (error) {
      console.error('Error saving customer:', error);
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: 'Operation Failed!',
        text: 'Could not save customer. Please try again.',
        showConfirmButton: false,
        timer: 2000,
        background: '#ffe0e0', // Lighter red for error toast
        color: '#333333',
        iconColor: '#dc3545',
        customClass: {
          popup: 'rounded-xl border border-red-200 shadow-lg',
        }
      });
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545', // Red confirm
      cancelButtonColor: '#6c757d', // Grey cancel
      confirmButtonText: 'Yes, delete it!',
      background: '#ffffff', // White background
      color: '#333333', // Dark text
      iconColor: '#ffc107',
      customClass: {
        popup: 'rounded-xl border border-gray-200 shadow-lg',
        title: 'text-xl font-bold',
        confirmButton: 'px-4 py-2 rounded-lg text-white text-sm',
        cancelButton: 'px-4 py-2 rounded-lg text-sm'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await dispatch(deleteCustomer(id) as any);
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Customer Deleted!',
            showConfirmButton: false,
            timer: 1500,
            background: '#e0ffe0', // Lighter green
            color: '#333333',
            iconColor: '#28a745',
            customClass: {
              popup: 'rounded-xl border border-green-200 shadow-lg',
            }
          });
          dispatch(fetchCustomers() as any);
        } catch (error) {
          console.error('Error deleting customer:', error);
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: 'Deletion Failed!',
            text: 'Could not delete customer. Please try again.',
            showConfirmButton: false,
            timer: 2000,
            background: '#ffe0e0', // Lighter red
            color: '#333333',
            iconColor: '#dc3545',
            customClass: {
              popup: 'rounded-xl border border-red-200 shadow-lg',
            }
          });
        }
      }
    });
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-2xl shadow-sm border border-gray-200 text-gray-800"> {/* Light background */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center"> {/* Darker text */}
            <Users className="w-6 h-6 mr-2 text-amber-700" /> {/* Amber icon */}
            Customer Management
          </h1>
          <p className="text-sm text-gray-600">{filteredCustomers.length} customers found</p> {/* Darker text */}
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-medium rounded-lg flex items-center transition-colors shadow-md" // Amber button
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </button>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon className="h-5 w-5 text-gray-500" /> {/* Darker icon */}
        </div>
        <input
          type="text"
          placeholder="Search customers..."
          className="pl-10 pr-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg w-full placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-amber-500" // Light input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm"> {/* Lighter border and shadow */}
        <table className="min-w-full divide-y divide-gray-200"> {/* Lighter divider */}
          <thead className="bg-gray-100"> {/* Lighter header background */}
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider"> {/* Darker text */}
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Telephone
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white"> {/* Lighter divider and white background */}
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map((customer) => (
                <tr key={customer._id} className="hover:bg-gray-50 transition-colors"> {/* Lighter hover */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{customer.name}</div> {/* Darker text */}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800">{customer.email}</div> {/* Darker text */}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800">{customer.telephone}</div> {/* Darker text */}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <button
                      onClick={() => handleOpenModal(customer)}
                      className="text-amber-600 hover:text-amber-800 mr-3" // Amber color
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCustomer(customer._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-600"> {/* Darker text */}
                  <Search className="w-8 h-8 mx-auto mb-2" />
                  No customers found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Customer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50"> {/* Darker overlay */}
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200"> {/* White background, lighter shadow/border */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit Customer' : 'Add New Customer'}</h2> {/* Darker text */}
              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Name</label> {/* Darker text */}
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={currentCustomer.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-1 focus:ring-amber-500" // Light input
                  required
                />
              </div>
              {isEditing ? (
                // Email field remains non-editable for existing customers if that's the logic
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label> {/* Darker text */}
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={currentCustomer.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-100 border border-gray-300 text-gray-700 rounded-lg cursor-not-allowed" // Light, disabled input
                    readOnly // Make it read-only for editing
                    required
                  />
                </div>
              ) : (
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label> {/* Darker text */}
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={currentCustomer.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-1 focus:ring-amber-500" // Light input
                    required
                  />
                </div>
              )}
              <div>
                <label htmlFor="telephone" className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label> {/* Darker text */}
                <input
                  id="telephone"
                  name="telephone"
                  type="tel"
                  value={currentCustomer.telephone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-1 focus:ring-amber-500" // Light input
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 px-4 mt-4 bg-amber-700 hover:bg-amber-800 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-colors" // Amber button
              >
                {isEditing ? 'Update' : 'Add'} Customer
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;