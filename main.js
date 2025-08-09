import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Sky blue background
scene.fog = new THREE.Fog(0x87ceeb, 0, 100);

// Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.y = 10;

// Renderer
const canvas = document.querySelector('#c');
const renderer = new THREE.WebGLRenderer({ antialias: true, canvas });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // For softer shadows

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(-10, 20, 5);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 500;
directionalLight.shadow.camera.left = -50;
directionalLight.shadow.camera.right = 50;
directionalLight.shadow.camera.top = 50;
directionalLight.shadow.camera.bottom = -50;
scene.add(directionalLight);

// Floor
const floorGeometry = new THREE.PlaneGeometry(200, 200);
const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 }); // Forest green
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Objects in the scene (cubes)
const objects = [];
const boxGeometry = new THREE.BoxGeometry(5, 5, 5);
for (let i = 0; i < 20; i++) {
    const boxMaterial = new THREE.MeshStandardMaterial({
        color: Math.random() * 0xffffff,
        roughness: 0.7,
        metalness: 0.3
    });
    const box = new THREE.Mesh(boxGeometry, boxMaterial);
    box.position.set(
        Math.random() * 100 - 50,
        2.5,
        Math.random() * 100 - 50
    );
    box.castShadow = true;
    box.receiveShadow = true;
    scene.add(box);
    objects.push(box);
}

// Pointer Lock Controls
const controls = new PointerLockControls(camera, document.body);
const blocker = document.getElementById('blocker');
const instructions = document.getElementById('instructions');

instructions.addEventListener('click', function () {
    controls.lock();
});

controls.addEventListener('lock', function () {
    instructions.style.display = 'none';
    blocker.style.display = 'none';
});

controls.addEventListener('unlock', function () {
    blocker.style.display = 'block';
    instructions.style.display = '';
});

scene.add(controls.getObject());

// Keyboard controls state
const keyboard = {};
document.addEventListener('keydown', (event) => {
    keyboard[event.code] = true;
});
document.addEventListener('keyup', (event) => {
    keyboard[event.code] = false;
});

// Movement variables
const moveSpeed = 0.2;
const jumpHeight = 8.0;
const gravity = -0.2;
let velocity = new THREE.Vector3();
let onGround = false;

// Animation loop
let lastTime = performance.now();

function animate() {
    const time = performance.now();
    const delta = (time - lastTime) / 1000; // time in seconds

    if (controls.isLocked === true) {
        // Reset velocity on X and Z axes
        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;

        // Apply gravity
        velocity.y += gravity * 10.0 * delta;

        // Keyboard movement
        if (keyboard['KeyW'] || keyboard['ArrowUp']) {
            velocity.z -= moveSpeed * 50.0 * delta;
        }
        if (keyboard['KeyS'] || keyboard['ArrowDown']) {
            velocity.z += moveSpeed * 50.0 * delta;
        }
        if (keyboard['KeyA'] || keyboard['ArrowLeft']) {
            velocity.x -= moveSpeed * 50.0 * delta;
        }
        if (keyboard['KeyD'] || keyboard['ArrowRight']) {
            velocity.x += moveSpeed * 50.0 * delta;
        }

        // Apply movement
        controls.moveRight(velocity.x * delta);
        controls.moveForward(velocity.z * delta);
        controls.getObject().position.y += velocity.y * delta;

        // Ground check and jump
        if (controls.getObject().position.y < 10) {
            velocity.y = 0;
            controls.getObject().position.y = 10;
            onGround = true;
        } else {
            onGround = false;
        }

        if (onGround && keyboard['Space']) {
            velocity.y = jumpHeight;
        }
    }

    lastTime = time;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
