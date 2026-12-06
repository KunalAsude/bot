export const SMOKE_VERTEX = `attribute vec2 position;
void main(){gl_Position=vec4(position,0.,1.);}`

export const SMOKE_FRAGMENT = `precision highp float;
uniform vec2 uOrigin; uniform float uScale; uniform float uTime;
uniform vec2 uMouse; uniform float uWind; uniform float uEmber; uniform float uAlpha; uniform float uReach;
uniform vec3 uTint; uniform float uDensity;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,-.6,.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.03;a*=.5;}return v;}
void main(){
  vec2 frag=gl_FragCoord.xy; vec2 p=(frag-uOrigin)/uScale; float h=p.y; float t=uTime;
  vec3 col=vec3(0.); float a=0.;
  if(h>-.02&&h<1.25&&abs(p.x)<.8){
    float turb=smoothstep(.04,.42,h);
    vec2 mp=(uMouse-uOrigin)/uScale; float md=length(p-mp);
    float push=exp(-md*md*9.)*smoothstep(.02,.25,h);
    float sway=sin(h*4.6-t*.62)*.014*(.25+turb)+sin(h*10.5-t*1.25+1.7)*.006*turb;
    sway+=(fbm(vec2(h*1.6-t*.16,3.1))-.5)*.42*turb*turb;
    sway+=uWind*push*.22+uWind*.05*h*h;
    float x=p.x-sway;
    vec2 q=vec2(x*5.,h*2.2-t*.38);
    vec2 w=vec2(fbm(q),fbm(q+vec2(5.2,1.3)))-.5;
    float xw=x+w.x*.2*turb;
    float width=.0028+.055*h*turb+.07*h*h;
    float core=exp(-(xw*xw)/(width*width));
    float s=fbm(vec2(xw*16./(.25+h*2.4),h*4.4-t*.8)+w*3.2);
    float ridge=pow(1.-abs(s*2.-1.),5.);
    float dens=core*mix(1.,ridge*2.6,turb);
    dens*=smoothstep(-.004,.018,h)*(1.-smoothstep(.38,1.05,h+w.y*.35));
    dens*=mix(.95,.6,turb);
    dens*=1.-smoothstep(uReach-.32,uReach,h);
    a=clamp(dens*uDensity,0.,1.)*.8;
    col=mix(vec3(.88,.86,.82),vec3(.68,.72,.77),smoothstep(.08,.8,h))*uTint*a;
  }
  float r=length(frag-uOrigin)/uScale;
  float flick=.8+.2*noise(vec2(t*7.,1.7))+.08*sin(t*23.);
  float glow=uEmber*flick*(exp(-r*r*9000.)*.55+exp(-r*r*600.)*.22+exp(-r*r*60.)*.05);
  vec3 smoke=col*uAlpha; float smokeA=a*uAlpha;
  gl_FragColor=vec4(smoke+vec3(1.,.46,.14)*glow,max(smokeA,glow));
}`
