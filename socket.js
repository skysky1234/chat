const SocketIO = require('socket.io');
const { removeRoom } = require('./services');
const Chat = require('./schemas/chat');
const Room = require('./schemas/room')
module.exports = (server, app, sessionMiddleware) => {
  const io = SocketIO(server,  {path: '/socket.io',
    cors: {
    origin: 'http://www.localhost:8005', // 프론트 주소
    methods: ['GET', 'POST'],
    credentials: true
 } });
  app.set('io', io);
  const room = io.of('/room');
  const chat = io.of('/chat');

  const wrap = middleware => (socket, next) => middleware(socket.request, {}, next);
  chat.use(wrap(sessionMiddleware));

  room.on('connection', async(socket) => {
    console.log('room 네임스페이스에 접속');
    socket.on('disconnect', () => {
      console.log('room 네임스페이스 접속 해제');
    });
  });
  
  chat.on('connection',  (socket) => {
    console.log('chat 네임스페이스에 접속');
    
    socket.on('whisper', ({ to, message }) => {
      chat.to(to).emit('whisper', { user: socket.id, message });
    socket.emit('whisper', {
      user: socket.id,
      message
  });
}); 

  
  socket.on('kickUser', (userId) => {
  console.log('강퇴 요청 받음:', userId);
  const targetSocket = chat.sockets.get(userId); 

  if (targetSocket) {
    console.log('강퇴 대상 소켓 찾음');
    targetSocket.emit('kicked', {
      message: '강퇴되었습니다.',
      redirectUrl: '/' 
    });
    
      // 강퇴된 소켓 연결 해제
  } else {
    console.log(`사용자 ${userId} 소켓을 찾을 수 없음`);
  }
});


socket.on('join', async(data) => {
  socket.join(data);
  socket.roomId =data;
  console.log(socket.request.session);
  
  const systemMsg = {
    user: 'system',
    chat: `${socket.request.session.color}님이 입장하셨습니다.`,
    room:socket.roomId,
  };
  const currentRoom = chat.adapter.rooms.get(socket.roomId);
  const participants = currentRoom ? Array.from(currentRoom) : [];
  const roomdb = await Room.findById(socket.roomId);
  // DB에 저장 (예: Mongoose 모델 사용)
  await Chat.create(systemMsg);

  
    socket.emit('me', {
    isOwner: socket.request.session.color === roomdb?.owner,
    id: socket.id
  });
  
  chat.to(data).emit('join', {
    user: 'system',
    chat: `${socket.request.session.color}님이 입장하셨습니다.`,  
    participants,
  });
  socket.emit('join', {
    user: 'system',
    chat: `${socket.request.session.color}님이 입장하셨습니다.`,  
    participants,
  });


socket.on('disconnect', async () => {
  console.log('chat 네임스페이스 접속 해제');
const currentRoom = chat.adapter.rooms.get(socket.roomId);
const socketIds = currentRoom ? Array.from(currentRoom) : [];
const userCount = currentRoom?.size || 0;
if (userCount === 0) { // 유저가 0명이면 방 삭제
  await removeRoom(socket.roomId); // 컨트롤러 대신 서비스를 사용
  room.emit('removeRoom', socket.roomId);
  console.log('방 제거 요청 성공');
} else {
  await Chat.create({user:'system',
      chat: `${socket.request.session.color}님이 퇴장하셨습니다.`,
       room:socket.roomId,
  });
  chat.to(socket.roomId).emit('exit', {  
    user: 'system',
    chat: `${socket.request.session.color}님이 퇴장하셨습니다.`,
    participants:socketIds
        });
     }})


   })
  }
 )
}
