const WebSocket = require('ws');
const readline = require('readline'); //built-in module to read input from console

const r1 = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: ''
});

// Create a WebSocket client and connect to the server
let ws = null;
let isConnected = false;
console.log('Client started');
console.log('Connecting to server...');

function connectToServer(){
    ws = new WebSocket('ws://localhost:8080');

    // Handle connection open event
    ws.on('open',()=>{
        isConnected = true;
        console.log('Connected to server');
        console.log('You can now start chatting. Type your message');
    });

    // Handle incoming messages from server
    ws.on('message',(message)=>{
        const msg = message.toString();
        console.log(`Server: ${msg}`);
    });

    ws.on('close', (code, reason) => {
        console.log(`Client disconnected (code=${code}${reason ? `, reason=${reason}` : ''})`);
        isConnected = false;
        ws = null;
    });
    // Handle errors
    ws.on('error',(error)=>{
        console.error('WebSocket error occurred:', error && error.message ? error.message : error);
    });

}

function sendMessageToClient(message){
    if(ws && isConnected){
        ws.send(message);
        console.log(`You: ${message}`);
    } else {
        console.log('Not connected to server. Unable to send message.');
    }
}

r1.on('line', (input) => {
    // ignore empty lines
    if (!input || input.trim() === '') return;

    const cmd = input.trim().toLowerCase();

    if (cmd === 'exit') {
        console.log('Client shutting down chat...');
        if (ws) ws.close();
        r1.close();
        process.exit(0);
    }

    if (cmd === 'reconnect'){
        console.log('Attempting to reconnect to server...');
        if (!isConnected) connectToServer();
        else console.log('Already connected.');
        return;
    }

    sendMessageToClient(input);
});
// Handle server shutdown gracefully
process.on('SIGINT', () => {
    console.log('\nClient shutting down chat...');
    if (ws) ws.close();
    r1.close();
    process.exit(0);
});

console.log('Type your message and press Enter to send. Type "exit" to quit.');
console.log('---------------------------------------------------');
