
import * as THREE from "https://esm.sh/three@0.160.0";
import { OrbitControls } from "https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js";

// ======================================
// 1. INITIALISE 3D WORLD
// ======================================

const host = document.querySelector("#world");

if (!host) {
    throw new Error('Missing #world element in index.html');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x24172c);
scene.fog = new THREE.Fog(0x24172c, 25, 75);

const camera = new THREE.PerspectiveCamera(
    42,
    host.clientWidth / Math.max(host.clientHeight, 1),
    0.1,
    150
);

// Camera positioned to show the entire tree
camera.position.set(14, 12, 24);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
renderer.setSize(host.clientWidth, host.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

host.appendChild(renderer.domElement);

// ======================================
// 2. CAMERA CONTROLS
// ======================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 12;
controls.maxDistance = 32;
controls.minPolarAngle = Math.PI * 0.20;
controls.maxPolarAngle = Math.PI * 0.48;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.25;
controls.target.set(0, 5, 0);

// ======================================
// 3. LIGHTING
// ======================================

scene.add(
    new THREE.HemisphereLight(0xffd9e8, 0x263329, 2.0)
);

const moonLight = new THREE.DirectionalLight(0xffd3e4, 3.0);
moonLight.position.set(-8, 18, 10);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
scene.add(moonLight);

const warm = new THREE.PointLight(0xffa95e, 80, 25);
warm.position.set(2, 4, 5);
scene.add(warm);

// ======================================
// 4. MINECRAFT MATERIALS
// ======================================

const mats = {
    grass: new THREE.MeshStandardMaterial({ color: 0x526d42 }),
    dirt: new THREE.MeshStandardMaterial({ color: 0x49332e }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x39251f }),
    wood: new THREE.MeshStandardMaterial({ color: 0x674331 }),
    pink: new THREE.MeshStandardMaterial({ color: 0xd95c91 }),
    pink2: new THREE.MeshStandardMaterial({ color: 0xf18bb5 }),
    pink3: new THREE.MeshStandardMaterial({ color: 0xa84479 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x68616b }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4f7448 }),

    water: new THREE.MeshStandardMaterial({
        color: 0x356b78,
        metalness: 0.25,
        roughness: 0.18,
        transparent: true,
        opacity: 0.8
    }),

    lantern: new THREE.MeshStandardMaterial({
        color: 0xffc66e,
        emissive: 0xffa83d,
        emissiveIntensity: 2
    })
};

const cubeGeo = new THREE.BoxGeometry(1, 1, 1);

const world = new THREE.Group();
scene.add(world);

// ======================================
// 5. BLOCK CREATION
// ======================================

function block(x, y, z, mat, scale = 1, parent = world) {
    const mesh = new THREE.Mesh(cubeGeo, mat);

    mesh.position.set(x, y, z);
    mesh.scale.setScalar(scale);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);
    return mesh;
}

// ======================================
// 6. MINECRAFT GRASS LAND
// ======================================

function platform(x, z, width, depth) {
    for (let i = 0; i < width; i++) {
        for (let j = 0; j < depth; j++) {
            block(x + i - 0.5, -0.5, z + j - 0.5, mats.dirt);

            if (Math.random() > 0.12) {
                block(x + i - 0.5, 0.15, z + j - 0.5, mats.grass, 0.18);
            }
        }
    }
}

platform(0, 0, 26, 20);

// ======================================
// 7. BIG SAKURA TREE TRUNK
// ======================================

const trunkBlocks = [
    [0, 0], [0, 1], [0, 2], [0, 3],
    [0, 4], [0, 5], [0, 6], [0, 7],
    [0, 8], [0, 9], [0, 10],
    [-1, 5], [1, 6], [-1, 7],
    [1, 8], [2, 8], [-2, 8],
    [-2, 9], [2, 9], [0, 11]
];

trunkBlocks.forEach(([x, y]) => {
    block(x, y, 0, mats.trunk, 0.95);
});

// Main branches
for (let i = 0; i < 7; i++) {
    block(-i * 0.65, 6 + i * 0.45, 0, mats.wood, 0.85);
    block(1 + i * 0.65, 6 + i * 0.45, 0, mats.wood, 0.85);

    block(0, 7 + i * 0.35, -i * 0.5, mats.wood, 0.8);
    block(0, 7 + i * 0.35, i * 0.5, mats.wood, 0.8);
}

// Smaller branches
block(-3, 9, 0, mats.wood, 0.8);
block(3, 9, 0, mats.wood, 0.8);
block(-2, 10, 0, mats.wood, 0.8);
block(2, 10, 0, mats.wood, 0.8);

