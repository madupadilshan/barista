import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { signup } from '../../store/slice/authSlice.ts';
import Swal from 'sweetalert2';

const Signup: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [telephone, setTelephone] = useState('');
    const [role, setRole] = useState<'customer' | 'barista'>('customer'); // New state for role
    const [secretKey, setSecretKey] = useState(''); // New state for secret key
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Passwords do not match!',
                confirmButtonColor: '#D97706',
                background: '#FFFFFF',
                color: '#333333',
            });
            return;
        }

        try {
            // Include role and secretKey in the signup thunk payload
            const payload = { name, email, password, telephone, role };
            if (role === 'barista') {
                Object.assign(payload, { secretKey });
            }

            const response = await dispatch(signup(payload) as any);
            if (response.meta.requestStatus === 'fulfilled') {
                localStorage.setItem('user', response.payload.email);
                localStorage.setItem('userRole', response.payload.role); // Store the user role
                Swal.fire({
                    icon: 'success',
                    title: 'Signup Successful!',
                    showConfirmButton: false,
                    timer: 1500,
                    background: '#FFFFFF',
                    color: '#333333',
                });
                navigate('/');
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Signup Failed',
                    text: response.payload?.error || 'Something went wrong',
                    confirmButtonColor: '#D97706',
                    background: '#FFFFFF',
                    color: '#333333',
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'An unexpected error occurred.',
                confirmButtonColor: '#D97706',
                background: '#FFFFFF',
                color: '#333333',
            });
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 md:p-6 bg-gradient-to-br from-gray-50 to-gray-100 font-sans">
            <div className="max-w-md w-full space-y-8 p-10 bg-white rounded-2xl shadow-xl border border-gray-200 transform transition-all duration-300 ease-out hover:shadow-2xl">
                <div>
                    <div className="flex justify-center mb-4">
                        <Coffee className="h-14 w-auto text-amber-700 animate-pulse-subtle" />
                    </div>
                    <h2 className="text-center text-4xl font-extrabold text-gray-900 tracking-tight">
                        Create Your Account
                    </h2>
                    <p className="mt-3 text-center text-base text-gray-600">
                        Join Barista POS for seamless management.
                    </p>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-amber-600 hover:text-amber-700 transition-colors duration-200">
                            Sign in
                        </Link>
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div>
                            <label htmlFor="name" className="sr-only">
                                Full Name
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                autoComplete="name"
                                required
                                className="appearance-none rounded-t-lg relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-base transition duration-200"
                                placeholder="Full Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="email-address" className="sr-only">
                                Email address
                            </label>
                            <input
                                id="email-address"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                className="appearance-none rounded-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-base transition duration-200"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="telephone" className="sr-only">
                                Phone Number
                            </label>
                            <input
                                id="telephone"
                                name="telephone"
                                type="tel"
                                autoComplete="tel"
                                className="appearance-none rounded-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-base transition duration-200"
                                placeholder="Phone Number (Optional)"
                                value={telephone}
                                onChange={(e) => setTelephone(e.target.value)}
                            />
                        </div>

                        {/* New Role Selection field */}
                        <div className="relative">
                            <label htmlFor="role" className="sr-only">
                                Role
                            </label>
                            <select
                                id="role"
                                name="role"
                                required
                                className="appearance-none rounded-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-base transition duration-200"
                                value={role}
                                onChange={(e) => setRole(e.target.value as 'customer' | 'barista')}
                            >
                                <option value="customer">Customer</option>
                                <option value="barista">Barista</option>
                            </select>
                        </div>

                        {/* New Secret Key field, only for barista role */}
                        {role === 'barista' && (
                            <div className="relative">
                                <label htmlFor="secretKey" className="sr-only">
                                    Barista Secret Key
                                </label>
                                <input
                                    id="secretKey"
                                    name="secretKey"
                                    type="password"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-base transition duration-200"
                                    placeholder="Barista Secret Key"
                                    value={secretKey}
                                    onChange={(e) => setSecretKey(e.target.value)}
                                />
                            </div>
                        )}

                        <div>
                            <label htmlFor="password" className="sr-only">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                required
                                className="appearance-none rounded-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-base transition duration-200"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="confirm-password" className="sr-only">
                                Confirm Password
                            </label>
                            <input
                                id="confirm-password"
                                name="confirm-password"
                                type="password"
                                autoComplete="new-password"
                                required
                                className={`appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 sm:text-base transition duration-200 ${
                                    role === 'barista' ? 'rounded-b-none' : 'rounded-b-lg'
                                }`}
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-lg font-semibold rounded-lg text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:-translate-y-1"
                        >
                            Sign up
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Signup;