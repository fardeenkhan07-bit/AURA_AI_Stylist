// UI Elements
const sidebar = document.getElementById('sidebar');
const menuBtn = document.getElementById('menu-btn');
const promptInput = document.getElementById('prompt-input');
const sendBtn = document.getElementById('send-btn');
const uploadBtn = document.getElementById('upload-btn');
const fileInput = document.getElementById('file-input');
const greetingScreen = document.getElementById('greeting-screen');
const messagesWrapper = document.getElementById('messages-wrapper');
const imagePreviewContainer = document.getElementById('image-preview-container'); // NEW: The preview box

// 1. Sidebar Toggle
menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
});

// 2. Auto-expanding Textarea
promptInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    
    // Show/Hide send button highlight based on input
    if(this.value.trim().length > 0) {
        sendBtn.style.color = '#1a73e8';
    } else {
        sendBtn.style.color = '#444746';
    }
});

// 3. Trigger File Upload & Show Thumbnail
uploadBtn.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', () => {
    if(fileInput.files.length > 0) {
        const file = fileInput.files[0];
        const imagePreviewUrl = URL.createObjectURL(file);
        
        // Show a small, square thumbnail with a red 'X' button to remove it
        if (imagePreviewContainer) {
            imagePreviewContainer.innerHTML = `
                <div style="position: relative; display: inline-block;">
                    <img src="${imagePreviewUrl}" style="height: 80px; width: 80px; object-fit: cover; border-radius: 8px; border: 2px solid #1a73e8;">
                    <span id="remove-image-btn" style="position: absolute; top: -5px; right: -5px; background: #ff5546; color: white; border-radius: 50%; width: 20px; height: 20px; text-align: center; cursor: pointer; font-size: 14px; line-height: 18px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">X</span>
                </div>
            `;
            imagePreviewContainer.style.display = 'block'; // Make it visible

            // Logic for the 'X' button to cancel the upload before sending
            document.getElementById('remove-image-btn').addEventListener('click', () => {
                fileInput.value = ''; // Clear the file
                imagePreviewContainer.innerHTML = ''; // Delete the thumbnail
                imagePreviewContainer.style.display = 'none'; // Hide the container
                uploadBtn.style.color = '#444746'; // Reset upload button
            });
        }
        
        uploadBtn.style.color = '#1a73e8'; // Highlight upload button
    } else {
        uploadBtn.style.color = '#444746';
    }
});

// 4. Handle Sending the Message
sendBtn.addEventListener('click', async () => {
    const text = promptInput.value.trim();
    const file = fileInput.files[0];

    if (!text && !file) return; // Do nothing if empty

    // Hide Greeting Screen on first message
    if (greetingScreen) greetingScreen.style.display = 'none';

    // Append User Message to UI
    let userContent = text;
    if (file) {
        const imagePreviewUrl = URL.createObjectURL(file);
        // Display smaller image in the actual chat
        userContent = `
            <img src="${imagePreviewUrl}" alt="Uploaded Outfit" style="max-width: 250px; max-height: 250px; border-radius: 8px; margin-bottom: 8px; display: block;">
            <div>${text}</div>
        `;
    }

    messagesWrapper.innerHTML += `
        <div class="chat-row user">
            <div class="chat-bubble">${userContent}</div>
        </div>
    `;

    // Clear input and hide the preview thumbnail
    promptInput.value = '';
    promptInput.style.height = 'auto';
    sendBtn.style.color = '#444746';
    fileInput.value = ''; 
    uploadBtn.style.color = '#444746';
    
    if (imagePreviewContainer) {
        imagePreviewContainer.innerHTML = '';
        imagePreviewContainer.style.display = 'none';
    }
    
    // Scroll to bottom
    messagesWrapper.scrollIntoView({ behavior: "smooth", block: "end" });

    // Simulate AI Loading State
    const loadingId = "msg-" + Date.now();
    messagesWrapper.innerHTML += `
        <div class="chat-row ai" id="${loadingId}">
            <div class="ai-icon"><span class="material-symbols-outlined" style="font-size: 20px;">flare</span></div>
            <div class="chat-bubble" style="color: #666;">Thinking...</div>
        </div>
    `;

    // CONNECT TO BACKEND 
    const formData = new FormData();
    if (file) {
        formData.append('outfitImage', file); // MUST MATCH SERVER EXACTLY
    }
    formData.append('city', text || "Paris"); // Sends "Paris" if user only uploaded an image

    try {
        // Send data to your Node.js server
        const response = await fetch('http://localhost:3000/analyze', { 
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        
        // Update the "Thinking..." bubble with the actual AI response
        document.getElementById(loadingId).innerHTML = `
            <div class="ai-icon"><span class="material-symbols-outlined" style="font-size: 20px;">flare</span></div>
            <div class="chat-bubble" style="color: var(--text-primary); line-height: 1.6;">
                ${data.advice || data.error || "Oops, didn't get a proper response from Aura."}
            </div>
        `;
        
        messagesWrapper.scrollIntoView({ behavior: "smooth", block: "end" });

    } catch (error) {
        document.getElementById(loadingId).innerHTML = `
            <div class="ai-icon" style="background: #ff5546;"><span class="material-symbols-outlined" style="font-size: 20px;">error</span></div>
            <div class="chat-bubble" style="color: #ff5546;">
                Connection failed. Please make sure your Node.js server is running!
            </div>
        `;
    }
});

//  Allow hitting "Enter" to send
promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendBtn.click();
    }
});