// ======================================
// 8. HUGE SAKURA CANOPY
// SMALL MINECRAFT LEAF BLOCKS
// ======================================

const canopy = new THREE.Group();
world.add(canopy);

// Wide rounded canopy made of tiny blocks
for (let x = -8; x <= 8; x++) {
    for (let y = 0; y <= 6; y++) {
        for (let z = -6; z <= 6; z++) {

            const distance =
                (x * x) / 70 +
                ((y - 2.5) * (y - 2.5)) / 17 +
                (z * z) / 40;

            if (distance < 1.12 && Math.random() > 0.13) {

                const colours = [
                    mats.pink,
                    mats.pink2,
                    mats.pink3
                ];

                const mat = colours[
                    Math.floor(Math.random() * colours.length)
                ];

                // Small leaf cubes
                const size = 0.28 + Math.random() * 0.17;

                const leaf = block(
                    x,
                    9 + y,
                    z,
                    mat,
                    size,
                    canopy
                );

                leaf.position.x += (Math.random() - 0.5) * 0.16;
                leaf.position.y += (Math.random() - 0.5) * 0.16;
                leaf.position.z += (Math.random() - 0.5) * 0.16;
            }
        }
    }
}

// Extra outer blossom clusters
for (let i = 0; i < 65; i++) {
    const x = (Math.random() - 0.5) * 14;
    const z = (Math.random() - 0.5) * 10;
    const y = 8.5 + Math.random() * 5;

    for (let j = 0; j < 3; j++) {
        block(
            x,
            y - j * 0.34,
            z,
            Math.random() > 0.5 ? mats.pink2 : mats.pink,
            0.32,
            canopy
        );
    }
}

// ======================================
// 9. PATHWAYS AND PLANTS
// ======================================

for (let i = 0; i < 12; i++) {
    block(2 + i * 0.8, 0.15, 4 + i * 0.35, mats.stone, 0.92);
}

for (let i = 0; i < 35; i++) {
    const x = (Math.random() - 0.5) * 20;
    const z = 3 + Math.random() * 6;

    if (Math.abs(x) < 2 && z < 5) continue;

    block(x, 0.45, z, mats.leaf, 0.35);
    block(x, 0.85, z, mats.pink2, 0.22);
}

// ======================================
// 10. GLOWING LANTERNS
// ======================================

function lantern(x, y, z) {
    block(x, y, z, mats.wood, 0.18);
    block(x, y - 0.45, z, mats.lantern, 0.38);

    const light = new THREE.PointLight(0xffb85c, 18, 7);
    light.position.set(x, y - 0.4, z);
    world.add(light);
}

lantern(-4, 5, 2);
lantern(4, 5, 2);
lantern(7, 2, 1);
lantern(-8, 2, 0);

// ======================================
// 11. JAPANESE PAGODA
// ======================================

const pagoda = new THREE.Group();
world.add(pagoda);

for (let level = 0; level < 3; level++) {
    const y = 1 + level * 1.35;
    const width = 3.5 - level * 0.85;

    block(-9, y, -5, mats.wood, 1, pagoda);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.22, width * 0.75),
        mats.trunk
    );

    roof.position.set(-9, y + 0.62, -5);
    roof.castShadow = true;
    pagoda.add(roof);
}

// ======================================
// 12. WATER POND
// ======================================

const pond = new THREE.Mesh(
    new THREE.BoxGeometry(6, 0.12, 4),
    mats.water
);

pond.position.set(-7, 0.05, 4);
world.add(pond);

for (let i = 0; i < 6; i++) {
    block(-9 + i * 0.7, 0.18, 2.1, mats.stone, 0.65);
}

// ======================================
// 13. TREE CLICK TARGET
// ======================================

const hit = new THREE.Mesh(
    new THREE.SphereGeometry(5, 12, 10),
    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false
    })
);

hit.position.set(0, 10, 0);
world.add(hit);

// ======================================
// 14. FALLING SAKURA PETALS
// ======================================

const petalCount = 500;

const petalGeo = new THREE.BufferGeometry();
const positions = new Float32Array(petalCount * 3);
const velocities = [];

for (let i = 0; i < petalCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 1] = Math.random() * 18 + 1;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 24;

    velocities.push({
        fall: 0.012 + Math.random() * 0.025,
        sway: Math.random() * 0.025,
        phase: Math.random() * Math.PI * 2
    });
}

petalGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
);

const petalMat = new THREE.PointsMaterial({
    color: 0xffa9ca,
    size: 0.12,
    transparent: true,
    opacity: 0.9,
    depthWrite: false
});

