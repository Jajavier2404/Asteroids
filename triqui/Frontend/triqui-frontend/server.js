const express = require('express');
const path = require('path');
const app = express();
const PORT = 8080;

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname)));

// Route to serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, 'localhost', () => {
    console.log(`Frontend server running at http://localhost:${PORT}`);
    console.log('Make sure the backend is running on http://localhost:3000');
});