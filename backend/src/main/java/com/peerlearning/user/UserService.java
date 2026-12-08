package com.peerlearning.user;
import com.peerlearning.common.ApiException;import org.springframework.http.HttpStatus;import org.springframework.security.crypto.password.PasswordEncoder;import org.springframework.stereotype.Service;import org.springframework.transaction.annotation.Transactional;
@Service public class UserService{private final UserRepository users;private final PasswordEncoder passwords;public UserService(UserRepository u,PasswordEncoder p){users=u;passwords=p;}
 @Transactional public UserEntity register(String email,String raw,String name,String university){if(users.existsByEmailIgnoreCase(email))throw ApiException.conflict("An account with this email already exists.");return users.save(new UserEntity(email,passwords.encode(raw),name,university));}
 public UserEntity authenticate(String email,String raw){UserEntity u=users.findByEmailIgnoreCase(email).orElse(null);if(u==null||!passwords.matches(raw,u.getPasswordHash()))throw new ApiException(HttpStatus.UNAUTHORIZED,"Email or password is incorrect.");return u;}
 public UserEntity require(long id){return users.findById(id).orElseThrow(()->ApiException.notFound("Student not found."));}
 @Transactional public UserEntity update(long id,ProfileRequest p){UserEntity u=require(id);u.update(p);return u;}
}