const petals = new THREE.Points(petalGeo, petalMat);
scene.add(petals);

// ======================================
// 15. FLOATING PARTICLES
// ======================================

const starGeo = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 220; i++) {
    starPositions.push(
        (Math.random() - 0.5) * 48,
        Math.random() * 22 + 2,
        (Math.random() - 0.5) * 40
    );
}

starGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
        color: 0xffc4dd,
        size: 0.055,
        transparent: true,
        opacity: 0.7
    })
);

scene.add(stars);

// ======================================
// 16. TREE CLICK INTERACTION
// ======================================

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let burst = 0;

function onPointerMove(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener("pointermove", onPointerMove);

renderer.domElement.addEventListener("click", () => {
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(
        [hit, ...canopy.children],
        true
    );

    if (hits.length) {
        burst = 1;
        showToast("A little Sakura magic for you ✿");
    }
});

// ======================================
// 17. TOAST MESSAGE
// ======================================

function showToast(message) {
    const element = document.querySelector("#toast");
    if (!element) return;

    element.textContent = message;
    element.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        element.classList.remove("show");
    }, 2200);
}

const worldTip = document.querySelector("#worldTip");

worldTip?.addEventListener("click", () => {
    burst = 1;
    showToast("Petals for you ✿");
});

// ======================================
// 18. MAIN ANIMATION LOOP
// ======================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    controls.update();

    // Gentle canopy movement
    canopy.rotation.y = Math.sin(time * 0.18) * 0.025;

    // Lantern flicker
    warm.intensity = 78 + Math.sin(time * 2) * 8;

    // Falling petals
    const p = petalGeo.attributes.position.array;

    for (let i = 0; i < petalCount; i++) {
        const k = i * 3;
        const velocity = velocities[i];

        p[k + 1] -= velocity.fall * (burst ? 2.6 : 1);

        p[k] += Math.sin(time + velocity.phase) * velocity.sway;

        p[k + 2] +=
            Math.cos(time * 0.7 + velocity.phase) *
            velocity.sway * 0.4;

        if (p[k + 1] < -0.5) {
            p[k + 1] = Math.random() * 15 + 8;
            p[k] = (Math.random() - 0.5) * 28;
            p[k + 2] = (Math.random() - 0.5) * 24;
        }

        if (burst > 0) {
            p[k + 1] += Math.random() * 0.05;
        }
    }

    burst = Math.max(0, burst - 0.012);

    petalGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
}

animate();

// ======================================
// 19. RESPONSIVE 3D CANVAS
// ======================================

const resizeObserver = new ResizeObserver(() => {
    const width = host.clientWidth;
    const height = host.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
});

resizeObserver.observe(host);

// ======================================
// 20. INTERACTIVE SKILLS INVENTORY
// ======================================

document.querySelectorAll(".item").forEach(item => {
    item.addEventListener("click", () => {
        document.querySelectorAll(".item").forEach(element => {
            element.classList.remove("selected");
        });

        item.classList.add("selected");

        const description = document.querySelector("#itemDescription");

        if (description) {
            description.innerHTML = `
        <span>${item.dataset.name.toUpperCase()}</span>
        <p>${item.dataset.desc}</p>
      `;
        }
    });
});

// ======================================
// 21. MOBILE NAVIGATION
// ======================================

const menu = document.querySelector(".topbar nav");
const menuToggle = document.querySelector("#menuToggle");

menuToggle?.addEventListener("click", () => {
    menu?.classList.toggle("open");
});

menu?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        menu.classList.remove("open");
    });
});

// ======================================
// 22. SCROLL PROGRESS
// ======================================

const progress = document.querySelector("#progressBar");

window.addEventListener("scroll", () => {
    if (!progress) return;

    const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

    progress.style.height =
        (maxScroll > 0 ? window.scrollY / maxScroll * 100 : 0) + "%";

}, { passive: true });

// ======================================
// 23. SCROLL REVEAL ANIMATIONS
// ======================================

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(
    ".section > *, .project-card, .checkpoint"
).forEach(element => {
    element.classList.add("reveal");
    observer.observe(element);
});

// ======================================
// 24. SOUND TOGGLE
// ======================================

const soundButton = document.querySelector("#soundToggle");

let soundOn = false;

soundButton?.addEventListener("click", () => {
    soundOn = !soundOn;

    soundButton.innerHTML = soundOn
        ? "♫ <span>Sound on</span>"
        : "♫ <span>Sound off</span>";

    showToast(
        soundOn
            ? "Ambient sound can be connected here."
            : "Sound off"
    );
});

