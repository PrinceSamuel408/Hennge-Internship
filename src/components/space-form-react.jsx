const { useState, useEffect, useRef } = React;

/**
 * Pure validation function for password rules.
 */
function getPasswordErrors(password) {
  if (!password) return [];
  const errors = [];
  if (password.length < 10) errors.push("Password must be at least 10 characters long");
  if (password.length > 24) errors.push("Password must be at most 24 characters long");
  if (/\s/.test(password)) errors.push("Password cannot contain spaces");
  if (!/[0-9]/.test(password)) errors.push("Password must contain at least one number");
  if (!/[A-Z]/.test(password)) errors.push("Password must contain at least one uppercase letter");
  if (!/[a-z]/.test(password)) errors.push("Password must contain at least one lowercase letter");
  return errors;
}

function SpaceFormReact() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wasSubmitAttempted, setWasSubmitAttempted] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [userWasCreated, setUserWasCreated] = useState(false);
  const [usernameBlurred, setUsernameBlurred] = useState(false);

  const canvasRef = useRef(null);
  const nebulaRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  // Derived Values
  const passwordErrors = getPasswordErrors(password);
  const usernameErrors = !username.trim() ? ["Username is required"] : [];
  const isFormInvalid = usernameErrors.length > 0 || passwordErrors.length > 0;

  // ─────────────────────────────────────────
  // THREE.JS EFFECT
  // ─────────────────────────────────────────
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    // Stars
    const STAR_COUNT = 800;
    const positions = new Float32Array(STAR_COUNT * 3);
    const origins = new Float32Array(STAR_COUNT * 3);
    const velocities = new Float32Array(STAR_COUNT * 3);

    for (let i = 0; i < STAR_COUNT; i++) {
        const x = (Math.random() - 0.5) * 20;
        const y = (Math.random() - 0.5) * 14;
        const z = (Math.random() - 0.5) * 6;
        positions[i * 3] = origins[i * 3] = x;
        positions[i * 3 + 1] = origins[i * 3 + 1] = y;
        positions[i * 3 + 2] = origins[i * 3 + 2] = z;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xe8eaf6, size: 0.045, transparent: true, opacity: 0.85 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Planets
    function makePlanet(radius, color, x, y, z) {
        const geo = new THREE.SphereGeometry(radius, 32, 32);
        const mat = new THREE.MeshStandardMaterial({
            color, emissive: color, emissiveIntensity: 0.18,
            transparent: true, opacity: 0.35, roughness: 0.8
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        scene.add(mesh);
        return mesh;
    }
    const planets = [
        makePlanet(0.9, 0x7b2fff, -6.5, 2.5, -3),
        makePlanet(0.55, 0x4a1fa8, 6, -2, -2),
        makePlanet(0.35, 0x9d5fff, -3, -3.5, -1),
    ];
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    let ndc = { x: 0, y: 0 };
    const handleMouseMove = (e) => {
        ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
        ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
        
        // Update DOM elements for nebula and cursor
        if (nebulaRef.current) {
            nebulaRef.current.style.left = e.clientX + 'px';
            nebulaRef.current.style.top = e.clientY + 'px';
        }
        if (dotRef.current) {
            dotRef.current.style.left = e.clientX + 'px';
            dotRef.current.style.top = e.clientY + 'px';
        }
        if (ringRef.current) {
            ringRef.current.style.left = e.clientX + 'px';
            ringRef.current.style.top = e.clientY + 'px';
        }
    };
    window.addEventListener('mousemove', handleMouseMove);

    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const worldCursor = new THREE.Vector3();

    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    let t = 0;
    let frameId;
    const animate = () => {
        frameId = requestAnimationFrame(animate);
        t += 0.008;

        raycaster.setFromCamera(ndc, camera);
        raycaster.ray.intersectPlane(plane, worldCursor);

        const posAttr = starGeo.attributes.position;
        const posArray = posAttr.array;
        for (let i = 0; i < STAR_COUNT; i++) {
            const i3 = i * 3;
            const ox = origins[i3], oy = origins[i3 + 1];
            const cx = worldCursor.x, cy = worldCursor.y;

            const dx = cx - posArray[i3];
            const dy = cy - posArray[i3 + 1];
            const dist = Math.sqrt(dx * dx + dy * dy) + 0.01;

            const strength = Math.min(0.0025 / (dist * dist), 0.012);
            velocities[i3] += dx * strength;
            velocities[i3 + 1] += dy * strength;

            velocities[i3] += (ox - posArray[i3]) * 0.004;
            velocities[i3 + 1] += (oy - posArray[i3 + 1]) * 0.004;

            velocities[i3] *= 0.88;
            velocities[i3 + 1] *= 0.88;

            posArray[i3] += velocities[i3];
            posArray[i3 + 1] += velocities[i3 + 1];
        }
        posAttr.needsUpdate = true;

        planets[0].rotation.y = t * 0.18;
        planets[1].rotation.y = -t * 0.12;
        planets[2].rotation.x = t * 0.09;

        renderer.render(scene, camera);
    };
    animate();

    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(frameId);
        renderer.dispose();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setWasSubmitAttempted(true);

    if (isFormInvalid || isSubmitting) return;

    setApiError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOlsicHJpbmNlc2FtdWVsNDA4QGdtYWlsLmNvbSJdLCJpc3MiOiJoZW5uZ2UtYWRtaXNzaW9uLWNoYWxsZW5nZSIsInN1YiI6ImNoYWxsZW5nZSJ9._dIchPHFbmzl1y95Hz_Ux4LlEiM84jXWfsFgrGEHaTY"
        },
        body: JSON.stringify({ username, password })
      });

      if (response.ok) {
        setUserWasCreated(true);
        return;
      }

      const data = await response.json().catch(() => null);
      if (response.status === 401 || response.status === 403) {
        setApiError("Not authenticated to access this resource.");
      } else if (response.status === 500 && data?.errors?.includes("not_allowed")) {
        setApiError("Sorry, the entered password is not allowed, please try a different one.");
      } else {
        setApiError("Something went wrong, please try again.");
      }
    } catch {
      setApiError("Something went wrong, please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCursorHover = (enter) => {
    if (enter) document.body.classList.add('cursor-hover');
    else document.body.classList.remove('cursor-hover');
  };

  return (
    <React.Fragment>
      <canvas id="bg-canvas" ref={canvasRef}></canvas>
      <div id="nebula" ref={nebulaRef}></div>
      <div id="cursor-dot" ref={dotRef}></div>
      <div id="cursor-ring" ref={ringRef}></div>

      <div id="app">
        <div className="card">
          {!userWasCreated ? (
            <div id="form-view">
              <div className="card-eyebrow">Account Setup</div>
              <h1 className="card-title">Create<span>User</span></h1>

              <form id="signup-form" noValidate onSubmit={handleSubmit}>
                <div className="field">
                  <label htmlFor="username">Username</label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Enter username"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value);
                        setApiError(null);
                    }}
                    onBlur={() => setUsernameBlurred(true)}
                    onMouseEnter={() => handleCursorHover(true)}
                    onMouseLeave={() => handleCursorHover(false)}
                    aria-invalid={(wasSubmitAttempted || usernameBlurred) && usernameErrors.length > 0 ? "true" : "false"}
                  />
                  {(wasSubmitAttempted || usernameBlurred) && usernameErrors.length > 0 && (
                    <ul className="field-errors">
                      {usernameErrors.map(err => <li key={err}>{err}</li>)}
                    </ul>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setApiError(null);
                    }}
                    onMouseEnter={() => handleCursorHover(true)}
                    onMouseLeave={() => handleCursorHover(false)}
                    aria-invalid={passwordErrors.length > 0 ? "true" : "false"}
                  />
                  {passwordErrors.length > 0 && (
                    <ul className="field-errors">
                      {passwordErrors.map(err => <li key={err}>{err}</li>)}
                    </ul>
                  )}
                </div>

                {apiError && <p className="api-error">{apiError}</p>}

                <button 
                    className="btn-submit" 
                    type="submit" 
                    disabled={isSubmitting}
                    onMouseEnter={() => handleCursorHover(true)}
                    onMouseLeave={() => handleCursorHover(false)}
                >
                  <span>{isSubmitting ? "Creating..." : "Create User"}</span>
                  {isSubmitting && <div className="spinner"></div>}
                </button>
              </form>

              <div className="card-footer">
                Secured <span>·</span> HENNGE Challenge
              </div>
            </div>
          ) : (
            <div id="success-view">
              <div className="success-state">
                <div className="success-icon">✓</div>
                <h2>User Created</h2>
                <p>Welcome aboard, explorer.<br/>Your void credentials are active.</p>
              </div>
              <div className="card-footer" style={{ marginTop: '32px' }}>
                Secured <span>·</span> HENNGE Challenge
              </div>
            </div>
          )}
        </div>
      </div>
    </React.Fragment>
  );
}

// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<SpaceFormReact />);
