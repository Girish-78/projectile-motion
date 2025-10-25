// Projectile Motion Interactive Simulation (Final Refined Version)
// By GPT-5 based on Physics Guru specifications
// Units: SI (m, s)

let vSlider, thetaSlider, towerSlider;
let playButton, pauseButton, resetButton;

const g = 9.81;
let v0 = 25, thetaDeg = 45, towerHeight = 5;
let running = false, t = 0, dt = 1 / 60;
let traj = [], selectedIndex = -1;

let stat_T = 0, stat_H = 0, stat_R = 0;
let PIXELS_PER_METER = 10;

let origin = { x: 150, y: 0 };
let groundY, groundHeight = 40;
let projColor, trajColor, groundColor, axisColor, towerColor;
let projPos = { x: 0, y: 0 };

function setup() {
  createCanvas(windowWidth * 0.98, windowHeight * 0.75);
  groundY = height - groundHeight;
  textFont("Arial");

  projColor = color(255, 50, 50);
  trajColor = color(80, 220, 200);
  groundColor = color(30, 150, 30);
  axisColor = color(255, 230, 80);
  towerColor = color(100, 150, 255, 230);

  createUI();
  updateOrigin();
  resetSimulation();
}

function windowResized() {
  resizeCanvas(windowWidth * 0.98, windowHeight * 0.75);
  groundY = height - groundHeight;
  updateOrigin();
}

function createUI() {
  createDiv("Initial Velocity (u)").style("color:white;font-size:13px;");
  vSlider = createSlider(1, 50, v0, 0.5).style("width", "220px");
  createVelocityBox();

  createDiv("Angle of Projection (θ)").style("color:white;font-size:13px;margin-top:6px;");
  thetaSlider = createSlider(0, 90, thetaDeg, 0.5).style("width", "220px");
  createAngleBox();

  createDiv("Tower Height (m)").style("color:white;font-size:13px;margin-top:6px;");
  towerSlider = createSlider(0, 40, towerHeight, 0.5).style("width", "220px");

  playButton = createButton("Play");
  pauseButton = createButton("Pause");
  resetButton = createButton("Reset");

  playButton.mousePressed(() => (running = true));
  pauseButton.mousePressed(() => (running = false));
  resetButton.mousePressed(() => resetSimulation());

  let btns = createDiv("");
  btns.child(playButton);
  btns.child(pauseButton);
  btns.child(resetButton);
  btns.style("margin-top", "10px");
  playButton.style("margin-right", "8px");
  pauseButton.style("margin-right", "8px");

  document.body.style.display = "flex";
  document.body.style.flexDirection = "column";
  document.body.style.alignItems = "center";
  document.body.style.background = "#001122";
}

function createVelocityBox() {
  let box = createDiv("");
  box.id("velBox");
  box.style("color:yellow;font-size:13px;margin-top:3px;");
}
function createAngleBox() {
  let box = createDiv("");
  box.id("angBox");
  box.style("color:yellow;font-size:13px;margin-top:3px;");
}

function updateOrigin() {
  origin.y = groundY - towerHeight * PIXELS_PER_METER;
}

function resetSimulation() {
  v0 = vSlider.value();
  thetaDeg = thetaSlider.value();
  towerHeight = towerSlider.value();
  t = 0;
  running = false;
  traj = [];
  selectedIndex = -1;
  updateOrigin();
  computeStatics();
}

function computeStatics() {
  let θ = radians(thetaDeg);
  let vy0 = v0 * sin(θ);
  let vx0 = v0 * cos(θ);
  let h0 = towerHeight;

  let disc = vy0 * vy0 + 2 * g * h0;
  let T = (vy0 + sqrt(disc)) / g;
  let H = h0 + (vy0 * vy0) / (2 * g);
  let R = vx0 * T;

  stat_T = T;
  stat_H = H;
  stat_R = R;
}

function draw() {
  background(20, 35, 70);
  fill(groundColor);
  noStroke();
  rect(0, groundY, width, height - groundY);

  drawAxes();
  updateOrigin();

  towerHeight = towerSlider.value();
  origin.y = groundY - towerHeight * PIXELS_PER_METER;
  drawTower();

  v0 = vSlider.value();
  thetaDeg = thetaSlider.value();
  select("#velBox").html("u = " + format(v0, 2) + " m/s");
  select("#angBox").html("θ = " + format(thetaDeg, 2) + "°");

  computeStatics();

  let θ = radians(thetaDeg);
  let vx0 = v0 * cos(θ);
  let vy0 = v0 * sin(θ);
  let h0 = towerHeight;

  if (running) {
    let x = vx0 * t;
    let y = h0 + vy0 * t - 0.5 * g * t * t;
    if (y < 0) {
      y = 0;
      running = false; // stop when projectile hits ground
    }
    let vx = vx0;
    let vy = vy0 - g * t;
    traj.push({ t, x, y, vx, vy });
    t += dt;
  }

  drawTrajectory();
  projPos = getProjectilePixel();
  drawProjectile(projPos);

  drawInitialVelocityArrow(origin, θ);
  drawTopLeftBoxes();
  drawTopRightBoxes();
}

