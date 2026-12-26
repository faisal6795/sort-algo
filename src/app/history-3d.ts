import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  BoxGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  MathUtils,
  Matrix4,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { Racer } from './algorithm';
import { Player } from './player';
import { Run, frameAt } from './run';

/** Longer sorts are sampled down to this many rows. */
const MAX_ROWS = 120;
const LANE_WIDTH = 40;
const LANE_GAP = 8;
const HEIGHT = 15;
const MAX_LENGTH = 66;
const MAX_ROW_DEPTH = 3;

const LOW = new Color('#075263');
const HIGH = new Color('#7fe3f2');
const PRESENT = new Color('#febc0a');
const COMPARE = new Color('#00b8d4');
const WRITE = new Color('#ff5a5f');
const DONE = new Color('#35c500');

interface Lane {
  run: Run;
  x: number;
  max: number;
  /** The step each row of `past` shows. */
  rowSteps: number[];
  past: InstancedMesh;
  present: InstancedMesh;
  label: CSS2DObject | null;
}

/** Each moment of the sort becomes a row of bars, so the whole sort forms a landscape. */
@Component({
  selector: 'app-history-3d',
  template: `
    @if (failed()) {
      <p>3D needs WebGL, which this browser has turned off or doesn't support. Switch to 2D.</p>
    } @else {
      <div #stage class="scene" role="img" [attr.aria-label]="label()"></div>
      <button type="button" class="button" (click)="resetView()">Reset view</button>
    }
  `,
  styleUrl: './history-3d.scss',
})
export class History3d {
  readonly racers = input.required<Racer[]>();

  private readonly player = inject(Player);
  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly ready = signal(false);
  protected readonly failed = signal(false);
  protected readonly label = computed(
    () =>
      `3D history of ${this.racers()
        .map(({ algorithm }) => algorithm.name)
        .join(', ')} sort. Earlier steps are further back.`,
  );

  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(35, 1, 1, 2000);
  private readonly box = new BoxGeometry().translate(0, 0.5, 0);
  private readonly material = new MeshLambertMaterial();
  private readonly labels = new CSS2DRenderer();
  private renderer?: WebGLRenderer;
  private controls?: OrbitControls;
  private lanes: Lane[] = [];
  private resizeObserver?: ResizeObserver;
  private built?: Racer[];
  private stepsPerRow = 1;
  private rowDepth = 1;
  private length = 1;

  constructor() {
    afterNextRender(() => this.start());
    effect(() => {
      const racers = this.racers();
      const position = this.player.position();
      if (!this.ready()) return;
      if (racers !== this.built) this.build(racers);
      this.show(position);
    });
    inject(DestroyRef).onDestroy(() => {
      this.resizeObserver?.disconnect();
      this.clear();
      this.controls?.dispose();
      this.box.dispose();
      this.material.dispose();
      this.renderer?.dispose();
    });
  }

  protected resetView(): void {
    if (!this.controls) return;
    const { controls, camera } = this;
    const width = this.lanes.length * (LANE_WIDTH + LANE_GAP) - LANE_GAP;
    // Wide races are seen more from the front, so the far lanes don't shrink.
    const direction = new Vector3(this.lanes.length > 2 ? -0.2 : -0.55, 0.7, 1).normalize();
    controls.target.set(0, HEIGHT / 3, 0);
    camera.position.copy(controls.target).add(direction);
    camera.lookAt(controls.target);
    camera.updateMatrixWorld();

    // Back away until every corner of the scene is inside the view.
    const tangent = Math.tan(MathUtils.degToRad(camera.fov) / 2);
    let distance = 0;
    for (const x of [-width / 2, width / 2]) {
      for (const y of [0, HEIGHT]) {
        for (const z of [-this.length / 2, this.length / 2]) {
          const corner = camera.worldToLocal(new Vector3(x, y, z));
          const reach = Math.max(Math.abs(corner.x) / camera.aspect, Math.abs(corner.y)) / tangent;
          distance = Math.max(distance, reach + corner.z);
        }
      }
    }
    camera.position.copy(controls.target).addScaledVector(direction, distance * 1.08);
    this.controls.update();
    this.render();
  }

  private start(): void {
    const stage = this.stage()!.nativeElement;
    try {
      this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      this.failed.set(true);
      return;
    }
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.labels.domElement.className = 'labels';
    this.labels.domElement.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    // Out of the layout, so the canvas can't resize the element it is measured from.
    this.renderer.domElement.style.position = 'absolute';
    stage.append(this.renderer.domElement, this.labels.domElement);

    const sun = new DirectionalLight('#ffffff', 2.4);
    sun.position.set(-3, 6, 4);
    this.scene.add(sun, new HemisphereLight('#ffffff', '#5b8791', 1.6));

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.maxPolarAngle = Math.PI / 2;
    this.controls.addEventListener('change', () => this.render());

    this.resizeObserver = new ResizeObserver(() => this.resize(stage));
    this.resizeObserver.observe(stage);
    this.resize(stage);
    this.ready.set(true);
  }

