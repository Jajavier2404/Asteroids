// Configuration file for API endpoints
const CONFIG = {
    // Change this to match your backend server address
    API_BASE_URL: 'http://localhost:3000/api',
    
    // For connecting to a remote backend, uncomment and modify the line below:
    // API_BASE_URL: 'http://192.168.1.100:3000/api',  // Example: backend on local network
    
    // For production deployment, you might use:
    // API_BASE_URL: 'https://yourdomain.com/api',      // Production backend
};

// Export for use in the app
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}