function drawAxes() {
  stroke(axisColor);
  strokeWeight(2);
  drawingContext.setLineDash([6, 6]);
  // x-axis
  line(origin.x, origin.y, width - 50, origin.y);
  triangle(width - 50, origin.y, width - 60, origin.y - 5, width - 60, origin.y + 5);
  // y-axis
  line(origin.x, origin.y, origin.x, 40);
  triangle(origin.x, 40, origin.x - 5, 50, origin.x + 5, 50);
  drawingContext.setLineDash([]);
}

function drawTower() {
  let towerHpx = towerHeight * PIXELS_PER_METER;
  fill(towerColor);
  stroke(80, 100, 200);
  rect(origin.x - 20, groundY - towerHpx, 40, towerHpx);
}

function drawTrajectory() {
  if (traj.length < 1) return;
  noFill();
  stroke(trajColor);
  strokeWeight(2);
  for (let i = 0; i < traj.length; i++) {
    let px = origin.x + traj[i].x * PIXELS_PER_METER;
    let py = groundY - traj[i].y * PIXELS_PER_METER;
    point(px, py);
  }
}

function getProjectilePixel() {
  if (traj.length === 0) return { x: origin.x, y: origin.y };
  let p = traj[traj.length - 1];
  return { x: origin.x + p.x * PIXELS_PER_METER, y: groundY - p.y * PIXELS_PER_METER };
}

function drawProjectile(p) {
  fill(projColor);
  noStroke();
  ellipse(p.x, p.y, 14, 14);
}

function drawInitialVelocityArrow(p, θ) {
  let len = 50; // short arrow
  let dx = len * cos(θ);
  let dy = -len * sin(θ);
  stroke(255, 200, 50);
  strokeWeight(3);
  line(p.x, p.y, p.x + dx, p.y + dy);
  fill(255, 200, 50);
  triangle(p.x + dx, p.y + dy, p.x + dx - 10, p.y + dy - 5, p.x + dx - 10, p.y + dy + 5);
}

function drawTopLeftBoxes() {
  // Always visible
  fill(30, 30, 40, 210);
  stroke(200);
  let boxW = 200,
    boxH = 40;
  let x = 15,
    y = 15;
  rect(x, y, boxW, boxH, 8);
  rect(x, y + boxH + 6, boxW, boxH, 8);
  rect(x, y + 2 * (boxH + 6), boxW, boxH, 8);
  noStroke();
  fill(255);
  textSize(13);
  textAlign(LEFT, CENTER);
  text("Maximum Height (H): " + format(stat_H, 2) + " m", x + 10, y + boxH / 2);
  text("Range (R): " + format(stat_R, 2) + " m", x + 10, y + boxH * 1.5 + 6);
  text("Time of Flight (T): " + format(stat_T, 2) + " s", x + 10, y + boxH * 2.5 + 12);
}

function mousePressed() {
  selectedIndex = -1;
  for (let i = 0; i < traj.length; i++) {
    let px = origin.x + traj[i].x * PIXELS_PER_METER;
    let py = groundY - traj[i].y * PIXELS_PER_METER;
    if (dist(mouseX, mouseY, px, py) < 8) {
      selectedIndex = i;
      break;
    }
  }
}

function drawTopRightBoxes() {
  let boxW = 230,
    boxH = 50;
  let x = width - boxW - 20,
    y = 20;
  fill(30, 30, 40, 200);
  noStroke();
  rect(x - 8, y - 8, boxW + 16, 3 * (boxH + 10) + 16, 10);

  if (selectedIndex >= 0 && selectedIndex < traj.length) {
    let p = traj[selectedIndex];
    fill(40, 40, 60, 230);
    stroke(180);
    rect(x, y, boxW, boxH, 8);
    rect(x, y + boxH + 10, boxW, boxH, 8);
    rect(x, y + 2 * (boxH + 10), boxW, boxH, 8);
    noStroke();
    fill(255);
    textSize(13);
    text("Position (x, y): " + format(p.x, 2) + ", " + format(p.y, 2) + " m", x + 10, y + 28);
    text("Height (h): " + format(p.y, 2) + " m", x + 10, y + boxH + 38);
    let v = sqrt(p.vx * p.vx + p.vy * p.vy);
    text("Velocity (v): " + format(v, 2) + " m/s", x + 10, y + 2 * (boxH + 10) + 28);
  } else {
    fill(200);
    noStroke();
    textSize(12);
    textAlign(CENTER, CENTER);
    text("Click a point on trajectory", x + boxW / 2, y + (3 * (boxH + 10)) / 2);
  }
}

function sqrt(x) {
  return Math.sqrt(x);
}
function format(num, decimals = 2) {
  return num.toFixed(decimals);
}
