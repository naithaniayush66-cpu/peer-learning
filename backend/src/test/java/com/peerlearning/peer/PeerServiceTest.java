package com.peerlearning.peer;
import com.peerlearning.common.ApiException;import com.peerlearning.user.*;import org.junit.jupiter.api.Test;import static org.junit.jupiter.api.Assertions.*;import static org.mockito.Mockito.*;
class PeerServiceTest{@Test void selfRequestsAreRejected(){UserRepository users=mock(UserRepository.class);UserService service=mock(UserService.class);PeerService peers=new PeerService(users,service,mock(ConnectionRepository.class));assertThrows(ApiException.class,()->peers.request(3L,3L));verifyNoInteractions(service);}}
