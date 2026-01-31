

// {
let widthBox = 1087;
let heightBox = 761;

let x0 = 257;   // 263 257.999 starting x (scaled from 0.2)
let y0 = 0;    // starting y (scaled from 0.25)
let vx0 = 0.43;
let vy0 = 1-vx0;
let maxCollisions = 99999;

let eps = 1e-9;

let p, v;
let vertices = [];
let mirrors = [];
let mirrorType = [];

// camera control
let scaleFactor = 1.0;
let minZoom = 1;
let maxZoom = 10000.0;
let offsetX = 0;
let offsetY = 0;
let dragging = false;
let lastMouseX, lastMouseY;
// }
function setup() {
  createCanvas(widthBox, heightBox);
  frameRate(99999);
  // walls
  mirrors.push([createVector(0,0), createVector(widthBox,0)]);
  mirrors.push([createVector(widthBox,0), createVector(widthBox,heightBox)]);
  mirrors.push([createVector(widthBox,heightBox), createVector(0,heightBox)]);
  mirrors.push([createVector(0,heightBox), createVector(0,0)]);
  for (let i=0; i<4; i++) mirrorType.push("wall");

  // initial position and velocity
  p = createVector(x0, y0);
  v = createVector(vx0, vy0).normalize();
  vertices.push(p.copy());
}

function draw() {
  background(50);

  push();
  // camera transform
  translate(width/2 + offsetX, height/2 + offsetY);
  scale(scaleFactor);
  translate(-width/2, -height/2);

  // box
  noFill();
  stroke(0);
  strokeWeight(1/scaleFactor);
  rect(0,0,widthBox,heightBox);

  // draw path
  stroke(255);
  strokeWeight(1/scaleFactor);
  noFill();
  beginShape();
  for (let pt of vertices) {
    vertex(pt.x, pt.y);
  }
  endShape();

  // draw current point
  fill(255,0,0,100);
  noStroke();
  ellipse(p.x, p.y, 20/scaleFactor, 20/scaleFactor);

  pop();

  if (vertices.length < maxCollisions) {
      stepSimulation();
    // }
  }
}

// step the billiard one bounce
function stepSimulation() {
  let bestT = null;
  let bestIdx = null;
  for (let i=0; i<mirrors.length; i++) {
    let t = rayIntersect(p, v, mirrors[i][0], mirrors[i][1]);
    if (t !== null){ 
      if (bestT === null || t <= bestT) {
        bestT = t;
        bestIdx = [i];
      }else if(t === bestT){
          bestIdx.push(i);
        }
    }
  }
  if (bestT === null) return;

  let pNext = p.copy().add(p5.Vector.mult(v, bestT));
  if (p5.Vector.dist(pNext, p) > 1e-2) {
    mirrors.push([p.copy(), pNext.copy()]);
    mirrorType.push("path");
  }
  vertices.push(pNext.copy());
  for (let q = 0; q < bestIdx.length; q++) {
  let idx = bestIdx[q];
  let a = mirrors[idx][0];
  let b = mirrors[idx][1];

  if (mirrorType[idx] === "wall") {
    v = reflectSpecular(v, a, b);
  } else {
    v = reflectPerpendicular(v, a, b);
  }
}
  v.normalize();
  p = pNext;
}

function reflectSpecular(v, a, b) {
  let t = p5.Vector.sub(b,a).normalize();
  let dot = v.dot(t);
  return p5.Vector.sub(p5.Vector.mult(t,2*dot), v);
}

function reflectPerpendicular(v, a, b) {
  let seg = p5.Vector.sub(b,a);
  let perp = createVector(-seg.y, seg.x).normalize();
  let dot = v.dot(perp);
  return p5.Vector.sub(p5.Vector.mult(perp,2*dot), v);
}

function rayIntersect(p, v, a, b) {
  let r = v.copy();
  let s = p5.Vector.sub(b,a);
  let denom = r.x * s.y - r.y * s.x;
  if (abs(denom) < eps) return null;

  let qp = p5.Vector.sub(a,p);
  let t = (qp.x*s.y - qp.y*s.x) / denom;
  let u = (qp.x*r.y - qp.y*r.x) / denom;
  if (t > eps && u >= -eps && u <= 1+eps) {
    return t;
  }
  return null;
}

// mouse wheel zoom (mouse-centered)
function mouseWheel(event) {
  let zoomFactor = 1 - event.delta / 1000.0;
  let newScale = constrain(scaleFactor * zoomFactor, minZoom, maxZoom);

  // compute world coordinates under mouse before zoom
  let worldX = (mouseX - width/2 - offsetX) / scaleFactor + width/2;
  let worldY = (mouseY - height/2 - offsetY) / scaleFactor + height/2;

  // update scale
  scaleFactor = newScale;

  // compute new offset so that world point under cursor stays fixed
  offsetX = mouseX - (worldX - width/2) * scaleFactor - width/2;
  offsetY = mouseY - (worldY - height/2) * scaleFactor - height/2;

  return false;
}

// mouse drag panning
function mousePressed() {
  dragging = true;
  lastMouseX = mouseX;
  lastMouseY = mouseY;
}

function mouseReleased() {
  dragging = false;
}
function keyPressed() {
   v = createVector(p.x, p.y).normalize();
  p.x = lerp(p.x,544,0.00001);
  p.y = lerp(p.y, 380,0.00001);
  let bestT = null;
  let bestIdx = null;
  for (let i=0; i<mirrors.length; i++) {
    let t = rayIntersect(p, v, mirrors[i][0], mirrors[i][1]);
    if (t !== null){ 
      if (bestT === null || t <= bestT) {
        bestT = t;
        bestIdx = [i];
      }else if(t === bestT){
          bestIdx.push(i);
        }
    }
  }
  if (bestT === null) return;

  let pNext = p.copy().add(p5.Vector.mult(v, bestT));
  if (p5.Vector.dist(pNext, p) > 1e-2) {
    mirrors.push([p.copy(), pNext.copy()]);
    mirrorType.push("path");
  }
  vertices.push(pNext.copy());
  for (let q = 0; q < bestIdx.length; q++) {
  let idx = bestIdx[q];
  let a = mirrors[idx][0];
  let b = mirrors[idx][1];

  if (mirrorType[idx] === "wall") {
    v = reflectSpecular(v, a, b);
  } else {
    v = reflectPerpendicular(v, a, b);
  }
}
  v.normalize();
  p = pNext;
}
function mouseDragged() {
  if (dragging) {
    offsetX += (mouseX - lastMouseX);
    offsetY += (mouseY - lastMouseY);
    lastMouseX = mouseX;
    lastMouseY = mouseY;
  }
}

