import React, { useEffect, useState } from 'react';
import { User, Mail, Phone, CalendarDays, Edit } from 'lucide-react';
import Swal from 'sweetalert2';

interface UserData {
  email: string;
  name?: string;
  telephone?: string;
  joinedDate?: string; // Or Date type if you parse it
}

const UserProfile: React.FC = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      const loggedInUserEmail = localStorage.getItem('user'); // This stores only email from signup

      if (!loggedInUserEmail) {
        setError('User not logged in. Please sign in to view your profile.');
        setLoading(false);
        return;
      }

      try {
        // **වැදගත් වෙනස: backend URL එක http://localhost:3000 සහ route එක /users/${email} ලෙස වෙනස් කර ඇත.**
        const response = await fetch(`http://localhost:3000/users/${loggedInUserEmail}`); //

        if (!response.ok) {
          if (response.status === 400) { // Check for "User not found" from your backend
            setError('Profile not found for this user.');
          } else {
            // වඩාත් නිශ්චිත දෝෂ පණිවිඩයක් සඳහා
            const errorData = await response.json();
            setError(`Failed to fetch user profile: ${errorData.error || response.statusText}`);
          }
          setLoading(false);
          return;
        }

        const data: UserData = await response.json();
        setUserData(data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch user profile:", err);
        setError('An error occurred while fetching your profile. Please try again later.');
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []); // Empty dependency array means this runs once on mount

  const handleEditProfile = () => {
    Swal.fire({
      title: 'Edit Profile',
      text: 'This feature is not yet implemented!',
      icon: 'info',
      confirmButtonText: 'Okay',
      confirmButtonColor: '#4A2A1A', // Darker brown
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center p-4 bg-gray-50 text-gray-800">
        <p className="text-lg">Loading user profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex justify-center items-center p-4 bg-red-50 text-red-700">
        <p className="text-lg font-semibold">{error}</p>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen flex justify-center items-center p-4 bg-gray-50 text-gray-800">
        <p className="text-lg">No user data available. Please log in.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6 border-b pb-4 border-gray-200">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center">
            <User className="w-8 h-8 mr-3 text-blue-600" />
            User Profile
          </h1>
          <button
            onClick={handleEditProfile}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-md"
          >
            <Edit className="w-5 h-5 mr-2" />
            Edit Profile
          </button>
        </div>

        <div className="space-y-5">
          <div className="flex items-center text-gray-800 p-3 bg-gray-50 rounded-md border border-gray-200">
            <Mail className="w-6 h-6 mr-4 text-blue-500" />
            <span className="font-semibold text-lg">Email:</span>
            <span className="ml-3 text-lg">{userData.email}</span>
          </div>

          {userData.name && (
            <div className="flex items-center text-gray-800 p-3 bg-gray-50 rounded-md border border-gray-200">
              <User className="w-6 h-6 mr-4 text-green-500" />
              <span className="font-semibold text-lg">Name:</span>
              <span className="ml-3 text-lg">{userData.name}</span>
            </div>
          )}

          {/* These fields will only show if your backend provides them */}
          {userData.telephone && (
            <div className="flex items-center text-gray-800 p-3 bg-gray-50 rounded-md border border-gray-200">
              <Phone className="w-6 h-6 mr-4 text-purple-500" />
              <span className="font-semibold text-lg">Phone:</span>
              <span className="ml-3 text-lg">{userData.telephone}</span>
            </div>
          )}

          {userData.joinedDate && (
            <div className="flex items-center text-gray-800 p-3 bg-gray-50 rounded-md border border-gray-200">
              <CalendarDays className="w-6 h-6 mr-4 text-yellow-500" />
              <span className="font-semibold text-lg">Member Since:</span>
              <span className="ml-3 text-lg">{userData.joinedDate}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;