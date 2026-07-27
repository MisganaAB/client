import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.tableNumber = null;
  }

  connect(tableNumber) {
    this.tableNumber = tableNumber;
    this.socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000', {
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
      // Join the table room
      this.socket.emit('join-table', tableNumber);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Kitchen staff
  joinKitchen() {
    if (this.socket) {
      this.socket.emit('join-kitchen');
    }
  }

  // Event listeners
  onNewOrder(callback) {
    if (this.socket) {
      this.socket.on('new-order', callback);
    }
  }

  onOrderStatusUpdate(callback) {
    if (this.socket) {
      this.socket.on('order-status-updated', callback);
    }
  }

  onPaymentReceived(callback) {
    if (this.socket) {
      this.socket.on('payment-received', callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }
}

export const socketService = new SocketService();