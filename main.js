import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

let scene, camera, renderer, particles;
const particleCount = 75000; 
let currentMode = "abstrak";
const videoElement = document.getElementById('webcam');

const targets = {
    fauzan: new Float32Array(particleCount * 3),
    saturnus: new Float32Array(particleCount * 3),
    naula: new Float32Array(particleCount * 3),
    ily: new Float32Array(particleCount * 3),
    burung: new Float32Array(particleCount * 3),
    abstrak: new Float32Array(particleCount * 3)
};

async function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 13;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.body.appendChild(renderer.domElement);

    const loader = new FontLoader();
    loader.load('https://threejs.org/examples/fonts/helvetiker_bold.typeface.json', (font) => {
        setupPositions(font);
        createParticles();
        setupAI(); 
        animate();
        document.getElementById('status').innerText = "SIAP - GUNAKAN TANGAN";
    }, undefined, (err) => {
        console.error("Gagal memuat font:", err);
        document.getElementById('status').innerText = "ERROR FONT";
    });
}

function setupPositions(font) {
    const sampleMesh = (geometry, targetArray, startIdx = 0, count = particleCount) => {
        const mesh = new THREE.Mesh(geometry);
        const sampler = new MeshSurfaceSampler(mesh).build();
        const tempPosition = new THREE.Vector3();
        for (let i = startIdx; i < startIdx + count; i++) {
            sampler.sample(tempPosition);
            targetArray[i * 3] = tempPosition.x;
            targetArray[i * 3 + 1] = tempPosition.y;
            targetArray[i * 3 + 2] = tempPosition.z;
        }
    };

    // 1. ABSTRAK
    for (let i = 0; i < particleCount * 3; i++) {
        targets.abstrak[i] = (Math.random() - 0.5) * 40;
    }

    // 2. FAUZAN M.A RIZKI
    const fauzanGeo = new TextGeometry('FAUZAN M.A RIZKI', { font: font, size: 0.7, height: 0.2, curveSegments: 4 });
    fauzanGeo.center();
    sampleMesh(fauzanGeo, targets.fauzan);

    // 3. SATURNUS
    const sphereGeo = new THREE.SphereGeometry(3.5, 32, 32);
    sampleMesh(sphereGeo, targets.saturnus, 0, particleCount * 0.6);
    for (let i = Math.floor(particleCount * 0.6); i < particleCount; i++) {
        const r = 6.5 + Math.random() * 2, a = Math.random() * Math.PI * 2;
        targets.saturnus[i * 3] = Math.cos(a) * r;
        targets.saturnus[i * 3 + 1] = (Math.random() - 0.5) * 0.1;
        targets.saturnus[i * 3 + 2] = Math.sin(a) * r;
    }

    // 4. NAULA + LOVE
    const naulaTextGeo = new TextGeometry('NAULA', { font: font, size: 1.5, height: 0.1, curveSegments: 4 });
    naulaTextGeo.center();
    naulaTextGeo.translate(0, 2, 0);
    sampleMesh(naulaTextGeo, targets.naula, 0, particleCount * 0.5);
    for (let i = Math.floor(particleCount * 0.5); i < particleCount; i++) {
        const t = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.6;
        targets.naula[i * 3] = r * (16 * Math.pow(Math.sin(t), 3)) / 5;
        targets.naula[i * 3 + 1] = (r * (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) / 5) - 1.5;
        targets.naula[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }

    // 5. I LOVE YOU + LOVE
    const ilyTextGeo = new TextGeometry('I LOVE YOU', { font: font, size: 0.8, height: 0.1, curveSegments: 4 });
    ilyTextGeo.center();
    ilyTextGeo.translate(0, 3.5, 0);
    sampleMesh(ilyTextGeo, targets.ily, 0, particleCount * 0.4);
    for (let i = Math.floor(particleCount * 0.4); i < particleCount; i++) {
        const t = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.8;
        targets.ily[i * 3] = r * (16 * Math.pow(Math.sin(t), 3)) / 4;
        targets.ily[i * 3 + 1] = (r * (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) / 4) - 1;
        targets.ily[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }

    // 6. BURUNG DETAIL (GEOMETRI BARU)
    const birdShape = new THREE.Shape();
    // Paruh & Kepala
    birdShape.moveTo(-6, 0.5);
    birdShape.lineTo(-5, 1);
    birdShape.quadraticCurveTo(-4, 2, -3, 1); 
    // Sayap Atas
    birdShape.quadraticCurveTo(0, 6, 5, 4);
    birdShape.quadraticCurveTo(2, 2, 3, 0);
    // Sayap Bawah
    birdShape.quadraticCurveTo(2, -2, 5, -4);
    birdShape.quadraticCurveTo(0, -6, -3, -1);
    // Ekor
    birdShape.quadraticCurveTo(-4, -2, -6, -0.5);
    birdShape.closePath();

    const birdGeo = new THREE.ShapeGeometry(birdShape);
    birdGeo.center();
    // Memberikan sedikit ketebalan pada burung agar partikel tidak menumpuk di satu bidang tipis
    const extrudeSettings = { depth: 0.5, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2 };
    const birdVolumeGeo = new THREE.ExtrudeGeometry(birdShape, extrudeSettings);
    birdVolumeGeo.center();
    birdVolumeGeo.scale(1.2, 1.2, 1.2);
    
    sampleMesh(birdVolumeGeo, targets.burung);
}

function createParticles() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(targets.abstrak), 3));
    const mat = new THREE.PointsMaterial({ size: 0.02, color: 0x00ffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    particles = new THREE.Points(geo, mat);
    scene.add(particles);
}

function setupAI() {
    const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    hands.onResults((res) => {
        if (res.multiHandLandmarks && res.multiHandLandmarks.length > 0) {
            const lm = res.multiHandLandmarks[0];
            const up = [
                lm[8].y < lm[6].y,  // Telunjuk
                lm[12].y < lm[10].y, // Tengah
                lm[16].y < lm[14].y, // Manis
                lm[20].y < lm[18].y, // Kelingking
                lm[4].x > lm[3].x    // Jempol
            ];
            const count = up.filter(Boolean).length;

            if (up[0] && up[1] && count === 2) {
                setMode("burung", 0x00eeff); // Peace -> Burung Biru Terang
            } else if (up[0] && count === 1) {
                setMode("fauzan", 0x00ffcc);
            } else if (count === 0) {
                setMode("saturnus", 0xffaa00);
            } else if (up[0] && up[4] && up[3]) {
                setMode("ily", 0xff2255);
            } else if (Math.hypot(lm[4].x-lm[8].x, lm[4].y-lm[8].y) < 0.06) {
                setMode("naula", 0xff55ff);
            } else {
                setMode("abstrak", 0x00ffff);
            }
        }
    });

    const cameraInput = new window.Camera(videoElement, {
        onFrame: async () => { await hands.send({image: videoElement}); },
        width: 640, height: 480
    });
    cameraInput.start();
}

function setMode(mode, color) {
    if (currentMode === mode) return;
    currentMode = mode;
    particles.material.color.set(color);
    document.getElementById('status').innerText = mode.toUpperCase();
}

function animate() {
    requestAnimationFrame(animate);
    const pos = particles.geometry.attributes.position;
    const tgt = targets[currentMode];

    for (let i = 0; i < pos.array.length; i++) {
        pos.array[i] += (tgt[i] - pos.array[i]) * 0.1; 
    }
    pos.needsUpdate = true;

    if (["fauzan", "naula", "ily", "burung"].includes(currentMode)) {
        particles.rotation.y = 0;
        particles.rotation.x = 0;
    } else {
        particles.rotation.y += 0.005;
    }

    renderer.render(scene, camera);
}

init();