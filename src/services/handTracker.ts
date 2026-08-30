import { DetectedHand, GestureType, HandPoint, HandTrackingState } from '../types';

export type HandTrackingCallback = (state: HandTrackingState) => void;

interface MediaPipeResults {
  multiHandLandmarks?: Array<Array<{ x: number; y: number; z: number }>>;
  multiHandedness?: Array<{ label: 'Left' | 'Right'; score: number }>;
}

export class HandTrackerService {
  private videoElement: HTMLVideoElement | null = null;
  private mediaStream: MediaStream | null = null;
  private handsInstance: unknown = null;
  private cameraInstance: unknown = null;
  private isRunning: boolean = false;
  private isCameraActive: boolean = false;
  private listeners: Set<HandTrackingCallback> = new Set();
  
  // Smoothing buffers (Exponential Moving Average)
  private prevLandmarks: { [handIndex: number]: HandPoint[] } = {};
  private smoothingFactor = 0.55; // 0 = raw, 1 = maximum freeze

  // Gesture state tracking & debounce
  private prevHandPositions: Array<{ x: number; y: number; time: number }> = [];
  private lastGesture: GestureType = 'NONE';
  private gestureHoldCount = 0;
  private gestureCooldown = 0;
  private isMouseMode = false;
  private mouseAimPos = { x: 0, y: 0 };
  private isMouseDown = false;
  private isRightMouseDown = false;

  public subscribe(callback: HandTrackingCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  public setMouseMode(enabled: boolean) {
    this.isMouseMode = enabled;
  }

  public getIsMouseMode(): boolean {
    return this.isMouseMode;
  }

  public updateMousePosition(clientX: number, clientY: number, innerWidth: number, innerHeight: number) {
    // Map to normalized device coordinates: -1 to 1
    const x = (clientX / innerWidth) * 2 - 1;
    const y = -(clientY / innerHeight) * 2 + 1;
    this.mouseAimPos = { x, y };

    if (this.isMouseMode) {
      this.emitMouseHandState();
    }
  }

  public updateMouseButtons(leftDown: boolean, rightDown: boolean) {
    this.isMouseDown = leftDown;
    this.isRightMouseDown = rightDown;
    if (this.isMouseMode) {
      this.emitMouseHandState();
    }
  }

  private emitMouseHandState() {
    let activeGesture: GestureType = 'POINT';
    if (this.isRightMouseDown) {
      activeGesture = 'OPEN_PALM';
    } else if (this.isMouseDown) {
      activeGesture = 'PINCH';
    }

    // Convert -1..1 to 0..1
    const normX = (this.mouseAimPos.x + 1) / 2;
    const normY = (-this.mouseAimPos.y + 1) / 2;

    const fakeHand: DetectedHand = {
      landmarks: Array(21).fill(0).map(() => ({ x: normX, y: normY, z: 0 })),
      handedness: 'Right',
      isPinching: this.isMouseDown,
      isOpenPalm: this.isRightMouseDown,
      isFist: false,
      isPointing: !this.isMouseDown && !this.isRightMouseDown,
      palmPosition: { x: normX, y: normY, z: 0 },
      indexTip: { x: normX, y: normY, z: 0 },
      thumbTip: { x: normX - 0.03, y: normY + 0.03, z: 0 },
      gesture: activeGesture,
      confidence: 1.0,
    };

    const state: HandTrackingState = {
      hands: [fakeHand],
      isTracking: true,
      primaryHand: fakeHand,
      secondaryHand: null,
      twoHandDistance: 1.0,
      twoHandsGathered: false,
      twoHandsSpread: false,
      activeGesture,
      aimPosition: this.mouseAimPos,
    };

    this.notify(state);
  }

  public async start(videoEl: HTMLVideoElement): Promise<boolean> {
    this.videoElement = videoEl;

    try {
      // 1. Request camera stream
      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      };

      this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.videoElement.srcObject = this.mediaStream;
      await this.videoElement.play();
      this.isCameraActive = true;

      // 2. Initialize MediaPipe Hands
      await this.initMediaPipe();
      this.isRunning = true;
      return true;
    } catch (err) {
      console.warn('Camera access or MediaPipe initialization failed, switching to fallback:', err);
      this.isCameraActive = false;
      this.isMouseMode = true;
      return false;
    }
  }

