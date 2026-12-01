"use client";

import { useEffect, useRef } from "react";
import { type MotionValue } from "motion/react";

interface EarthGlobeProps {
    scrollProgress: MotionValue<number>;
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
    v_uv = a_pos;
    gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;

uniform sampler2D u_day;
uniform sampler2D u_night;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_time;

const float PI = 3.14159265359;

void main() {
    vec2 p = v_uv;
    float r2 = dot(p, p);

    // Outer atmospheric halo beyond sphere radius 1.0
    if (r2 > 1.0) {
        float dist = sqrt(r2) - 1.0;
        float halo = exp(-dist * 16.0) * 0.42;
        vec3 haloCol = mix(vec3(0.08, 0.42, 0.85), vec3(0.18, 0.82, 0.76), 0.35);
        gl_FragColor = vec4(haloCol * halo, halo);
        return;
    }

    float z = sqrt(max(0.0, 1.0 - r2));
    vec3 n = vec3(p.x, p.y, z);

    // Tilt Earth forward so northern latitudes (Vietnam +16N) sit gracefully near top crown
    float cp = cos(u_pitch);
    float sp = sin(u_pitch);
    vec3 pitched = vec3(
        n.x,
        n.y * cp - n.z * sp,
        n.y * sp + n.z * cp
    );

    // Spin Earth on polar axis around initial Vietnam center longitude (106.5E)
    float yaw = u_yaw + u_time * 0.015;
    float cy = cos(yaw);
    float sy = sin(yaw);
    vec3 spun = vec3(
        pitched.x * cy + pitched.z * sy,
        pitched.y,
        -pitched.x * sy + pitched.z * cy
    );

    float lon = atan(spun.x, spun.z);
    float lat = asin(clamp(spun.y, -1.0, 1.0));
    vec2 texUv = vec2(0.5 + lon / (2.0 * PI), 0.5 - lat / PI);

    vec3 dayTex = texture2D(u_day, texUv).rgb;
    vec3 nightTex = texture2D(u_night, texUv).rgb;

    // Warm sunlight from upper-front-right keeping Vietnam/East Asia crisp
    vec3 sunDir = normalize(vec3(0.32, 0.55, 0.77));
    float ndl = dot(n, sunDir);
    float dayMix = smoothstep(-0.14, 0.28, ndl);
    float diffuse = max(ndl, 0.0);

    // Subtle specular ocean glint & Fresnel atmospheric rim
    vec3 halfVec = normalize(sunDir + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(n, halfVec), 0.0), 28.0) * 0.12 * dayMix;
    float fresnel = pow(1.0 - max(n.z, 0.0), 2.8);

    vec3 litDay = dayTex * (0.24 + 0.88 * diffuse) + vec3(spec);
    vec3 litNight = nightTex * 1.15 * (1.0 - dayMix * 0.9);
    vec3 atmo = vec3(0.18, 0.65, 0.95) * fresnel * (0.35 + 0.65 * dayMix);

    // Soften contrast slightly so foreground typography remains crisp
    vec3 color = (litDay + litNight) * 0.86 + atmo;
    float edgeFade = smoothstep(1.0, 0.985, sqrt(r2));

    gl_FragColor = vec4(color, edgeFade);
}
`;

function compileShader(
    gl: WebGLRenderingContext,
    type: number,
    source: string,
): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

function loadTexture(
    gl: WebGLRenderingContext,
    url: string,
    unit: number,
): WebGLTexture | null {
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([8, 18, 42, 255]),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const img = new Image();
    img.src = url;
    img.onload = () => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            img,
        );
    };
    return tex;
}

/**
 * Pure WebGL raycasted NASA Solar System Scope Earth sphere.
 * Oriented so Vietnam (106.5E, 16N) sits cleanly near the upper sunlit crown.
 */
export function EarthGlobe({ scrollProgress }: EarthGlobeProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
        });
        if (!gl) return;

        const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vs || !fs) return;

        const program = gl.createProgram();
        if (!program) return;
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW,
        );

        const posLoc = gl.getAttribLocation(program, "a_pos");
        const dayLoc = gl.getUniformLocation(program, "u_day");
        const nightLoc = gl.getUniformLocation(program, "u_night");
        const yawLoc = gl.getUniformLocation(program, "u_yaw");
        const pitchLoc = gl.getUniformLocation(program, "u_pitch");
        const timeLoc = gl.getUniformLocation(program, "u_time");

        loadTexture(gl, "/textures/earth-day.jpg", 0);
        loadTexture(gl, "/textures/earth-night.jpg", 1);

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            const size = Math.max(256, Math.round(rect.width * dpr));
            if (canvas.width !== size || canvas.height !== size) {
                canvas.width = size;
                canvas.height = size;
            }
        };
        resize();
        window.addEventListener("resize", resize);

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

        // 106.5 deg E in radians puts Vietnam centered horizontally; +0.34 rad pitches Vietnam upward
        const VIETNAM_LON_RAD = (106.5 * Math.PI) / 180;
        const PITCH_UP_RAD = 0.34;

        let smoothScroll = scrollProgress.get();
        let rafId = 0;
        const startTime = performance.now();

        const render = (now: number) => {
            const targetScroll = scrollProgress.get();
            smoothScroll += (targetScroll - smoothScroll) * 0.08;
            const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;

            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

            gl.useProgram(program);
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            gl.uniform1i(dayLoc, 0);
            gl.uniform1i(nightLoc, 1);
            gl.uniform1f(yawLoc, VIETNAM_LON_RAD + smoothScroll * 2.1);
            gl.uniform1f(pitchLoc, PITCH_UP_RAD);
            gl.uniform1f(timeLoc, elapsed);

            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
            gl.deleteBuffer(buf);
        };
    }, [scrollProgress]);

    return (
        <canvas
            ref={canvasRef}
            className="h-full w-full"
            aria-hidden="true"
        />
    );
}