  private resize({ clientWidth, clientHeight }: HTMLElement): void {
    if (!clientWidth || !clientHeight) return;
    this.renderer!.setSize(clientWidth, clientHeight);
    this.labels.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  private build(racers: Racer[]): void {
    const laneCount = this.lanes.length;
    const length = this.length;
    this.clear();
    this.built = racers;

    // All lanes share one scale, so a shorter landscape means a quicker sort.
    const longest = Math.max(1, ...racers.map(({ run }) => run.steps.length));
    this.stepsPerRow = Math.max(1, longest / MAX_ROWS);
    const rows = Math.ceil(longest / this.stepsPerRow) + 2;
    this.length = Math.min(rows * MAX_ROW_DEPTH, MAX_LENGTH);
    this.rowDepth = this.length / rows;
    this.lanes = racers.map((racer, i) => this.buildLane(racer, i, racers.length));
    // Otherwise keep the angle the user chose.
    if (racers.length !== laneCount || this.length !== length) this.resetView();
  }

  private buildLane({ algorithm, run }: Racer, index: number, count: number): Lane {
    const max = Math.max(...frameAt(run, 0));
    const x = (index - (count - 1) / 2) * (LANE_WIDTH + LANE_GAP);
    const rows = Math.ceil(run.steps.length / this.stepsPerRow) + 1;
    const rowSteps = Array.from({ length: rows }, (_, row) =>
      Math.min(Math.round(row * this.stepsPerRow), run.steps.length),
    );
    const past = new InstancedMesh(this.box, this.material, rows * run.size);
    const present = new InstancedMesh(this.box, this.material, run.size);
    // Three.js caches the bounds from the first frame, when few rows are visible.
    past.frustumCulled = present.frustumCulled = false;

    const color = new Color();
    rowSteps.forEach((step, row) => {
      frameAt(run, step).forEach((value, i) => {
        const at = row * run.size + i;
        past.setMatrixAt(at, this.barMatrix(run.size, x, i, value / max, this.rowZ(row)));
        past.setColorAt(at, color.lerpColors(LOW, HIGH, value / max));
      });
    });
    this.scene.add(past, present);

    let label: CSS2DObject | null = null;
    if (count > 1) {
      const element = document.createElement('span');
      element.textContent = algorithm.name;
      label = new CSS2DObject(element);
      this.scene.add(label);
    }
    return { run, x, max, rowSteps, past, present, label };
  }

  private show(position: number): void {
    for (const { run, x, max, rowSteps, past, present, label } of this.lanes) {
      const at = Math.min(position, run.steps.length);
      const firstHidden = rowSteps.findIndex((step) => step > at);
      past.count = (firstHidden < 0 ? rowSteps.length : firstHidden) * run.size;

      const z = this.rowZ(at / this.stepsPerRow + 1);
      const step = position <= run.steps.length ? run.steps[at - 1] : undefined;
      const finished = at === run.steps.length;
      frameAt(run, at).forEach((value, i) => {
        const active = step && (step.a === i || (step.type !== 'set' && step.b === i));
        const highlight = step?.type === 'compare' ? COMPARE : WRITE;
        present.setMatrixAt(i, this.barMatrix(run.size, x, i, value / max, z));
        present.setColorAt(i, finished ? DONE : active ? highlight : PRESENT);
      });
      present.instanceMatrix.needsUpdate = true;
      present.instanceColor!.needsUpdate = true;
      label?.position.set(x, 0, z + 5);
    }
    this.render();
  }

  private rowZ(row: number): number {
    return row * this.rowDepth - this.length / 2;
  }

  private barMatrix(size: number, x: number, i: number, height: number, z: number): Matrix4 {
    const width = LANE_WIDTH / size;
    return new Matrix4()
      .makeScale(width * 0.86, height * HEIGHT, this.rowDepth)
      .setPosition(x + (i + 0.5) * width - LANE_WIDTH / 2, 0, z);
  }

  private clear(): void {
    for (const { past, present, label } of this.lanes) {
      this.scene.remove(past, present);
      past.dispose();
      present.dispose();
      label?.removeFromParent();
    }
    this.lanes = [];
  }

  private render(): void {
    this.renderer?.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
  }
}
