(() => {
  "use strict";

  const canvas = document.querySelector("#scene");
  const card = document.querySelector("#wishCard");
  const openBtn = document.querySelector("#openBtn");
  const soundBtn = document.querySelector("#soundBtn");
  const snowBtn = document.querySelector("#snowBtn");
  const toast = document.querySelector("#toast");
  const hint = document.querySelector("#hint");

  let scene, camera, renderer, clock;
  let snow, snowGeometry, snowMaterial;
  let ornaments = [];
  let lights = [];
  let treeGroup;
  let pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let snowBoost = false;
  let audioContext = null;
  let soundOn = false;
  let toastTimer;

  const isSmall = () => window.innerWidth < 700;
  const rand = (min, max) => min + Math.random() * (max - min);

  function init() {
    if (!window.THREE) {
      canvas.style.display = "none";
      return;
    }

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x071522, 0.025);

    camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.2, 13);

    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    clock = new THREE.Clock();
    addLights();
    createSnow();
    createChristmasTree();
    createFloatingOrnaments();
    createFairyLights();
    createStarField();

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("deviceorientation", onDeviceTilt, { passive: true });
    animate();
  }

  function addLights() {
    scene.add(new THREE.AmbientLight(0x9fc5c7, 1.15));

    const warm = new THREE.PointLight(0xffd99b, 2.2, 22);
    warm.position.set(-4, 3, 5);
    scene.add(warm);

    const teal = new THREE.PointLight(0x65c8b2, 1.5, 20);
    teal.position.set(4, -1, 4);
    scene.add(teal);

    const moon = new THREE.DirectionalLight(0xc4e5ec, 1.1);
    moon.position.set(2, 7, 4);
    scene.add(moon);
  }

  function createSnow() {
    const count = isSmall() ? 650 : 1150;
    snowGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = rand(-12, 12);
      positions[i * 3 + 1] = rand(-8, 9);
      positions[i * 3 + 2] = rand(-8, 5);
      speeds[i] = rand(0.35, 1.25);
      sizes[i] = rand(0.6, 2.0);
    }

    snowGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    snowGeometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    snowGeometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    snowMaterial = new THREE.PointsMaterial({
      color: 0xe9f4ed,
      size: isSmall() ? 0.035 : 0.045,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    snow = new THREE.Points(snowGeometry, snowMaterial);
    scene.add(snow);
    snow.userData.speeds = speeds;
  }

  function createChristmasTree() {
    treeGroup = new THREE.Group();
    treeGroup.position.set(isSmall() ? 4.0 : 5.3, -2.5, -1.5);
    treeGroup.scale.setScalar(isSmall() ? 0.8 : 1.0);

    const greens = [0x1c6658, 0x237363, 0x174f49];
    for (let layer = 0; layer < 4; layer++) {
      const radius = 1.55 - layer * 0.31;
      const height = 1.55;
      const geometry = new THREE.ConeGeometry(radius, height, 9, 1);
      const material = new THREE.MeshStandardMaterial({
        color: greens[layer % greens.length],
        roughness: 0.78,
        metalness: 0.05,
        flatShading: true
      });
      const cone = new THREE.Mesh(geometry, material);
      cone.position.y = layer * 0.85 - 0.3;
      cone.rotation.y = layer * 0.7;
      treeGroup.add(cone);
    }

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.27, 0.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x68452f, roughness: 1 })
    );
    trunk.position.y = -2.0;
    treeGroup.add(trunk);

    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf5d58e,
        emissive: 0xb98538,
        emissiveIntensity: 1.25,
        metalness: 0.65,
        roughness: 0.25
      })
    );
    star.position.y = 3.1;
    treeGroup.add(star);
    treeGroup.userData.star = star;

    const baubleColors = [0xe8c27b, 0xc87970, 0x8fc8b1, 0xdce8d9, 0x9baccb];
    for (let i = 0; i < 24; i++) {
      const y = rand(-0.65, 2.35);
      const normalized = (y + 0.3) / 3.0;
      const radius = 1.5 * (1 - normalized) + 0.12;
      const angle = rand(0, Math.PI * 2);
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(rand(0.055, 0.095), 12, 10),
        new THREE.MeshStandardMaterial({
          color: baubleColors[i % baubleColors.length],
          metalness: 0.55,
          roughness: 0.24,
          emissive: baubleColors[i % baubleColors.length],
          emissiveIntensity: 0.08
        })
      );
      ball.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      treeGroup.add(ball);
      ornaments.push({ mesh: ball, phase: rand(0, 6) });
    }

    scene.add(treeGroup);
  }

  function createFloatingOrnaments() {
    const colors = [0xe5c17d, 0x8dc9b7, 0xc7837b, 0xb8c8dc];
    for (let i = 0; i < 18; i++) {
      const geometry = i % 3 === 0
        ? new THREE.IcosahedronGeometry(rand(0.045, 0.09), 1)
        : new THREE.SphereGeometry(rand(0.035, 0.075), 12, 10);
      const color = colors[i % colors.length];
      const material = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.65,
        roughness: 0.2,
        emissive: color,
        emissiveIntensity: 0.12
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(rand(-7, 7), rand(-4, 5), rand(-3, 3));
      mesh.userData = {
        baseY: mesh.position.y,
        phase: rand(0, Math.PI * 2),
        speed: rand(0.35, 0.8),
        spin: rand(-0.6, 0.6)
      };
      scene.add(mesh);
      lights.push(mesh);
    }
  }

  function createFairyLights() {
    const group = new THREE.Group();
    const bulbColors = [0xffd78b, 0x9dddc7, 0xe5a4a0, 0xb8c9ed];
    for (let i = 0; i < 46; i++) {
      const t = i / 46;
      const y = -1.0 + t * 3.5;
      const radius = 1.48 * (1 - t) + 0.1;
      const angle = t * Math.PI * 8;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.027, 8, 8),
        new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] })
      );
      bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      bulb.userData.phase = i * 0.45;
      group.add(bulb);
    }
    treeGroup.add(group);
    treeGroup.userData.fairy = group;
  }

  function createStarField() {
    const count = 220;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = rand(-11, 11);
      positions[i * 3 + 1] = rand(-7, 8);
      positions[i * 3 + 2] = rand(-7, -2);
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xd9d8bd,
      size: 0.018,
      transparent: true,
      opacity: 0.5,
      depthWrite: false
    });
    scene.add(new THREE.Points(geometry, material));
  }

  function onPointerMove(event) {
    pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    if (px >= 0 && px <= 1 && py >= 0 && py <= 1 && window.innerWidth > 700) {
      card.style.transform = `perspective(900px) rotateY(${(px - .5) * 5}deg) rotateX(${(.5 - py) * 4}deg) translateY(-2px)`;
    } else {
      card.style.transform = "";
    }
  }

  function onDeviceTilt(event) {
    if (event.gamma == null) return;
    pointer.tx = THREE.MathUtils.clamp(event.gamma / 35, -1, 1);
    pointer.ty = THREE.MathUtils.clamp(event.beta / 60, -1, 1);
  }

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const delta = Math.min(clock.getDelta(), 0.04);

    pointer.x += (pointer.tx - pointer.x) * 0.025;
    pointer.y += (pointer.ty - pointer.y) * 0.025;

    camera.position.x = pointer.x * 0.42;
    camera.position.y = 0.2 - pointer.y * 0.24;
    camera.lookAt(0, 0, 0);

    if (snow) {
      const positions = snowGeometry.attributes.position.array;
      const speeds = snow.userData.speeds;
      for (let i = 0; i < speeds.length; i++) {
        const idx = i * 3;
        positions[idx + 1] -= speeds[i] * delta * (snowBoost ? 2.5 : 1.0);
        positions[idx] += Math.sin(elapsed * 0.55 + i) * delta * 0.09;
        if (positions[idx + 1] < -8) {
          positions[idx + 1] = 8;
          positions[idx] = rand(-12, 12);
        }
      }
      snowGeometry.attributes.position.needsUpdate = true;
    }

    lights.forEach((item) => {
      item.position.y = item.userData.baseY + Math.sin(elapsed * item.userData.speed + item.userData.phase) * 0.22;
      item.rotation.x += delta * item.userData.spin;
      item.rotation.y += delta * item.userData.spin * 0.8;
    });

    ornaments.forEach((item) => {
      item.mesh.material.emissiveIntensity = 0.06 + (Math.sin(elapsed * 1.8 + item.phase) + 1) * 0.045;
    });

    if (treeGroup) {
      treeGroup.rotation.y = Math.sin(elapsed * 0.22) * 0.07;
      treeGroup.userData.star.rotation.y += delta * 0.6;
      treeGroup.userData.star.rotation.x = Math.sin(elapsed * 1.2) * 0.12;
      treeGroup.userData.fairy.children.forEach((bulb) => {
        const pulse = (Math.sin(elapsed * 2.2 + bulb.userData.phase) + 1) / 2;
        bulb.material.opacity = 0.45 + pulse * 0.55;
      });
    }

    renderer.render(scene, camera);
  }

  function onResize() {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function createChime() {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioContext = new AudioCtx();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    const notes = [659.25, 783.99, 987.77, 783.99];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime + index * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.055, audioContext.currentTime + index * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + index * 0.16 + 0.42);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(audioContext.currentTime + index * 0.16);
      oscillator.stop(audioContext.currentTime + index * 0.16 + 0.45);
    });
  }

  openBtn.addEventListener("click", () => {
    card.classList.remove("opened");
    void card.offsetWidth;
    card.classList.add("opened");
    showToast("Chúc bạn một mùa Noel thật ấm áp! ✨");
    if (soundOn) createChime();
    if (treeGroup) {
      treeGroup.userData.star.scale.setScalar(1.55);
      setTimeout(() => treeGroup.userData.star.scale.setScalar(1), 550);
    }
  });

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.classList.toggle("active", soundOn);
    document.querySelector("#soundIcon").textContent = soundOn ? "♫" : "♪";
    showToast(soundOn ? "Âm thanh đã bật" : "Đã tắt âm thanh");
    if (soundOn) createChime();
  });

  snowBtn.addEventListener("click", () => {
    snowBoost = !snowBoost;
    snowBtn.classList.toggle("active", snowBoost);
    showToast(snowBoost ? "Tuyết đang rơi dày hơn ❄" : "Tuyết trở lại nhịp nhẹ nhàng");
  });

  card.addEventListener("animationend", () => card.classList.remove("opened"));
  hint.addEventListener("click", () => showToast("Di chuyển chuột hoặc nghiêng điện thoại để ngắm khung cảnh."));

  init();
})();
