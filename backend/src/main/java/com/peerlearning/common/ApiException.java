package com.peerlearning.common;
import org.springframework.http.HttpStatus;public class ApiException extends RuntimeException{private final HttpStatus status;
    public ApiException(HttpStatus s,String m){super(m);status=s;}
    public HttpStatus status(){return status;}public static ApiException badRequest(String m){return new ApiException(HttpStatus.BAD_REQUEST,m);}public static ApiException notFound(String m){return new ApiException(HttpStatus.NOT_FOUND,m);}public static ApiException conflict(String m){return new ApiException(HttpStatus.CONFLICT,m);}}