  private async loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.crossOrigin = 'anonymous';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(script);
    });
  }

  private async initMediaPipe() {
    try {
      // Check if global Hands or imported Hands exists
      type HandsConstructor = new (config: { locateFile: (file: string) => string }) => {
        setOptions: (options: Record<string, unknown>) => void;
        onResults: (callback: (results: MediaPipeResults) => void) => void;
        send: (input: { image: HTMLVideoElement }) => Promise<void>;
        close?: () => void;
      };

      let HandsClass: HandsConstructor | undefined = (window as unknown as { Hands?: HandsConstructor }).Hands;

      if (!HandsClass) {
        // Load via CDN fallback
        await this.loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');
        await this.loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
        HandsClass = (window as unknown as { Hands?: HandsConstructor }).Hands;
      }

      if (!HandsClass) {
        throw new Error('MediaPipe Hands library could not be loaded');
      }

      const hands = new HandsClass({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5,
      });

      hands.onResults((results: MediaPipeResults) => {
        this.processResults(results);
      });

      this.handsInstance = hands;

      // Setup frame processing loop with requestAnimationFrame for smooth fps
      const processFrame = async () => {
        if (!this.isRunning || !this.videoElement || !this.handsInstance) return;
        if (this.videoElement.readyState >= 2) {
          try {
            await (this.handsInstance as { send: (input: { image: HTMLVideoElement }) => Promise<void> }).send({
              image: this.videoElement,
            });
          } catch {
            // Frame skip
          }
        }
        if (this.isRunning) {
          requestAnimationFrame(processFrame);
        }
      };

      requestAnimationFrame(processFrame);
    } catch (err) {
      console.warn('Failed to start MediaPipe worker:', err);
      this.isMouseMode = true;
    }
  }

  private processResults(results: MediaPipeResults) {
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      this.prevLandmarks = {};
      this.notify({
        hands: [],
        isTracking: false,
        primaryHand: null,
        secondaryHand: null,
        twoHandDistance: 1.0,
        twoHandsGathered: false,
        twoHandsSpread: false,
        activeGesture: 'NONE',
        aimPosition: this.mouseAimPos,
      });
      return;
    }

    const detectedHands: DetectedHand[] = [];

    results.multiHandLandmarks.forEach((rawLandmarks, index) => {
      // 1. Smooth landmarks with Exponential Moving Average (EMA)
      const smoothed = this.smoothLandmarks(rawLandmarks, index);
      const handedness = results.multiHandedness?.[index]?.label || (index === 0 ? 'Right' : 'Left');
      const confidence = results.multiHandedness?.[index]?.score || 0.85;

      // 2. Extract key points
      const wrist = smoothed[0];
      const thumbTip = smoothed[4];
      const indexTip = smoothed[8];
      const indexPip = smoothed[6];
      const middleTip = smoothed[12];
      const middlePip = smoothed[10];
      const ringTip = smoothed[16];
      const ringPip = smoothed[14];
      const pinkyTip = smoothed[20];
      const pinkyPip = smoothed[18];
      const palmCenter = smoothed[9]; // MCP middle joint roughly center of palm

      // 3. Measure geometric distances
      const pinchDist = this.getDistance3D(thumbTip, indexTip);
      const isPinching = pinchDist < 0.085;

      // Extended fingers check
      const isIndexExtended = indexTip.y < indexPip.y - 0.03;
      const isMiddleExtended = middleTip.y < middlePip.y - 0.03;
      const isRingExtended = ringTip.y < ringPip.y - 0.03;
      const isPinkyExtended = pinkyTip.y < pinkyPip.y - 0.03;

      const extendedCount = (isIndexExtended ? 1 : 0) + (isMiddleExtended ? 1 : 0) + (isRingExtended ? 1 : 0) + (isPinkyExtended ? 1 : 0);

      const isOpenPalm = extendedCount >= 4;
      const isFist = extendedCount === 0 && !isPinching;
      const isPointing = isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended;

      // 4. Gesture determination
      let gesture: GestureType = 'NONE';
      if (isPinching) {
        gesture = 'PINCH';
      } else if (isOpenPalm) {
        gesture = 'OPEN_PALM';
      } else if (isFist) {
        gesture = 'FIST';
      } else if (isPointing) {
        gesture = 'POINT';
      }

      detectedHands.push({
        landmarks: smoothed,
        handedness,
        isPinching,
        isOpenPalm,
        isFist,
        isPointing,
        palmPosition: palmCenter,
        indexTip,
        thumbTip,
        gesture,
        confidence,
      });
    });

    const primaryHand = detectedHands[0] || null;
    const secondaryHand = detectedHands[1] || null;

    let twoHandDistance = 1.0;
    let twoHandsGathered = false;
    let twoHandsSpread = false;

    if (primaryHand && secondaryHand) {
      twoHandDistance = this.getDistance3D(primaryHand.palmPosition, secondaryHand.palmPosition);
      twoHandsGathered = twoHandDistance < 0.22;
      twoHandsSpread = twoHandDistance > 0.48;
    }

    // Determine aggregate active gesture & motion velocity
    let overallGesture: GestureType = primaryHand ? primaryHand.gesture : 'NONE';

    if (twoHandsSpread) {
      overallGesture = 'TWO_HANDS_SPREAD';
    } else if (twoHandsGathered) {
      overallGesture = 'TWO_HANDS_GATHER';
    } else if (primaryHand) {
      // Check for motion swipes
      const now = performance.now();
      this.prevHandPositions.push({ x: primaryHand.indexTip.x, y: primaryHand.indexTip.y, time: now });
      if (this.prevHandPositions.length > 10) {
        this.prevHandPositions.shift();
      }

      if (this.prevHandPositions.length >= 5) {
        const oldest = this.prevHandPositions[0];
        const newest = this.prevHandPositions[this.prevHandPositions.length - 1];
        const dt = (newest.time - oldest.time) / 1000;
        if (dt > 0.05 && dt < 0.4) {
          const vx = (newest.x - oldest.x) / dt;
          const vy = (newest.y - oldest.y) / dt;

          if (vy > 1.8 && Math.abs(vx) < 1.0) {
            // Rapid downward vertical swipe
            overallGesture = 'LIGHTNING_SWIPE';
          } else if (vx > 1.6) {
            overallGesture = 'SWIPE_RIGHT';
          } else if (vx < -1.6) {
            overallGesture = 'SWIPE_LEFT';
          }
        }
      }
    }

    // Debounce & stabilize gestures
    if (overallGesture === this.lastGesture) {
      this.gestureHoldCount++;
    } else {
      this.gestureHoldCount = 1;
      this.lastGesture = overallGesture;
    }

    // Aim position: Map primary hand index tip (0..1) to NDC (-1..1) with camera mirroring
    let aimX = 0;
    let aimY = 0;
    if (primaryHand) {
      // Mirror X so natural mirror motion applies
      aimX = (1 - primaryHand.indexTip.x) * 2 - 1;
      aimY = -(primaryHand.indexTip.y * 2 - 1);
    }

    const trackingState: HandTrackingState = {
      hands: detectedHands,
      isTracking: true,
      primaryHand,
      secondaryHand,
      twoHandDistance,
      twoHandsGathered,
      twoHandsSpread,
      activeGesture: this.gestureHoldCount >= 2 ? overallGesture : this.lastGesture,
      aimPosition: { x: aimX, y: aimY },
    };

    this.notify(trackingState);
  }

  private smoothLandmarks(raw: Array<{ x: number; y: number; z: number }>, handIndex: number): HandPoint[] {
    const prev = this.prevLandmarks[handIndex];
    if (!prev || prev.length !== raw.length) {
      this.prevLandmarks[handIndex] = raw.map(p => ({ x: p.x, y: p.y, z: p.z }));
      return this.prevLandmarks[handIndex];
    }

    const smoothed = raw.map((curr, i) => {
      const p = prev[i];
      return {
        x: p.x * this.smoothingFactor + curr.x * (1 - this.smoothingFactor),
        y: p.y * this.smoothingFactor + curr.y * (1 - this.smoothingFactor),
        z: p.z * this.smoothingFactor + curr.z * (1 - this.smoothingFactor),
      };
    });

    this.prevLandmarks[handIndex] = smoothed;
    return smoothed;
  }

  private getDistance3D(p1: HandPoint, p2: HandPoint): number {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    const dz = (p1.z - p2.z) * 0.5;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  private notify(state: HandTrackingState) {
    this.listeners.forEach(cb => cb(state));
  }

  public stop() {
    this.isRunning = false;
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
    this.isCameraActive = false;
    this.prevLandmarks = {};
  }
}

export const handTracker = new HandTrackerService();
