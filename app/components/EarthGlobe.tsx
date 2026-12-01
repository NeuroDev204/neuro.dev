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
    // Radius 0.90 keeps outer atmospheric halo strictly inside canvas bounds (zero square seam)
    vec2 p = v_uv / 0.90;
    float r2 = dot(p, p);

    if (r2 > 1.0) {
        float dist = sqrt(r2) - 1.0;
        float edgeAtten = smoothstep(0.995, 0.90, max(abs(v_uv.x), abs(v_uv.y)));
        float halo = exp(-dist * 14.0) * 0.72 * edgeAtten;
        vec3 haloCol = mix(vec3(0.12, 0.56, 0.98), vec3(0.22, 0.90, 0.85), 0.35);
        gl_FragColor = vec4(haloCol * halo, halo);
        return;
    }

    float z = sqrt(max(0.0, 1.0 - r2));
    vec3 n = vec3(p.x, p.y, z);

    // Tilt Earth forward +0.646 rad so Vietnam (+16N) crowns the visible upper horizon arc
    float cp = cos(u_pitch);
    float sp = sin(u_pitch);
    vec3 pitched = vec3(
        n.x,
        n.y * cp - n.z * sp,
        n.y * sp + n.z * cp
    );

    float yaw = u_yaw + u_time * 0.012;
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

    // Luminous night-Earth base so coastlines stay subtle while electric cities glow warmly
    vec3 sunDir = normalize(vec3(0.25, 0.72, 0.65));
    float diffuse = max(dot(n, sunDir), 0.0);
    float fresnel = pow(1.0 - max(n.z, 0.0), 2.6);

    vec3 subtleEarth = dayTex * (0.24 + 0.34 * diffuse);
    vec3 cityLights = pow(max(nightTex, vec3(0.0)), vec3(0.95)) * 2.85;
    vec3 warmGoldBoost = vec3(1.16, 0.96, 0.72) * cityLights;
    vec3 rimAtmo = vec3(0.24, 0.76, 1.0) * fresnel * 1.1;

    vec3 color = subtleEarth + warmGoldBoost + rimAtmo;
    float edgeFade = smoothstep(1.0, 0.955, sqrt(r2));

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
        new Uint8Array([6, 12, 30, 255]),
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
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MIN_FILTER,
            gl.LINEAR_MIPMAP_LINEAR,
        );
    };
    return tex;
}

/**
 * Illuminated NASA Earth horizon showing night city lights glowing brightly
 * across Vietnam (106.5E, 16N) along the lower horizon curve.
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
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            const rect = canvas.getBoundingClientRect();
            const size = Math.max(256, Math.min(2048, Math.round(rect.width * dpr)));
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

        // 106.5E centered; 0.68 rad (~39 deg) elevates +16N right into the visible ~25vh horizon crown
        const VIETNAM_LON_RAD = (106.5 * Math.PI) / 180;
        const PITCH_HORIZON_RAD = 0.68;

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
            gl.uniform1f(yawLoc, VIETNAM_LON_RAD + smoothScroll * 1.45);
            gl.uniform1f(pitchLoc, PITCH_HORIZON_RAD);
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
