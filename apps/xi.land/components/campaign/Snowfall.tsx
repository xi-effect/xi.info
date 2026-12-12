'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import { useMediaQuery } from '@xipkg/utils';

import { useCampaign } from './CampaignProvider';
import { useSnowPreference } from './SnowPreference';
import { SNOWFLAKE_SOURCES } from './snowflakeArt';

/** Тёмная и светлая заливка одной снежинки, чтобы сохранился рисунок. */
const SNOW_PALETTES = [
  { dark: '#3140AA', light: '#6D7BE6' },
  { dark: '#3C6EBE', light: '#8EBEFF' },
  { dark: '#D5DEEC', light: '#FFFFFF' },
] as const;

const PRICES_SHAPES = [1, 4, 7, 10, 12];

type WeatherT = {
  count: number;
  wind: [number, number];
  opacity: [number, number];
  speed: [number, number];
};

/** Спокойный снег, боковой ветер и более густой заряд. */
const PRICES_WEATHER: WeatherT[] = [
  { count: 46, wind: [-0.25, 0.45], opacity: [0.4, 0.75], speed: [0.2, 0.9] },
  { count: 72, wind: [0.35, 1.6], opacity: [0.6, 0.95], speed: [0.45, 1.7] },
  { count: 88, wind: [-1.5, -0.25], opacity: [0.7, 1], speed: [0.7, 2.1] },
  { count: 54, wind: [-0.2, 0.7], opacity: [0.45, 0.82], speed: [0.3, 1.15] },
];

const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;

const randomBetween = (min: number, max: number) => lerp(min, max, Math.random());

type FlakeT = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  wind: number;
  nextSpeed: number;
  nextWind: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  nextOpacity: number;
  image: HTMLImageElement;
};

const smooth = (progress: number) => progress * progress * (3 - 2 * progress);

const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|softpipe|lavapipe|microsoft basic render|software rasterizer|mesa offscreen|virtualbox/i;

let hardwareGraphics: boolean | null = null;

/** Контекст с failIfMajorPerformanceCaveat не создаётся на программном рендере. */
const hasHardwareGraphics = () => {
  if (hardwareGraphics !== null) return hardwareGraphics;

  try {
    const canvas = document.createElement('canvas');
    const attributes = {
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'high-performance' as const,
    };
    const gl = (canvas.getContext('webgl', attributes) ||
      canvas.getContext('experimental-webgl', attributes)) as WebGLRenderingContext | null;

    if (!gl) {
      hardwareGraphics = false;
      return false;
    }

    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) ?? '') : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    hardwareGraphics = !SOFTWARE_RENDERER.test(renderer);
  } catch {
    hardwareGraphics = true;
  }

  return hardwareGraphics;
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('snowflake'));
    image.src = src;
  });

