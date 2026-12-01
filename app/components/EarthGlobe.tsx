"use client";

import { useEffect, useRef } from "react";
import { type MotionValue } from "motion/react";

interface EarthGlobeProps {
    scrollProgress: MotionValue<number>;
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform sampler2D u_day;
uniform sampler2D u_night;
uniform sampler2D u_clouds;
uniform vec2 u_res;
uniform vec2 u_center;
uniform float u_radius;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_time;

const float PI = 3.14159265359;

void main() {
    vec2 p = (gl_FragCoord.xy - u_center) / u_radius;
    float r = length(p);
    float px = 1.0 / u_radius;
    float aa = 1.85 * px;

    // Continuous subpixel-antialiased sphere coverage (zero stair-stepping at r = 1.0)
    float surfaceMask = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);

    vec3 surfaceRgb = vec3(0.0);
    float fresnelRim = 0.0;

    if (surfaceMask > 0.0005) {
        float rClamped = min(r, 0.99999);
        float z = sqrt(max(0.0, 1.0 - rClamped * rClamped));
        vec3 n = normalize(vec3(p, z));

        float cp = cos(u_pitch);
        float sp = sin(u_pitch);
        vec3 pitched = vec3(
            n.x,
            n.y * cp - n.z * sp,
            n.y * sp + n.z * cp
        );

        float yaw = u_yaw + sin(u_time * 0.06) * 0.09;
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

        // Negative mip bias + anisotropic filtering keeps coastlines & cities tack-sharp
        vec3 dayTex = texture2D(u_day, texUv, -0.75).rgb;
        vec3 nightTex = texture2D(u_night, texUv, -0.75).rgb;

        vec2 cloudUv = vec2(texUv.x - u_time * 0.0011, texUv.y);
        float cloudRaw = texture2D(u_clouds, cloudUv, -0.45).r;
        float cloudShadowRaw = texture2D(u_clouds, cloudUv - vec2(0.0018, -0.0012), -0.35).r;

        // Clear dry air under 0.34 so continents stay crisp instead of hazy-blurred
        float cloud = smoothstep(0.34, 0.88, cloudRaw);
        float cloudShadow = smoothstep(0.38, 0.90, cloudShadowRaw);

        // Fine 8K terrain relief normal sculpting coastlines & mountain chains
        vec2 eps = vec2(1.0 / 8192.0, 1.0 / 4096.0);
        float hC = dot(dayTex, vec3(0.3, 0.59, 0.11));
        float hR = dot(texture2D(u_day, texUv + vec2(eps.x, 0.0), -0.75).rgb, vec3(0.3, 0.59, 0.11));
        float hU = dot(texture2D(u_day, texUv + vec2(0.0, eps.y), -0.75).rgb, vec3(0.3, 0.59, 0.11));
        vec3 reliefNormal = normalize(n + vec3(hC - hR, hC - hU, 0.0) * 3.0);

        vec3 sunDir = normalize(vec3(0.34, 0.64, 0.69));
        float diffuse = max(dot(reliefNormal, sunDir), 0.0);
        float cloudDiffuse = max(dot(n, sunDir), 0.0);

        // Realistic deep-midnight orbital ocean & sculpted twilight continents + crisp sunglint
        float waterMask = smoothstep(0.02, 0.14, dayTex.b - dayTex.r);
        vec3 halfVec = normalize(sunDir + vec3(0.0, 0.0, 1.0));
        float glint = pow(max(dot(n, halfVec), 0.0), 64.0) * 0.16 * waterMask * (1.0 - cloud);

        float shadowAtten = 1.0 - cloudShadow * 0.45;
        vec3 baseAlbedo = mix(dayTex, dayTex * vec3(0.72, 0.78, 0.92), waterMask);
        vec3 oceanLand = baseAlbedo * (0.09 + 0.24 * diffuse * shadowAtten) + vec3(glint);

        // Subtle moonlight-lit crisp cloud wisps without washing terrain blue
        vec3 cloudLit = vec3(0.78, 0.85, 0.94) * cloud * (0.10 + 0.30 * cloudDiffuse);

        // Pinpoint HDR golden-amber night cities peeking crisply between clouds
        float nightLuma = dot(nightTex, vec3(0.3, 0.59, 0.11));
        float cityMask = smoothstep(0.045, 0.22, nightLuma);
        vec3 cityEnergy = pow(max(nightTex, vec3(0.0)), vec3(1.18)) * 3.15 * cityMask;
        vec3 cityColor = mix(vec3(1.0, 0.56, 0.16), vec3(1.0, 0.90, 0.70), clamp(nightLuma * 1.45, 0.0, 1.0));
        vec3 cities = cityEnergy * cityColor * (1.0 - cloud * 0.78);

        // Delicate Rayleigh airglow hugging only the curved grazing horizon
        float viewGrazing = 1.0 - max(n.z, 0.0);
        fresnelRim = pow(viewGrazing, 4.2);
        vec3 horizonAir = vec3(0.12, 0.46, 0.96) * fresnelRim * 0.52;

        surfaceRgb = oceanLand + cloudLit + cities + horizonAir;
    }

    // Continuous Rayleigh horizon line & exosphere spanning seamlessly across r = 1.0
    float limbBand = exp(-abs(r - 1.0) / max(0.0038, 4.2 * px)) * 0.56;
    float outerDist = max(0.0, r - 1.0);
    float innerExosphere = exp(-outerDist * 34.0) * 0.42;
    float outerExosphere = exp(-outerDist * 9.5) * 0.18;

