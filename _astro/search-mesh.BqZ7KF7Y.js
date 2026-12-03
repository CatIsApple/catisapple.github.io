function e(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),r):null}function t(t){let n=t.getContext(`webgl`,{alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:`low-power`});if(!n)return null;let r=n.createProgram();if(!r)return null;let i=e(n,n.VERTEX_SHADER,`
  attribute vec2 corner;
  varying vec2 uv;
  void main() {
    uv = vec2(corner.x, -corner.y) * .5 + .5;
    gl_Position = vec4(corner, 0., 1.);
  }
`),a=e(n,n.FRAGMENT_SHADER,`
  precision mediump float;
  varying vec2 uv;
  uniform float progress;
  uniform float seed;
  uniform float selecting;
  uniform float loading;
  uniform float rounding;
  uniform vec2 rowSize;

  void main() {
    float t = progress;
    vec2 p = uv;
    p.x += .09 * sin(uv.y * 3.6 + uv.x * 3. + seed + t * 2.5);
    p.y += .22 * sin(uv.x * 5. - t * 2. + seed);

    // A dispersed front sweeps across pockets of mint, cornflower and lilac.
    float center = mix(1.18 - 1.36 * t, -.18 + 1.4 * t, selecting);
    float offset = p.x - center;
    float plume = exp(-8. * offset * offset);
    float ridge = exp(-68. * (offset + .07) * (offset + .07));
    float mint = smoothstep(-.4, .7, sin(5. * p.x + 2. * p.y + seed - 2.6 * t));
    float lilac = smoothstep(-.25, .8, sin(4. * p.x - 2.8 * p.y + seed * 1.7 + 2. * t));
    vec3 color = mix(vec3(.33, .64, 1.), vec3(.36, .91, .84), mint);
    color = mix(color, vec3(.71, .55, .98), .8 * lilac);
    color = mix(color, vec3(.91, .99, 1.), .42 * ridge);

    // Round each individual ribbon in CSS pixels, even on high-density screens.
    float radius = min(loading > .5 ? rounding : 12., rowSize.y * .5);
    vec2 edges = abs((uv - .5) * rowSize) - rowSize * .5 + radius;
    float distanceToEdge = length(max(edges, 0.)) + min(max(edges.x, edges.y), 0.) - radius;
    float mask = 1. - smoothstep(-1., 0., distanceToEdge);
    float envelope = smoothstep(0., .10, t) * (1. - smoothstep(.57, 1., t));
    float ribbon = mask * envelope * (plume * .39 + ridge * .10) * (1. + selecting * .25);
    // The page-colored veil and the ribbon follow the very same curved edge.
    float veil = (1. - selecting) * (1. - smoothstep(-.075, .075, offset));
    float paper = veil * (1. - ribbon);
    vec3 underneath = vec3(1.);
    if (loading > .5) {
      paper *= mask;
      float line = mod(uv.y * rowSize.y, 26.);
      float bar = smoothstep(4., 6., line) * (1. - smoothstep(17., 19., line));
      underneath = mix(underneath, vec3(.949, .957, .965), loading > 1.5 ? 1. : bar);
    }
    gl_FragColor = vec4(color * ribbon + underneath * paper, ribbon + paper);
  }
`);if(i&&a&&(n.attachShader(r,i),n.attachShader(r,a),n.linkProgram(r),n.detachShader(r,i),n.detachShader(r,a)),n.deleteShader(i),n.deleteShader(a),!n.getProgramParameter(r,n.LINK_STATUS))return n.deleteProgram(r),null;let o=n.createBuffer();if(!o)return n.deleteProgram(r),null;n.useProgram(r),n.bindBuffer(n.ARRAY_BUFFER,o),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),n.STATIC_DRAW);let s=n.getAttribLocation(r,`corner`);return n.enableVertexAttribArray(s),n.vertexAttribPointer(s,2,n.FLOAT,!1,0,0),{gl:n,progress:n.getUniformLocation(r,`progress`),seed:n.getUniformLocation(r,`seed`),selecting:n.getUniformLocation(r,`selecting`),rowSize:n.getUniformLocation(r,`rowSize`),loading:n.getUniformLocation(r,`loading`),rounding:n.getUniformLocation(r,`rounding`),dispose(){n.useProgram(null),n.disableVertexAttribArray(s),n.deleteBuffer(o),n.deleteProgram(r)}}}function n(e){let n=matchMedia(`(prefers-reduced-motion: reduce)`),r=e.parentElement,i,a=0,o=!1;function s(){cancelAnimationFrame(a),a=0,i&&i.gl.clear(i.gl.COLOR_BUFFER_BIT)}function c(c,l=`enter`){if(s(),o||n.matches||document.hidden||!c.length||(i===void 0&&(i=t(e)),!i))return;e.dataset.mesh=`webgl`;let{gl:u,progress:d,seed:f,selecting:p,rowSize:m}=i,h=l===`select`?225:Number(getComputedStyle(r).getPropertyValue(`--row-duration-ms`))||640,g=c.map((e,t)=>{if(l===`select`)return 0;let n=parseFloat(e.style.getPropertyValue(`--row-delay`));return Number.isFinite(n)?n:t*85}),_=h+Math.max(...g),v=performance.now();u.uniform1f(p,+(l===`select`));function y(t){let n=Math.max(0,t-v);if(n>=_)return s();let i=r.getBoundingClientRect(),o=Math.max(0,i.top),l=Math.ceil(Math.min(innerHeight,i.bottom)-o);if(l<=0||!i.width){a=requestAnimationFrame(y);return}let p=`${o-i.top}px`,b=`${l}px`;e.style.top!==p&&(e.style.top=p),e.style.height!==b&&(e.style.height=b);let x=Math.min(window.devicePixelRatio||1,1.5),S=Math.max(1,Math.round(i.width*x)),C=Math.max(1,Math.round(l*x)),w=S/i.width,T=C/l;e.width!==S&&(e.width=S),e.height!==C&&(e.height=C),u.clear(u.COLOR_BUFFER_BIT),c.forEach((e,t)=>{let r=Math.max(0,(n-g[t])/h);if(r>=1)return;let a=e.getBoundingClientRect();!a.width||!a.height||a.bottom<=o||a.top>=o+l||(u.viewport(Math.round((a.left-i.left)*w),Math.round((o+l-a.bottom)*T),Math.round(a.width*w),Math.round(a.height*T)),u.uniform1f(d,r),u.uniform1f(f,t%13*1.37),u.uniform2f(m,a.width,a.height),u.drawArrays(u.TRIANGLE_STRIP,0,4))}),a=requestAnimationFrame(y)}y(v)}function l(t){t.preventDefault(),i=null,s(),delete e.dataset.mesh}function u(){i=void 0}function d(){document.hidden&&s()}return e.addEventListener(`webglcontextlost`,l),e.addEventListener(`webglcontextrestored`,u),n.addEventListener(`change`,s),document.addEventListener(`visibilitychange`,d),{play:c,stop:s,destroy(){o=!0,s(),e.removeEventListener(`webglcontextlost`,l),e.removeEventListener(`webglcontextrestored`,u),n.removeEventListener(`change`,s),document.removeEventListener(`visibilitychange`,d),i?.dispose(),i=null,delete e.dataset.mesh}}}export{n,t};