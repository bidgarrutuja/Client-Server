// Import required modules
const { io } = require('socket.io-client');
const readline = require('readline');

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: ''
});

let socket = null;
let isConnected = false;

console.log('Client started');
console.log('Connecting to server...');

// Function to connect to server
function connectToServer() {
  socket = io('http://localhost:8080', {
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    timeout: 20000
  });

  // When connected successfully
  socket.on('connect', () => {
    isConnected = true;
    console.log('✅ Connected to server');
    console.log('You can now start chatting. Type your message below.');
  });

  // When receiving message from server
  socket.on('message', (data) => {
    if (data && typeof data === 'object' && data.message) {
      console.log(`Server: ${data.message}`);
    } else {
      console.log(`Server: ${data}`);
    }
  });

  // When disconnected
  socket.on('disconnect', (reason) => {
    isConnected = false;
    console.log(`⚠️ Client disconnected: ${reason}`);
  });

  // When trying to reconnect
  socket.on('reconnect_attempt', (attempt) => {
    console.log(`Reconnection attempt ${attempt}...`);
  });

  // On successful reconnection
  socket.on('reconnect', (attemptNumber) => {
    isConnected = true;
    console.log(`🔄 Reconnected to server (attempt ${attemptNumber})`);
  });

  // If reconnection fails
  socket.on('reconnect_failed', () => {
    console.log('❌ Reconnection failed. Could not connect to server.');
  });

  // If connection error occurs
  socket.on('connect_error', (error) => {
    console.error('🚫 Connection error occurred:', error?.message || error);
  });
}

// Function to send message to server
function sendMessageToServer(message) {
  if (socket && isConnected) {
    socket.emit('message', { message });
    console.log(`You: ${message}`);
  } else {
    console.log('⚠️ Not connected to server. Unable to send message.');
  }
}

// Start connection immediately
connectToServer();

console.log("\nType 'exit' to quit, 'reconnect' to reconnect, or 'quit' to disconnect without exiting.\n");

// Handle user input
rl.on('line', (input) => {
  const trimmed = input.trim();
  if (!trimmed) return;

  const cmd = trimmed.toLowerCase();

  if (cmd === 'quit') {
    console.log('Manually disconnecting from server...');
    if (socket) socket.disconnect();
    return;
  }

  if (cmd === 'reconnect') {
    console.log('Attempting to reconnect to server...');
    if (socket) socket.disconnect();
    connectToServer();
    return;
  }

  if (cmd === 'exit') {
    console.log('Client shutting down...');
    if (socket) socket.disconnect();
    rl.close();
    process.exit(0);
  }

  // Send message to server
  sendMessageToServer(trimmed);
});

// Graceful shutdown on Ctrl+C
process.on('SIGINT', () => {
  console.log('\nClient shutting down...');
  if (socket) socket.disconnect();
  rl.close();
  process.exit(0);
});
