package com.peerlearning.security;
import jakarta.servlet.*;import jakarta.servlet.http.*;import org.springframework.stereotype.Component;import org.springframework.web.filter.OncePerRequestFilter;import java.io.IOException;import java.util.concurrent.ConcurrentHashMap;

@Component public class AuthRateLimitFilter extends OncePerRequestFilter {
 private record Window(long started,int count){}
 private final ConcurrentHashMap<String,Window> windows=new ConcurrentHashMap<>();
 private static final long WINDOW_MS=15*60*1000L;private static final int MAX_ATTEMPTS=30;
 @Override protected boolean shouldNotFilter(HttpServletRequest r){String p=r.getRequestURI();return !(p.endsWith("/auth/login")||p.endsWith("/auth/register"))||!r.getMethod().equals("POST");}
 @Override protected void doFilterInternal(HttpServletRequest q,HttpServletResponse r,FilterChain c)throws ServletException,IOException{
  long now=System.currentTimeMillis();String key=q.getRemoteAddr();Window w=windows.compute(key,(k,old)->old==null||now-old.started()>=WINDOW_MS?new Window(now,1):new Window(old.started(),old.count()+1));
  if(w.count()>MAX_ATTEMPTS){r.setStatus(429);r.setContentType("application/json");r.setHeader("Retry-After",Long.toString(Math.max(1,(w.started()+WINDOW_MS-now)/1000)));r.getWriter().write("{\"error\":\"Too many sign-in attempts. Try again later.\"}");return;}
  if(windows.size()>10000)windows.entrySet().removeIf(e->now-e.getValue().started()>=WINDOW_MS);c.doFilter(q,r);
 }
}
