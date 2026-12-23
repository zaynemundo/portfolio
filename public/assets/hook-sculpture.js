// The tube is a swept circle, with a hemisphere at each end. The silver ball
// uses the same ring topology. Both share one depth buffer and one draw call.
const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tangent;
layout(location=3) in vec3 surface;
uniform vec2 scale;
out vec3 P, N, T, uv;
void main() {
  P = position;
  N = normal;
  T = tangent;
  uv = surface;
  // Illustration coordinates have y down. A long lens keeps the symbols legible.
  gl_Position = vec4(P.xy * scale, -P.z / 500., 1. - P.z / 1750.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 P, N, T, uv;
uniform vec4 ball;
uniform vec4 coil[24];
out vec4 color;

float softbox(vec3 ray, vec3 light, vec2 size, float blur) {
  vec3 axis = normalize(light);
  vec3 right = normalize(cross(axis, vec3(0.,1.,0.)));
  vec3 down = cross(right, axis);
  vec2 q = abs(vec2(dot(ray,right),dot(ray,down))) - size;
  return (1. - smoothstep(-blur,blur,max(q.x,q.y))) * step(0.,dot(ray,axis));
}

vec3 chrome(vec3 ray) {
  // Studio floor, dark horizon, flag and strip lights reflected in the metal.
  float y = ray.y + .11*ray.x;
  vec3 env = mix(vec3(.11,.12,.14),vec3(.88,.91,.94),smoothstep(-1.,-.24,y));
  env = mix(env,vec3(.055,.045,.05),smoothstep(-.21,-.12,y));
  env = mix(env,vec3(.91,.85,.81),smoothstep(.08,.68,y));
  env = mix(env,vec3(.1,.085,.09),smoothstep(.69,1.2,y));
  env *= 1.-.72*softbox(ray,vec3(.76,-.33,.4),vec2(.14,.58),.08);
  env += softbox(ray,vec3(-.72,-.82,.25),vec2(.42,.18),.045);
  env += .8*softbox(ray,vec3(.94,.2,.06),vec2(.10,.57),.05);
  // Coarse sphere sweep for the orange reflection. Only evaluated on the bead.
  float hit = 0.;
  for (int i=0; i<24; i++) {
    vec3 d = coil[i].xyz - P;
    float along = max(dot(d,ray),0.);
    float dist = length(d - along*ray) / coil[i].w;
    hit = max(hit, (1.-smoothstep(.72,1.21,dist))*clamp(1.-along/540.,.18,1.));
  }
  return mix(env,vec3(.99,.28,.065),hit*.91);
}

void main() {
  vec3 eye = normalize(vec3(0.,0.,1750.) - P);
  vec3 n = normalize(N);
  if (uv.y < -.5) {
    vec3 metal = chrome(reflect(-eye,n));
    float rim = pow(1.-abs(dot(eye,n)),3.);
    color = vec4(mix(metal,vec3(.99,.95,.94),.58*rim),1.);
    return;
  }

  // Low-pass the fluting when the illustration is small or edge-on.
  float phase = uv.x * 6.2831853;
  float detail = uv.y * (1. - smoothstep(.55,2.65,fwidth(phase)));
  float groove = cos(phase);
  vec3 baseN = n;
  n = normalize(n + T * (.135 * detail * sin(phase)));
  vec3 ray = reflect(-eye,n);
  float diffuse = dot(n,normalize(vec3(-.45,-.82,.68)));
  float bounce = max(0.,dot(n,normalize(vec3(.7,.67,.28))));
  float facing = clamp(dot(eye,n),0.,1.);
  float rim = pow(1.-facing, 2.7);
  float light = smoothstep(-.82,1.,diffuse);
  vec3 lacquer = mix(vec3(.255,.021,.009),vec3(1.08,.345,.061), light);
  lacquer += vec3(.25,.051,.010) * bounce;
  lacquer += vec3(.03,.092,.044) * light*light;
  lacquer *= .94 + .09*detail*groove;
  vec3 d = ball.xyz-P;
  float shade = clamp(dot(normalize(d),baseN),0.,1.) * min(.9,ball.w*ball.w/dot(d,d));
  float ao = uv.z*(1.-.72*shade);
  vec3 result = lacquer * ao;
  float key = softbox(ray,vec3(-.5,-.94,.15),vec2(.73,.115),.12);
  float fill = softbox(ray,vec3(.76,-.22,-.45),vec2(.23,.67),.16);
  float strip = softbox(ray,vec3(-.8,.47,-.37),vec2(.15,.65),.12);
  float broad = max(0.,dot(ray,normalize(vec3(.23,-.96,.35))));
  result += (vec3(1.,.89,.74)*(.56*key+.16*pow(broad,6.)+.32*fill)+
             vec3(1.,.52,.27)*(.42*strip+.43*rim)) * ao;
  color = vec4(result,1.);
}`;

const sides = 40, cap = 6, latitudes = 28;
const circle = Array.from({ length: sides }, (_, i) => {
  const angle = i * 2 * Math.PI / sides;
  return [Math.cos(angle), Math.sin(angle)];
});

function unit(x,y,z) {
  const length = Math.hypot(x,y,z) || 1;
  return [x/length,y/length,z/length];
}

function cross(a,b) {
  return unit(a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]);
}

function geometry(count) {
  const tube = count + 2*cap;
  const data = new Float32Array((tube+latitudes+1)*sides*12);
  const indices = [];
  for (let i = 0; i < tube+latitudes; i++) {
    if (i === tube-1) continue;
    for (let j = 0; j < sides; j++) {
      const a = i*sides+j, b = i*sides+(j+1)%sides;
      indices.push(a,b,b+sides, a,b+sides,a+sides);
    }
  }

  let offset;
  function ring(p, axis, u, v, radius, latitude, progress, ribs, light) {
    const radial = Math.cos(latitude), axial = Math.sin(latitude);
    for (let j=0; j<sides; j++) {
      const c = circle[j][0]*radial, s = circle[j][1]*radial;
      for (let k=0; k<3; k++) {
        const n = u[k]*c + v[k]*s + axis[k]*axial;
        data[offset+k] = p[k]+radius*n;
        data[offset+k+3] = n;
        data[offset+k+6] = axis[k];
      }
      data[offset+9] = progress;
      data[offset+10] = ribs;
      data[offset+11] = light;
      offset += 12;
    }
  }

  function update(points, radius, ball, coils) {
    offset = 0;
    let up = [0,0,1];
    for (let i = 0; i < count; i++) {
      const a = points[Math.max(0,i-1)], p = points[i], b = points[Math.min(i+1,count-1)];
      const axis = unit(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      // Parallel transport avoids a sudden twist as a bend straightens.
      const side = cross(axis,up);
      up = cross(side,axis);

      // Other turns of the coil occlude the studio light at crossings.
      let shadow = 0;
      for (let j = 0; j < count; j+=4) {
        if (Math.abs(i-j) < 14) continue;
        const q = points[j];
        const x = q[0]-p[0], y = q[1]-p[1], z = q[2]-p[2];
        if (z <= 0) continue;
        const dist = (x*x+y*y+.14*z*z)/(radius*radius);
        shadow = Math.max(shadow, Math.min(1,z/radius)/(1+.45*dist));
      }
      const light = 1 - .59 * shadow;
      const progress = i*coils/(count-1);
      const ribs = Math.min(1,i/3,(count-1-i)/3);
      const start = i===0 ? -cap : 0, end = i===count-1 ? cap : 0;
      for (let j=start; j<=end; j++) {
        ring(p,axis,up,side,radius,j*Math.PI/(2*cap),progress,ribs,light);
      }
    }
    for (let i=0; i<=latitudes; i++) {
      ring(ball,[0,1,0],[1,0,0],[0,0,1],ball[3],(i/latitudes-.5)*Math.PI,0,-1,1);
    }
  }
  return { data, indices: new Uint16Array(indices), update };
}

export function createSculpture(canvas, count) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    console.warn("Hook illustration unavailable",gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const mesh = geometry(count);
  const vertices = gl.createBuffer(), elements = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,mesh.data.byteLength,gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
  for (let i=0; i<4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12);
  }
  const scale = gl.getUniformLocation(program,"scale");
  const sphere = gl.getUniformLocation(program,"ball");
  const path = gl.getUniformLocation(program,"coil[0]");
  const samples = new Float32Array(24*4);
  gl.enable(gl.DEPTH_TEST);
  return {
    draw(points, radius, bead, ribs) {
      const {width,height} = canvas;
      const zoom = Math.min(width/530, height/434);
      gl.viewport(0,0,width,height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(scale,2*zoom/width,-2*zoom/height);
      gl.uniform4fv(sphere,bead);
      for (let i=0; i<24; i++) {
        samples.set(points[Math.round(i*(count-1)/23)],4*i);
        samples[4*i+3] = radius;
      }
      gl.uniform4fv(path,samples);
      mesh.update(points,radius,bead,ribs);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.data);
      gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(elements);
      gl.deleteProgram(program);
    },
  };
}
