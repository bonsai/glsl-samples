// Ray tracing shaders
import { commonLib, sdfCommon } from './common.js';

export const basicRT = {
  name: 'Basic Ray Tracing',
  desc: 'Basic ray tracing with sphere intersection',
  fs: commonLib + sdfCommon + `
Hit intersectSphere(vec3 ro, vec3 rd, vec3 center, float radius, Material mat, int id) {
  vec3 oc = ro - center;
  float b = dot(oc, rd);
  float c = dot(oc, oc) - radius * radius;
  float h = b * b - c;
  if (h < 0.0) return miss();
  h = -b - sqrt(h);
  Hit hit;
  hit.t = h;
  hit.position = ro + rd * h;
  hit.normal = normalize(hit.position - center);
  hit.material = mat;
  hit.objectId = id;
  return hit;
}

Hit trace(vec3 ro, vec3 rd) {
  Hit closest = miss();
  
  Material floorMat;
  floorMat.albedo = vec3(0.8);
  floorMat.roughness = 0.9;
  floorMat.metallic = 0.0;
  floorMat.emission = 0.0;
  floorMat.ior = 1.0;
  
  Material sphere1Mat;
  sphere1Mat.albedo = vec3(0.8, 0.2, 0.2);
  sphere1Mat.roughness = 0.3;
  sphere1Mat.metallic = 0.0;
  sphere1Mat.emission = 0.0;
  sphere1Mat.ior = 1.0;
  
  Material sphere2Mat;
  sphere2Mat.albedo = vec3(0.2, 0.2, 0.8);
  sphere2Mat.roughness = 0.1;
  sphere2Mat.metallic = 0.9;
  sphere2Mat.emission = 0.0;
  sphere2Mat.ior = 1.0;
  
  float floorT = sdPlane(ro + vec3(0.0, 1.0, 0.0), 0.0);
  if (floorT > 0.0 && floorT < closest.t) {
    closest.t = floorT;
    closest.position = ro + rd * floorT;
    closest.normal = vec3(0.0, 1.0, 0.0);
    closest.material = floorMat;
    closest.objectId = 0;
  }
  
  Hit s1 = intersectSphere(ro, rd, vec3(-1.0, 0.0, 0.0), 1.0, sphere1Mat, 1);
  if (s1.t < closest.t) closest = s1;
  
  Hit s2 = intersectSphere(ro, rd, vec3(1.0, 0.0, 0.0), 1.0, sphere2Mat, 2);
  if (s2.t < closest.t) closest = s2;
  
  return closest;
}

vec3 shade(Hit hit, vec3 rd) {
  if (hit.t >= MAX_DIST) return vec3(0.05, 0.05, 0.1);
  
  vec3 lightDir = normalize(vec3(1.0, 2.0, 1.0));
  float diff = max(dot(hit.normal, lightDir), 0.0);
  vec3 viewDir = -rd;
  vec3 halfDir = normalize(lightDir + viewDir);
  float spec = pow(max(dot(hit.normal, halfDir), 0.0), 32.0);
  
  vec3 ambient = hit.material.albedo * 0.1;
  vec3 diffuse = hit.material.albedo * diff * 0.8;
  vec3 specular = vec3(1.0) * spec * (1.0 - hit.material.roughness);
  
  return ambient + diffuse + specular;
}

void main() {
  vec2 uv = aspectCorrect(v_uv, u_resolution);
  vec3 ro = vec3(0.0, 2.0, 5.0);
  vec3 rd = normalize(vec3(uv, -1.5));
  
  Hit hit = trace(ro, rd);
  vec3 col = shade(hit, rd);
  
  gl_FragColor = vec4(col, 1.0);
}`
};

