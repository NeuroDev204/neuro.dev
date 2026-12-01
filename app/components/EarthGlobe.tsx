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
uniform sampler2D u_clouds;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_time;

const float PI = 3.14159265359;

void main() {
    vec2 p = v_uv / 0.90;
    float r2 = dot(p, p);

    if (r2 > 1.0) {
        float dist = sqrt(r2) - 1.0;
        float edgeAtten = smoothstep(0.995, 0.90, max(abs(v_uv.x), abs(v_uv.y)));
        float innerGlow = exp(-dist * 28.0) * 0.72;
        float outerGlow = exp(-dist * 10.0) * 0.34;
        vec3 haloCol = mix(vec3(0.08, 0.44, 0.96), vec3(0.28, 0.88, 0.96), clamp(innerGlow, 0.0, 1.0));
        float alpha = clamp((innerGlow + outerGlow) * edgeAtten, 0.0, 1.0);
        gl_FragColor = vec4(haloCol * alpha, alpha);
        return;
    }

    float z = sqrt(max(0.0, 1.0 - r2));
    vec3 n = vec3(p.x, p.y, z);

    float cp = cos(u_pitch);
    float sp = sin(u_pitch);
    vec3 pitched = vec3(
        n.x,
        n.y * cp - n.z * sp,
        n.y * sp + n.z * cp
    );

    float yaw = u_yaw + sin(u_time * 0.06) * 0.10;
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

    // Slowly drifting wispy clouds
    vec2 cloudUv = vec2(texUv.x - u_time * 0.0012, texUv.y);
    float cloud = texture2D(u_clouds, cloudUv).r;

    // Subtle terrain relief gradient so mountain ranges and coastlines feel sculpted
    vec2 eps = vec2(0.0005, 0.001);
    float hR = dot(texture2D(u_day, texUv + vec2(eps.x, 0.0)).rgb, vec3(0.3, 0.59, 0.11));
    float hU = dot(texture2D(u_day, texUv + vec2(0.0, eps.y)).rgb, vec3(0.3, 0.59, 0.11));
    float hC = dot(dayTex, vec3(0.3, 0.59, 0.11));
    vec3 reliefNormal = normalize(n + vec3(hC - hR, hC - hU, 0.0) * 1.4);

    vec3 sunDir = normalize(vec3(0.28, 0.68, 0.68));
    float diffuse = max(dot(reliefNormal, sunDir), 0.0);

    // Subtle specular glint over deep water
    float waterMask = smoothstep(0.02, 0.16, dayTex.b - dayTex.r);
    vec3 halfVec = normalize(sunDir + vec3(0.0, 0.0, 1.0));
    float glint = pow(max(dot(n, halfVec), 0.0), 42.0) * 0.18 * waterMask;

    // Base twilight earth + translucent starlit clouds
    vec3 landSea = dayTex * (0.18 + 0.30 * diffuse) + vec3(glint);
    vec3 cloudLayer = vec3(0.68, 0.80, 0.96) * cloud * (0.14 + 0.24 * diffuse);

    // Crisp HDR tone-mapped city lights glowing through partial cloud breaks
    float nightLuma = dot(nightTex, vec3(0.3, 0.59, 0.11));
    float cleanMask = smoothstep(0.04, 0.22, nightLuma);
    vec3 sharpCities = pow(max(nightTex, vec3(0.0)), vec3(1.12)) * 2.55 * cleanMask;
    vec3 cityTint = mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.95, 0.82), clamp(nightLuma * 1.3, 0.0, 1.0));
    vec3 illuminatedCities = sharpCities * cityTint * (1.0 - cloud * 0.45);

    // Twin Rayleigh limb scattering (cobalt upper edge + bright cyan orbital line)
    float fresnel = 1.0 - max(n.z, 0.0);
    vec3 atmoRim = vec3(0.14, 0.52, 0.98) * pow(fresnel, 2.2) * 0.72
                 + vec3(0.45, 0.92, 1.0) * pow(fresnel, 4.6) * 0.95;

    vec3 color = landSea + cloudLayer + illuminatedCities + atmoRim;
    float edgeFade = smoothstep(1.0, 0.972, sqrt(r2));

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
    maxAniso: number,
    anisoExt: EXT_texture_filter_anisotropic | null,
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
        new Uint8Array([5, 10, 26, 255]),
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
        if (anisoExt && maxAniso > 1) {
            gl.texParameterf(
                gl.TEXTURE_2D,
                anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,
                Math.min(8, maxAniso),
            );
        }
    };
    return tex;
}

/**
 * Supersampled 4K NASA Solar System Scope Earth sphere with wispy clouds,
 * anisotropic horizon filtering, terrain relief, and sharp electric city lights
 * centered over Vietnam (106.5E, 16N).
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
        const cloudsLoc = gl.getUniformLocation(program, "u_clouds");
        const yawLoc = gl.getUniformLocation(program, "u_yaw");
        const pitchLoc = gl.getUniformLocation(program, "u_pitch");
        const timeLoc = gl.getUniformLocation(program, "u_time");

        const anisoExt =
            gl.getExtension("EXT_texture_filter_anisotropic") ??
            gl.getExtension("WEBKIT_EXT_TEXTURE_FILTER_ANISOTROPY");
        const maxAniso = anisoExt
            ? (gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number)
            : 1;

        loadTexture(gl, "/textures/earth-day.webp", 0, maxAniso, anisoExt);
        loadTexture(gl, "/textures/earth-night.webp", 1, maxAniso, anisoExt);
        loadTexture(gl, "/textures/earth-clouds.webp", 2, maxAniso, anisoExt);

        const maxRb = Math.min(
            2800,
            (gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number) || 2048,
        );

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            const size = Math.max(256, Math.min(maxRb, Math.round(rect.width * dpr)));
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

        // Start slightly east so Vietnam + East Asia golden lights stay richly framed across all scroll beats
        const BASE_LON_RAD = (96.0 * Math.PI) / 180;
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
            gl.uniform1i(cloudsLoc, 2);
            gl.uniform1f(yawLoc, BASE_LON_RAD + smoothScroll * 0.48);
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
