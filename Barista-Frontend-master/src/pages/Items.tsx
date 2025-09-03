import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/store';

import { Search, Plus, Edit, Trash2, X, Coffee, SearchIcon, Upload } from 'lucide-react';
import { addItem, deleteItem, fetchItems, Item, updateItem } from '../store/slice/itemSlice';
import Swal from 'sweetalert2';

const Items: React.FC = () => {
  const dispatch = useDispatch();
  const { items, categories } = useSelector((state: RootState) => state.items);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<Omit<Item, '_id'>>({
    name: '',
    category: categories[0],
    price: 0,
    image: '',
    remark: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    dispatch(fetchItems() as any);
  }, [dispatch]);

  const filteredItems = items.filter(
    (item) =>
      (item.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (item.category?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (item?: Item) => {
    if (item) {
      setCurrentItem(item);
      setIsEditing(true);
      setImageFile(null);
    } else {
      setCurrentItem({
        name: '',
        category: categories[0],
        price: 0,
        image: '',
        remark: '',
      });
      setIsEditing(false);
      setImageFile(null);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentItem({
      name: '',
      category: categories[0],
      price: 0,
      image: '',
      remark: '',
    });
    setImageFile(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCurrentItem((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    } else {
      setImageFile(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('name', currentItem.name);
    formData.append('category', currentItem.category);
    formData.append('price', currentItem.price.toString());
    formData.append('remark', currentItem.remark);
    
    if (imageFile) {
      formData.append('image', imageFile);
    } else if (isEditing && currentItem.image) {
      formData.append('image', currentItem.image);
    }

    try {
      if (isEditing) {
        await dispatch(updateItem({ id: currentItem._id, formData: formData }) as any);
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Item Updated Successfully!',
          showConfirmButton: false,
          timer: 1500,
          background: '#e0ffe0',
          color: '#333333',
          iconColor: '#28a745',
          customClass: {
            popup: 'rounded-xl border border-green-200 shadow-lg',
          }
        });
      } else {
        await dispatch(addItem(formData) as any);
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Item Added Successfully!',
          showConfirmButton: false,
          timer: 1500,
          background: '#e0ffe0',
          color: '#333333',
          iconColor: '#28a745',
          customClass: {
            popup: 'rounded-xl border border-green-200 shadow-lg',
          }
        });
      }
      handleCloseModal();
      dispatch(fetchItems() as any);
    } catch (error) {
      console.error('Error saving item:', error);
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: 'Operation Failed!',
        text: 'Could not save item. Please try again.',
        showConfirmButton: false,
        timer: 2000,
        background: '#ffe0e0',
        color: '#333333',
        iconColor: '#dc3545',
        customClass: {
          popup: 'rounded-xl border border-red-200 shadow-lg',
        }
      });
    }
  };

  const handleDeleteItem = async (id: string) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!',
      background: '#ffffff',
      color: '#333333',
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
          await dispatch(deleteItem(id) as any);
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Item Deleted!',
            showConfirmButton: false,
            timer: 1500,
            background: '#e0ffe0',
            color: '#333333',
            iconColor: '#28a745',
            customClass: {
              popup: 'rounded-xl border border-green-200 shadow-lg',
            }
          });
          dispatch(fetchItems() as any);
        } catch (error) {
          console.error('Error deleting item:', error);
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: 'Deletion Failed!',
            text: 'Could not delete item. Please try again.',
            showConfirmButton: false,
            timer: 2000,
            background: '#ffe0e0',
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
  
  const getImageUrl = (imagePath: string) => {
    return `http://localhost:3000${imagePath}`;
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-2xl shadow-sm border border-gray-200 text-gray-800">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Coffee className="w-6 h-6 mr-2 text-amber-700" />
            Item Management
          </h1>
          <p className="text-sm text-gray-600">{filteredItems.length} items found</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-medium rounded-lg flex items-center transition-colors shadow-md"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Item
        </button>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon className="h-5 w-5 text-gray-500" />
        </div>
        <input
          type="text"
          placeholder="Search items..."
          className="pl-10 pr-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg w-full placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img src={getImageUrl(item.image)} alt={item.name} className="h-10 w-10 rounded-full mr-4 object-cover" />
                      <div className="flex flex-col">
                        <div className="text-sm font-medium text-gray-900">{item.name}</div>
                        <div className="text-xs text-gray-500">{item.category}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800">{item.category}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-800">LKR {item.price.toFixed(2)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="text-amber-600 hover:text-amber-800 mr-3"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-600">
                  <Search className="w-8 h-8 mx-auto mb-2" />
                  No items found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit Item' : 'Add New Item'}</h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={currentItem.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-1 focus:ring-amber-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    id="category"
                    name="category"
                    value={currentItem.category}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-1 focus:ring-amber-500"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={currentItem.price}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-1 focus:ring-amber-500"
                    required
                  />
                </div>
                
                {/* Image Upload Field */}
                <div>
                  <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 mb-1">
                    Image Upload
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="file"
                      id="image-upload"
                      name="image"
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <label htmlFor="image-upload" className="w-full cursor-pointer px-4 py-2 bg-gray-50 border border-gray-300 text-gray-700 rounded-lg flex items-center justify-center space-x-2 hover:bg-gray-100 transition">
                      <Upload className="w-5 h-5" />
                      <span>{imageFile ? imageFile.name : 'Choose File'}</span>
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="remark" className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="remark"
                    name="remark"
                    value={currentItem.remark}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-amber-700 hover:bg-amber-800 text-white font-medium rounded-lg transition-colors shadow-md hover:shadow-lg"
                >
                  {isEditing ? 'Update' : 'Add'} Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Items;