export const pathTracing = {
  name: 'Path Tracing',
  desc: 'Unbiased path tracing with multiple bounces',
  fs: commonLib + sdfCommon + `
Hit traceScene(vec3 ro, vec3 rd) {
  Hit closest = miss();
  
  Material floorMat;
  floorMat.albedo = vec3(0.8);
  floorMat.roughness = 0.9;
  floorMat.metallic = 0.0;
  floorMat.emission = 0.0;
  floorMat.ior = 1.0;
  
  Material sphere1Mat;
  sphere1Mat.albedo = vec3(0.8, 0.2, 0.2);
  sphere1Mat.roughness = 0.3;
  sphere1Mat.metallic = 0.0;
  sphere1Mat.emission = 0.0;
  sphere1Mat.ior = 1.0;
  
  Material sphere2Mat;
  sphere2Mat.albedo = vec3(0.2, 0.8, 0.2);
  sphere2Mat.roughness = 0.1;
  sphere2Mat.metallic = 0.9;
  sphere2Mat.emission = 0.0;
  sphere2Mat.ior = 1.0;
  
  Material lightMat;
  lightMat.albedo = vec3(1.0);
  lightMat.roughness = 0.0;
  lightMat.metallic = 0.0;
  lightMat.emission = 5.0;
  lightMat.ior = 1.0;
  
  float floorT = sdPlane(ro + vec3(0.0, 1.0, 0.0), 0.0);
  if (floorT > 0.0 && floorT < closest.t) {
    closest.t = floorT;
    closest.position = ro + rd * floorT;
    closest.normal = vec3(0.0, 1.0, 0.0);
    closest.material = floorMat;
    closest.objectId = 0;
  }
  
  Hit s1 = intersectSphere(ro, rd, vec3(-1.5, 0.0, 0.0), 1.0, sphere1Mat, 1);
  if (s1.t < closest.t) closest = s1;
  
  Hit s2 = intersectSphere(ro, rd, vec3(1.5, 0.0, 0.0), 1.0, sphere2Mat, 2);
  if (s2.t < closest.t) closest = s2;
  
  Hit light = intersectSphere(ro, rd, vec3(0.0, 3.0, 0.0), 0.5, lightMat, 3);
  if (light.t < closest.t) closest = light;
  
  return closest;
}

vec3 pathTrace(vec3 ro, vec3 rd) {
  vec3 throughput = vec3(1.0);
  vec3 emission = vec3(0.0);
  
  for (int bounce = 0; bounce < 8; bounce++) {
    Hit hit = traceScene(ro, rd);
    
    if (hit.t >= MAX_DIST) {
      emission += throughput * vec3(0.05, 0.05, 0.1);
      break;
    }
    
    emission += throughput * hit.material.albedo * hit.material.emission;
    
    vec3 newDir;
    if (hit.material.roughness > 0.5) {
      newDir = normalize(hit.normal + randomDirection(gl_FragCoord.xy + float(bounce) * 100.0));
    } else {
      vec3 reflected = reflect(rd, hit.normal);
      newDir = normalize(reflected + hit.material.roughness * randomDirection(gl_FragCoord.xy + float(bounce) * 100.0));
    }
    
    throughput *= hit.material.albedo;
    ro = hit.position + hit.normal * 0.01;
    rd = newDir;
  }
  
  return emission;
}

void main() {
  vec2 uv = aspectCorrect(v_uv, u_resolution);
  vec3 ro = vec3(0.0, 2.0, 5.0);
  vec3 rd = normalize(vec3(uv, -1.5));
  
  vec3 col = pathTrace(ro, rd);
  
  col = col / (col + vec3(1.0));
  col = pow(col, vec3(1.0/2.2));
  
  gl_FragColor = vec4(col, 1.0);
}`
};

export const glass = {
  name: 'Glass',
  desc: 'Glass material with refraction and Fresnel',
  fs: commonLib + sdfCommon + `
float schlick(float cosine, float ior) {
  float r0 = (1.0 - ior) / (1.0 + ior);
  r0 = r0 * r0;
  return r0 + (1.0 - r0) * pow(1.0 - cosine, 5.0);
}

Hit traceScene(vec3 ro, vec3 rd) {
  Hit closest = miss();
  
  Material floorMat;
  floorMat.albedo = vec3(0.8);
  floorMat.roughness = 0.9;
  floorMat.metallic = 0.0;
  floorMat.emission = 0.0;
  floorMat.ior = 1.0;
  
  Material glassMat;
  glassMat.albedo = vec3(0.95);
  glassMat.roughness = 0.0;
  glassMat.metallic = 0.0;
  glassMat.emission = 0.0;
  glassMat.ior = 1.5;
  
  float floorT = sdPlane(ro + vec3(0.0, 1.0, 0.0), 0.0);
  if (floorT > 0.0 && floorT < closest.t) {
    closest.t = floorT;
    closest.position = ro + rd * floorT;
    closest.normal = vec3(0.0, 1.0, 0.0);
    closest.material = floorMat;
    closest.objectId = 0;
  }
  
  Hit s1 = intersectSphere(ro, rd, vec3(0.0, 0.0, 0.0), 1.0, glassMat, 1);
  if (s1.t < closest.t) closest = s1;
  
  return closest;
}

vec3 tracePath(vec3 ro, vec3 rd) {
  vec3 throughput = vec3(1.0);
  vec3 emission = vec3(0.0);
  
  for (int bounce = 0; bounce < 8; bounce++) {
    Hit hit = traceScene(ro, rd);
    
    if (hit.t >= MAX_DIST) {
      emission += throughput * vec3(0.1, 0.1, 0.2);
      break;
    }
    
    if (hit.material.ior > 1.0) {
      float cosTheta = dot(-rd, hit.normal);
      float kr = schlick(cosTheta, hit.material.ior);
      
      if (hash(gl_FragCoord.xy + float(bounce) * 73.0) < kr) {
        rd = reflect(rd, hit.normal);
      } else {
        vec3 outwardNormal;
        float eta;
        if (cosTheta > 0.0) {
          outwardNormal = -hit.normal;
          eta = 1.0 / hit.material.ior;
        } else {
          outwardNormal = hit.normal;
          eta = hit.material.ior;
        }
        rd = refract(rd, outwardNormal, eta);
        if (length(rd) < 0.001) rd = reflect(rd, hit.normal);
      }
      ro = hit.position + rd * 0.01;
    } else {
      vec3 newDir = normalize(hit.normal + randomDirection(gl_FragCoord.xy + float(bounce) * 100.0));
      throughput *= hit.material.albedo;
      ro = hit.position + hit.normal * 0.01;
      rd = newDir;
    }
  }
  
  return emission;
}

void main() {
  vec2 uv = aspectCorrect(v_uv, u_resolution);
  vec3 ro = vec3(0.0, 2.0, 5.0);
  vec3 rd = normalize(vec3(uv, -1.5));
  
  vec3 col = tracePath(ro, rd);
  col = col / (col + vec3(1.0));
  col = pow(col, vec3(1.0/2.2));
  
  gl_FragColor = vec4(col, 1.0);
}`
};