    float atmoIntensity = limbBand + innerExosphere + outerExosphere;
    vec3 atmoColor = mix(
        vec3(0.07, 0.38, 0.92),
        vec3(0.34, 0.82, 1.0),
        clamp(limbBand * 1.35 + fresnelRim * 0.25, 0.0, 1.0)
    );

    float topFeather = smoothstep(0.0, 26.0, u_res.y - gl_FragCoord.y);
    float atmoAlpha = clamp(atmoIntensity * topFeather, 0.0, 1.0);

    // Premultiplied alpha compositing eliminates dark fringes & curved aliasing completely
    vec3 atmoPremul = atmoColor * atmoAlpha;
    vec3 surfPremul = surfaceRgb * surfaceMask;
    vec3 finalRgb = surfPremul * (1.0 - atmoAlpha * 0.35) + atmoPremul;
    float finalAlpha = clamp(max(surfaceMask, atmoAlpha), 0.0, 1.0);

    gl_FragColor = vec4(finalRgb, finalAlpha);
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

function uploadImageToTexture(
    gl: WebGLRenderingContext,
    tex: WebGLTexture,
    unit: number,
    img: HTMLImageElement,
    maxTexSize: number,
    maxAniso: number,
    anisoExt: EXT_texture_filter_anisotropic | null,
) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);

    let source: TexImageSource = img;
    if (maxTexSize > 0 && img.naturalWidth > maxTexSize) {
        const scale = maxTexSize / img.naturalWidth;
        const off = document.createElement("canvas");
        off.width = Math.round(img.naturalWidth * scale);
        off.height = Math.round(img.naturalHeight * scale);
        const ctx = off.getContext("2d");
        if (ctx) {
            ctx.drawImage(img, 0, 0, off.width, off.height);
            source = off;
        }
    }

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (anisoExt && maxAniso > 1) {
        gl.texParameterf(
            gl.TEXTURE_2D,
            anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,
            Math.min(16, maxAniso),
        );
    }
}

function loadTexture(
    gl: WebGLRenderingContext,
    url: string,
    unit: number,
    maxTexSize: number,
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
        new Uint8Array([4, 9, 24, 255]),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const img = new Image();
    img.src = url;
    img.onload = () =>
        uploadImageToTexture(
            gl,
            tex,
            unit,
            img,
            maxTexSize,
            maxAniso,
            anisoExt,
        );
    return tex;
}

/**
 * Native-DPR viewport-horizon WebGL Earth using 8K NASA / Solar System Scope textures,
 * subpixel analytic horizon anti-aliasing, negative-bias anisotropic filtering, and HDR city lights.
 */
export function EarthGlobe({ scrollProgress }: EarthGlobeProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: false,
            premultipliedAlpha: true,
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
        const resLoc = gl.getUniformLocation(program, "u_res");
        const centerLoc = gl.getUniformLocation(program, "u_center");
        const radiusLoc = gl.getUniformLocation(program, "u_radius");
        const yawLoc = gl.getUniformLocation(program, "u_yaw");
        const pitchLoc = gl.getUniformLocation(program, "u_pitch");
        const timeLoc = gl.getUniformLocation(program, "u_time");

        const anisoExt =
            gl.getExtension("EXT_texture_filter_anisotropic") ??
            gl.getExtension("WEBKIT_EXT_TEXTURE_FILTER_ANISOTROPY");
        const maxAniso = anisoExt
            ? (gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number)
            : 1;
        const maxTexSize =
            (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) || 4096;
        const maxRb =
            (gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number) || 4096;

        loadTexture(
            gl,
            "/textures/earth-day.webp",
            0,
            maxTexSize,
            maxAniso,
            anisoExt,
        );
        loadTexture(
            gl,
            "/textures/earth-night.webp",
            1,
            maxTexSize,
            maxAniso,
            anisoExt,
        );
        loadTexture(
            gl,
            "/textures/earth-clouds.webp",
            2,
            maxTexSize,
            maxAniso,
            anisoExt,
        );

        let effectiveDpr = Math.min(window.devicePixelRatio || 1, 2.5);
        let radiusPx = 900;
        let centerX = 720;
        let centerY = -600;

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const targetDpr = Math.min(window.devicePixelRatio || 1, 2.5);
            const rawW = Math.max(256, Math.round(rect.width * targetDpr));
            const rawH = Math.max(128, Math.round(rect.height * targetDpr));
            const scaleClamp = Math.min(1, maxRb / rawW, maxRb / rawH);

            const w = Math.round(rawW * scaleClamp);
            const h = Math.round(rawH * scaleClamp);
            effectiveDpr = targetDpr * scaleClamp;

            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
            }

            const vhPx = window.innerHeight * effectiveDpr;
            radiusPx = vhPx * 0.945;
            // Canvas starts 16px (-bottom-4) below viewport bottom; apex stays ~28.5vh above bottom
            const bleedPx = 16 * effectiveDpr;
            const apexPx = vhPx * 0.285 + bleedPx;
            centerX = w * 0.5;
            centerY = apexPx - radiusPx;
        };
        resize();
        window.addEventListener("resize", resize);

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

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
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

            gl.useProgram(program);
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            gl.uniform1i(dayLoc, 0);
            gl.uniform1i(nightLoc, 1);
            gl.uniform1i(cloudsLoc, 2);
            gl.uniform2f(resLoc, canvas.width, canvas.height);
            gl.uniform2f(centerLoc, centerX, centerY);
            gl.uniform1f(radiusLoc, radiusPx);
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
