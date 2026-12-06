let ioInstance = null;

const setupSocketIO = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    // Join restaurant general room
    socket.on('join:restaurant', ({ restaurantId }) => {
      if (restaurantId) {
        socket.join(`restaurant:${restaurantId}`);
      }
    });

    // Join table room (for customer order & game tracking)
    socket.on('join:table', ({ restaurantId, tableId, tableNumber }) => {
      if (restaurantId && tableId) {
        socket.join(`table:${restaurantId}:${tableId}`);
      }
      if (restaurantId && tableNumber) {
        socket.join(`table_num:${restaurantId}:${tableNumber}`);
      }
    });

    // Staff joins role-specific rooms
    socket.on('join:role', ({ restaurantId, role, stationId }) => {
      if (!restaurantId || !role) return;

      if (role === 'kitchen' || role === 'owner' || role === 'manager') {
        socket.join(`kitchen:${restaurantId}`);
        if (stationId) {
          socket.join(`station:${stationId}`);
        }
      }

      if (role === 'waiter' || role === 'owner' || role === 'manager') {
        socket.join(`waiter:${restaurantId}`);
      }

      if (role === 'cashier' || role === 'owner' || role === 'manager') {
        socket.join(`cashier:${restaurantId}`);
      }
    });

    // Table multiplayer game sync
    socket.on('game:join', ({ restaurantId, tableNumber, playerName }) => {
      const room = `game:${restaurantId}:${tableNumber}`;
      socket.join(room);
      io.to(room).emit('game:player_joined', { playerName, timestamp: new Date() });
    });

    socket.on('game:submit_score', ({ restaurantId, tableNumber, playerName, score, total }) => {
      const room = `game:${restaurantId}:${tableNumber}`;
      io.to(room).emit('game:leaderboard_update', { playerName, score, total, timestamp: new Date() });
    });

    socket.on('disconnect', () => {
      // Disconnect cleanly
    });
  });
};

const getIO = () => ioInstance;

// Helper event dispatchers
const emitToRestaurant = (restaurantId, event, data) => {
  if (ioInstance && restaurantId) {
    ioInstance.to(`restaurant:${restaurantId}`).emit(event, data);
  }
};

const emitToKitchen = (restaurantId, event, data) => {
  if (ioInstance && restaurantId) {
    ioInstance.to(`kitchen:${restaurantId}`).emit(event, data);
  }
};

const emitToWaiters = (restaurantId, event, data) => {
  if (ioInstance && restaurantId) {
    ioInstance.to(`waiter:${restaurantId}`).emit(event, data);
  }
};

const emitToCashier = (restaurantId, event, data) => {
  if (ioInstance && restaurantId) {
    ioInstance.to(`cashier:${restaurantId}`).emit(event, data);
  }
};

const emitToTable = (restaurantId, tableNumber, event, data) => {
  if (ioInstance && restaurantId && tableNumber) {
    ioInstance.to(`table_num:${restaurantId}:${tableNumber}`).emit(event, data);
  }
};

module.exports = {
  setupSocketIO,
  getIO,
  emitToRestaurant,
  emitToKitchen,
  emitToWaiters,
  emitToCashier,
  emitToTable
};
