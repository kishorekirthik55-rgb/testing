const BACKEND_URL = 'http://localhost:5000/api/data';

const fetchBtn = document.getElementById('fetchBtn');
const sendBtn = document.getElementById('sendBtn');
const dataList = document.getElementById('dataList');

// Function to render list items
const renderData = (items) => {
    dataList.innerHTML = ''; // Clear old data
    items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `ID ${item.id}: ${item.message}`;
        dataList.appendChild(li);
    });
};

// 1. GET Request to fetch data from Backend
fetchBtn.addEventListener('click', async () => {
    try {
        const response = await fetch(BACKEND_URL);
        const data = await response.json();
        renderData(data);
    } catch (error) {
        console.error("Error fetching data:", error);
    }
});

// 2. POST Request to send new data to Backend
sendBtn.addEventListener('click', async () => {
    try {
        const response = await fetch(BACKEND_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: `Triggered from frontend at ${new Date().toLocaleTimeString()}` })
        });
        
        const result = await response.json();
        if (result.success) {
            renderData(result.updatedData); // Re-render with updated array
        }
    } catch (error) {
        console.error("Error sending data:", error);
    }
});