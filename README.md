1.채팅방에 현재 참여자수와 목록표시기능구현 (join,exit이벤트에 socket.adapterrooms에 들어있는 참여자 목록 정보를 같이보냄)
2.시스템 메시지까지 DB에 저장
3.귓속말 기능 구현(socket.to(소켓아이디) 메시지 사용
4.강퇴기능 구현하기(강퇴 소켓 이벤트 구현)

//* 구현하면서 해결했던것*//


           
socket.on('kicked', (data) => {
    console.log('강퇴 이벤트 수신');
    
        alert(data.message);
        window.location.href = data.redirectUrl;
    }); 이벤트 등록할때 다른 이벤트코드뒤에 등록하면안되고,맨 먼저 이벤트등록하면 되는문제 해결

강퇴기능구현할때 방장인지 아닌지 확인하는 코드를 
 socket.emit('me', {
    isOwner: socket.request.session.color === roomdb?.owner,
    id: socket.id
  }); 이런식으로 설계함.방장인지 아닌지를 서버에서 정하고 결과를 보냄.

 
