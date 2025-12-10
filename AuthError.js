import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaExclamationTriangle, FaArrowLeft, FaHome, FaSignInAlt } from 'react-icons/fa';

const AuthError = () => {
  const [searchParams] = useSearchParams();
  const error = searchParams.get('error') || 'authentication_failed';
  const errorDescription = searchParams.get('error_description') || 'An error occurred during authentication.';

  const getErrorDetails = () => {
    switch (error) {
      case 'access_denied':
        return {
          title: 'Access Denied',
          message: 'You denied the authentication request. Please try again if you want to continue.',
          icon: '🔒'
        };
      case 'invalid_request':
        return {
          title: 'Invalid Request',
          message: 'The authentication request was invalid. Please try again.',
          icon: '⚠️'
        };
      case 'server_error':
        return {
          title: 'Server Error',
          message: 'A server error occurred. Please try again later.',
          icon: '🖥️'
        };
      case 'temporarily_unavailable':
        return {
          title: 'Service Temporarily Unavailable',
          message: 'The authentication service is temporarily unavailable. Please try again later.',
          icon: '⏳'
        };
      case 'unauthorized_client':
        return {
          title: 'Unauthorized Client',
          message: 'This application is not authorized to perform authentication.',
          icon: '🚫'
        };
      case 'unsupported_response_type':
        return {
          title: 'Unsupported Response Type',
          message: 'The authentication response type is not supported.',
          icon: '❌'
        };
      default:
        return {
          title: 'Authentication Error',
          message: errorDescription || 'An unexpected error occurred during authentication.',
          icon: '❌'
        };
    }
  };

  const errorInfo = getErrorDetails();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full space-y-8"
      >
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-3xl font-bold text-gray-900"
          >
            TickyTack
          </motion.h1>
        </div>

        <div className="bg-white py-8 px-6 shadow-xl rounded-lg">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center"
          >
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
              <FaExclamationTriangle className="h-8 w-8 text-red-600" />
            </div>
            
            <div className="text-4xl mb-4">{errorInfo.icon}</div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {errorInfo.title}
            </h2>
            
            <p className="text-gray-600 mb-6">
              {errorInfo.message}
            </p>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">What you can do:</h3>
              <ul className="text-sm text-gray-600 space-y-1 text-left">
                <li>• Try signing in again</li>
                <li>• Check your internet connection</li>
                <li>• Clear your browser cookies and cache</li>
                <li>• Try a different browser</li>
              </ul>
            </div>

            <div className="space-y-3">
              <Link
                to="/login"
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                <FaSignInAlt className="mr-2 h-4 w-4" />
                Try Again
              </Link>
              
              <div className="flex space-x-3">
                <Link
                  to="/"
                  className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  <FaHome className="mr-2 h-4 w-4" />
                  Go Home
                </Link>
                
                <Link
                  to="/register"
                  className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  <FaSignInAlt className="mr-2 h-4 w-4" />
                  Sign Up
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Still having trouble?{' '}
            <a href="mailto:support@tickytack.com" className="font-medium text-indigo-600 hover:text-indigo-500">
              Contact Support
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthError;