const tintSvg = (markup: string, dark: string, light: string) =>
  markup
    .replace(/#202D5E/gi, dark)
    .replace(/#536DA0/gi, light)
    .replace(/#000001/gi, light);

const loadTintedImages = async (shapes: readonly number[]) => {
  const urls: string[] = [];

  const images = await Promise.all(
    shapes.flatMap((shape) => {
      const src = SNOWFLAKE_SOURCES[shape - 1];
      return SNOW_PALETTES.map(async (palette) => {
        const markup = await fetch(src).then((response) => response.text());
        const url = URL.createObjectURL(
          new Blob([tintSvg(markup, palette.dark, palette.light)], { type: 'image/svg+xml' }),
        );
        urls.push(url);
        return loadImage(url);
      });
    }),
  );

  return { images, urls };
};

export const Snowfall = () => {
  const campaign = useCampaign();
  const { enabled: snowOn } = useSnowPreference();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isPrices = pathname === '/prices';
  const [images, setImages] = useState<HTMLImageElement[] | null>(null);
  const [weather, setWeather] = useState(PRICES_WEATHER[0]);
  const [pageHeight, setPageHeight] = useState(0);
  const [graphicsOk, setGraphicsOk] = useState<boolean | null>(null);
  const [runtimeOff, setRuntimeOff] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const weatherRef = useRef(weather);
  const pageHeightRef = useRef(0);
  const isMobileRef = useRef(isMobile);
  const budgetRef = useRef(1);
  weatherRef.current = weather;
  isMobileRef.current = isMobile;
  const canSnow =
    graphicsOk === true &&
    !runtimeOff &&
    !isMobile &&
    snowOn &&
    isPrices &&
    campaign.snow &&
    !reduceMotion;

  useEffect(() => {
    if (isMobile || !snowOn || !isPrices || !campaign.snow || reduceMotion) return;
    setGraphicsOk(hasHardwareGraphics());
  }, [isMobile, snowOn, isPrices, campaign.snow, reduceMotion]);

  useEffect(() => {
    if (!canSnow) return;

    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      const phaseLength = 40;
      const index = Math.floor(step / phaseLength) % PRICES_WEATHER.length;
      const next = (index + 1) % PRICES_WEATHER.length;
      const progress = smooth((step % phaseLength) / phaseLength);
      const from = PRICES_WEATHER[index];
      const to = PRICES_WEATHER[next];

      setWeather({
        count: Math.max(16, Math.round(lerp(from.count, to.count, progress))),
        wind: [lerp(from.wind[0], to.wind[0], progress), lerp(from.wind[1], to.wind[1], progress)],
        opacity: [
          lerp(from.opacity[0], to.opacity[0], progress),
          lerp(from.opacity[1], to.opacity[1], progress),
        ],
        speed: [
          lerp(from.speed[0], to.speed[0], progress),
          lerp(from.speed[1], to.speed[1], progress),
        ],
      });
    }, 300);

    return () => window.clearInterval(timer);
  }, [canSnow]);

  useEffect(() => {
    if (!canSnow) return;

    let cancelled = false;
    const objectUrls: string[] = [];

    loadTintedImages(PRICES_SHAPES)
      .then((result) => {
        objectUrls.push(...result.urls);
        if (cancelled) {
          objectUrls.forEach((url) => URL.revokeObjectURL(url));
          return;
        }
        setImages(result.images);
      })
      .catch(() => {
        if (!cancelled) setImages([]);
      });

    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
      setImages(null);
    };
  }, [canSnow]);

  useEffect(() => {
    if (!canSnow || !images?.length) return;

    const measure = () => {
      const layer = layerRef.current;
      let bottom = 0;

      for (const child of document.body.children) {
        if (child === layer) continue;
        const rect = child.getBoundingClientRect();
        bottom = Math.max(bottom, rect.bottom + window.scrollY);
      }

      const next = Math.min(20_000, Math.ceil(bottom));
      pageHeightRef.current = next;
      setPageHeight((current) => (current === next ? current : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [canSnow, images]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canSnow || !canvas || !images?.length) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const flakes: FlakeT[] = [];
    let frame = 0;
    let last = performance.now();
    let stopped = false;
    let sampled = 0;
    let slow = 0;

    const makeFlake = (width: number, height: number): FlakeT => {
      const current = weatherRef.current;
      const [minRadius, maxRadius] = isMobileRef.current ? [14, 24] : [18, 36];

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: randomBetween(minRadius, maxRadius),
        speed: randomBetween(current.speed[0], current.speed[1]),
        wind: randomBetween(current.wind[0], current.wind[1]),
        nextSpeed: randomBetween(current.speed[0], current.speed[1]),
        nextWind: randomBetween(current.wind[0], current.wind[1]),
        rotation: Math.random() * 360,
        rotationSpeed: randomBetween(-1, 1),
        opacity: randomBetween(current.opacity[0], current.opacity[1]),
        nextOpacity: randomBetween(current.opacity[0], current.opacity[1]),
        image: images[Math.floor(Math.random() * images.length)],
      };
    };

    const tick = (now: number) => {
      if (stopped) return;

      const elapsed = now - last;
      last = now;
      // Кадр после фона не показывает скорость устройства.
      if (elapsed > 250) {
        requestAnimationFrame(tick);
        return;
      }

      sampled += 1;
      if (sampled > 30 && elapsed > 40) slow += 1;
      if (sampled >= 90) {
        const slowShare = slow / (sampled - 30);
        sampled = 0;
        slow = 0;

        if (slowShare > 0.5) {
          if (budgetRef.current <= 0.4) {
            setRuntimeOff(true);
            return;
          }
          budgetRef.current = 0.4;
        }
      }

      const frames = Math.min(2.5, elapsed / (1000 / 60)) || 1;
      frame += 1;

      const layer = layerRef.current;
      const width = layer?.clientWidth || window.innerWidth;
      const height = pageHeightRef.current || layer?.clientHeight || window.innerHeight;

      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      const current = weatherRef.current;
      const density = height / Math.max(window.innerHeight, 1);
      const target = Math.min(
        480,
        Math.max(12, Math.round(current.count * density * budgetRef.current)),
      );

      while (flakes.length < target) flakes.push(makeFlake(width, height));
      if (flakes.length > target) flakes.splice(target);

      context.clearRect(0, 0, width, height);

      const retarget = frame % 90 === 0;

      for (const flake of flakes) {
        if (retarget) {
          flake.nextSpeed = randomBetween(current.speed[0], current.speed[1]);
          flake.nextWind = randomBetween(current.wind[0], current.wind[1]);
          flake.nextOpacity = randomBetween(current.opacity[0], current.opacity[1]);
        }

        flake.speed = lerp(flake.speed, flake.nextSpeed, 0.02 * frames);
        flake.wind = lerp(flake.wind, flake.nextWind, 0.02 * frames);
        flake.opacity = lerp(flake.opacity, flake.nextOpacity, 0.02 * frames);
        flake.y += flake.speed * frames;
        flake.x += flake.wind * frames;
        flake.rotation += flake.rotationSpeed * frames;

        if (flake.y - flake.radius > height) flake.y = -flake.radius;
        if (flake.x > width + flake.radius) flake.x = -flake.radius;
        else if (flake.x < -flake.radius) flake.x = width + flake.radius;

        context.save();
        context.globalAlpha = flake.opacity;
        context.translate(flake.x, flake.y);
        context.rotate((flake.rotation * Math.PI) / 180);
        context.drawImage(
          flake.image,
          -flake.radius / 2,
          -flake.radius / 2,
          flake.radius,
          flake.radius,
        );
        context.restore();
      }

      requestAnimationFrame(tick);
    };

    const animation = requestAnimationFrame(tick);

    return () => {
      stopped = true;
      cancelAnimationFrame(animation);
    };
  }, [canSnow, images]);

  if (!canSnow || !images?.length) return null;

  return (
    <div
      ref={layerRef}
      className="land-snowfall pointer-events-none absolute top-0 left-0 z-30 w-full overflow-hidden"
      style={{ height: pageHeight }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute top-0 left-0 h-full w-full" />
    </div>
  );
};
