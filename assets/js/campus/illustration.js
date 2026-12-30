import * as T from "./three.module.min.js";

// Draw the miniature as a colour plate. The depth pass supplies the visible
// contours, so furniture, leaves and joints keep their lines as the view turns.
export function illustration(renderer) {
  const plate = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    colorSpace: T.SRGBColorSpace,
    samples: 0,
  });
  const sheet = new T.Scene();
  const orthographic = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const size = new T.Vector2();
  const shader = new T.ShaderMaterial({
    uniforms: {
      pigment: { value: plate.texture },
      heights: { value: plate.depthTexture },
      pixel: { value: new T.Vector2() },
      scale: { value: 1 },
      unit: { value: 1 },
      night: { value: 0 },
    },
    transparent: false,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 at;
      void main(){
        at=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D pigment;
      uniform sampler2D heights;
      uniform vec2 pixel;
      uniform float scale;
      uniform float unit;
      uniform float night;
      varying vec2 at;
      float grain(vec2 p) {
        vec3 a = fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));
        a += dot(a, a.yzx + 33.33);
        return fract((a.x + a.y)*a.z)-0.5;
      }
      float ridge(vec2 stepUV, float z) {
        float a=texture2D(heights,at-stepUV).r-z;
        float b=texture2D(heights,at+stepUV).r-z;
        return max(0.,a+b)*unit;
      }
      void main(){
        vec4 raw=texture2D(pigment,at);
        if(raw.a<0.001){ gl_FragColor=vec4(0.); return; }
        float z=texture2D(heights,at).r;
        vec2 p=gl_FragCoord.xy/scale;
        vec2 d=pixel*max(1.,0.61*scale);
        float contour=max(ridge(vec2(d.x,0.),z),ridge(vec2(0.,d.y),z));
        float line = smoothstep(1.85,5.5,contour);
        vec3 paper=vec3(0.995,0.975,0.932);
        vec3 ink=vec3(0.083,0.135,0.193);
        vec3 col=linearToOutputTexel(vec4(raw.rgb/max(raw.a,0.01),1.)).rgb;
        float tone=dot(col,vec3(.24,.60,.16));
        // Light, slightly uneven strokes appear mainly in the half tones.
        float fleck=grain(floor(p*1.25));
        float hatch=sin((p.x-p.y*0.81)*1.58+0.28*sin(p.x*.34)+fleck*.48);
        float coverage=smoothstep(.24,.9,hatch)*smoothstep(.23,.44,tone)*(1.-smoothstep(.54,.81,tone));
        vec3 plateColor=mix(paper, mix(vec3(tone),col,.86),.925);
        plateColor=mix(plateColor,ink,coverage*.165+line*.71);
        vec3 result=mix(plateColor,mix(col,vec3(.037,.071,.11),line*.6),night);
        result+=fleck*mix(.058,.037,night);
        gl_FragColor=vec4(result*raw.a,raw.a);
      }
    `,
  });
  sheet.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
  return (scene, camera, night = false) => {
    renderer.getDrawingBufferSize(size);
    plate.setSize(size.x, size.y);
    shader.uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    shader.uniforms.scale.value = renderer.getPixelRatio();
    shader.uniforms.unit.value = ((camera.far - camera.near) * size.x) / (camera.right - camera.left) / shader.uniforms.scale.value;
    shader.uniforms.night.value = Number(night);
    renderer.setRenderTarget(plate);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(sheet, orthographic);
  };
}
