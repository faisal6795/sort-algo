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
  output,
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
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  Spherical,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BAR_FILL } from './bars';
import { barColour, scale } from './colour';
import { Player } from './player';
import { Run, frameAt } from './run';

/** Longer sorts are sampled down to this many rows. */
const MAX_ROWS = 120;
const WIDTH = 40;
const HEIGHT = 15;
const MAX_LENGTH = 66;
const MAX_ROW_DEPTH = 3;
/** How far one arrow key press turns the scene, in radians. */
const TURN = 0.12;
/** The turn between the flat bars and the landscape. */
const MORPH_MS = 900;

/** Each moment of the sort becomes a row of bars, so the whole sort forms a landscape. */
@Component({
  selector: 'app-history-3d',
  template: `
    <div
      #stage
      class="scene"
      role="application"
      tabindex="0"
      [attr.aria-label]="label()"
      (keydown)="turn($event)"
    ></div>
    @if (moved() && !flat()) {
      <button type="button" class="button" (click)="resetView()">Reset view</button>
    }
  `,
  styleUrl: './history-3d.scss',
})
export class History3d {
  readonly run = input.required<Run>();
  readonly name = input.required<string>();
  /** Steps in the longest run on screen. Sharing it makes a shorter landscape mean a quicker sort. */
  readonly longest = input.required<number>();
  /** Show the scene from the front, exactly over the flat bars. */
  readonly flat = input(false);
  /** Start from the flat bars and turn into the landscape. */
  readonly unfold = input(false);
  /** The turn to or from the flat bars is over. */
  readonly settled = output<void>();
  /** The browser has no WebGL. */
  readonly unsupported = output<void>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly player = inject(Player);
  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly ready = signal(false);
  protected readonly moved = signal(false);
  protected readonly label = computed(
    () => `3D history of ${this.name()} sort, oldest steps at the back. Arrow keys turn it.`,
  );

  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(20, 1, 1, 2000);
  private readonly box = new BoxGeometry().translate(0, 0.5, 0);
  private readonly material = new MeshLambertMaterial();
  /** 1 shows the plain colours of the flat bars, 0 the lit ones. */
  private readonly flatness = { value: 0 };
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly ground = new Mesh(
    new PlaneGeometry(600, 600).rotateX(-Math.PI / 2),
    new ShadowMaterial({ opacity: 0.2 }),
  );
  private readonly sun = new DirectionalLight('#ffffff', 2.5);
  private readonly compare = new Color();
  private readonly write = new Color();
  private readonly systemTheme = matchMedia('(prefers-color-scheme: dark)');
  private readonly onTheme = () => this.readTheme();
  /** The theme button sets a style on the page itself. */
  private readonly pageTheme = new MutationObserver(this.onTheme);
  private renderer?: WebGLRenderer;
  private controls?: OrbitControls;
  private past?: InstancedMesh;
  private present?: InstancedMesh;
  private resizeObserver?: ResizeObserver;
  private max = 1;
  /** The step each row of `past` shows. */
  private rowSteps: number[] = [];
  private colourOf = (_: number) => '';
  private stepsPerRow = 1;
  private rowDepth = 1;
  private length = 1;
  private front = 0;
  /** Where the bars that show the current step stand. */
  private now = 0;
  /** From 0, the flat bars, to 1, the landscape. */
  private progress = 1;
  private frame = 0;
  /** The flat bars on the page: pixels per unit, and their height next to the 3D ones. */
  private page = { scale: 1, height: 1 };

  /** Stands still once this run is finished, so its picture isn't drawn again. */
  private readonly at = computed(() => Math.min(this.player.position(), this.run().steps.length));

  constructor() {
    afterNextRender(() => this.start());
    effect(() => {
      if (this.ready()) this.build(this.run(), this.longest());
    });
    effect(() => {
      if (this.ready()) this.show(this.run(), this.at());
    });
    effect(() => {
      this.flat();
      if (this.ready()) this.morph();
    });
    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.frame);
      this.resizeObserver?.disconnect();
      this.clear();
      this.controls?.dispose();
      this.box.dispose();
      this.material.dispose();
      this.ground.geometry.dispose();
      this.ground.material.dispose();
      this.sun.dispose();
      this.pageTheme.disconnect();
      this.systemTheme.removeEventListener('change', this.onTheme);
      this.renderer?.dispose();
      // Browsers allow only a few of these at once, and would drop one still on screen.
      this.renderer?.forceContextLoss();
    });
  }

  protected resetView(): void {
    this.moved.set(false);
    this.render();
  }

  /** Frame everything between the back row and `front`, which moves forward as the sort plays. */
  private fit(): void {
    if (!this.controls) return;
    const { controls, camera, front } = this;
    const back = -this.length / 2;
    // A wide, short space suits a lower angle.
    const direction = new Vector3(-0.55, camera.aspect > 1.6 ? 0.5 : 0.7, 1).normalize();
    controls.target.set(0, HEIGHT / 3, (back + front) / 2);
    camera.position.copy(controls.target).add(direction);
    camera.lookAt(controls.target);
    camera.updateMatrixWorld();

    // Back away until every corner of the scene is inside the view.
    const tangent = Math.tan(MathUtils.degToRad(camera.fov) / 2);
    let distance = 0;
    for (const x of [-WIDTH / 2, WIDTH / 2]) {
      for (const y of [0, HEIGHT]) {
        for (const z of [back, front]) {
          const corner = camera.worldToLocal(new Vector3(x, y, z));
          const reach = Math.max(Math.abs(corner.x) / camera.aspect, Math.abs(corner.y)) / tangent;
          distance = Math.max(distance, reach + corner.z);
        }
      }
    }
    camera.position.copy(controls.target).addScaledVector(direction, distance * 1.12);
  }

  /** Turn towards the view that `flat` asks for, from wherever the last turn got to. */
  private morph(): void {
    cancelAnimationFrame(this.frame);
    const goal = this.flat() ? 0 : 1;
    let last: number | undefined;
    const tick = (time: number) => {
      if (last === undefined) this.measure();
      const passed = this.reducedMotion.matches
        ? 1
        : Math.min(time - (last ?? time), 50) / MORPH_MS;
      last = time;
      this.progress = MathUtils.clamp(this.progress + (goal ? passed : -passed), 0, 1);
      this.redraw();
      if (this.progress === goal) this.settled.emit();
      else this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private measure(): void {
    const bars = [...this.host.parentElement!.querySelectorAll('app-bars .bar')].map((bar) =>
      bar.getBoundingClientRect(),
    );
    if (bars.length < 2) return;
    const space = (bars.at(-1)!.left - bars[0].left) / (bars.length - 1);
    const scale = (space * bars.length) / WIDTH;
    const tallest = Math.max(...bars.map(({ height }) => height));
    this.page = { scale, height: tallest / scale / HEIGHT };
  }

  private get turned(): number {
    return MathUtils.smootherstep(this.progress, 0, 1);
  }

  /** Move the camera part of the way to where the front row covers the flat bars. */
  private flatten(turned: number): void {
    const { camera, now, page } = this;
    const { target } = this.controls!;
    const view = new Spherical().setFromVector3(camera.position.clone().sub(target));
    const height = this.stage()!.nativeElement.clientHeight / page.scale;
    const distance = height / 2 / Math.tan(MathUtils.degToRad(camera.fov) / 2);
    const centre = new Vector3(0, height / 2, now).lerp(target, turned);
    view.set(
      MathUtils.lerp(distance, view.radius, turned),
      MathUtils.lerp(Math.PI / 2, view.phi, turned),
      view.theta * turned,
    );
    camera.position.setFromSpherical(view).add(centre);
    camera.lookAt(centre);
  }

  protected turn(event: KeyboardEvent): void {
    const [across, up] =
      { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key] ??
      [];
    if (across === undefined || !this.controls?.enabled) return;
    event.preventDefault();
    const { target } = this.controls;
    const angle = new Spherical().setFromVector3(this.camera.position.clone().sub(target));
    angle.theta += across * TURN;
    angle.phi = MathUtils.clamp(angle.phi + up * TURN, 0.05, Math.PI / 2);
    this.camera.position.setFromSpherical(angle).add(target);
    this.moved.set(true);
    this.controls.update();
  }

  private start(): void {
    const stage = this.stage()!.nativeElement;
    try {
      this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      this.unsupported.emit();
      return;
    }
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    // Out of the layout, so the canvas can't resize the element it is measured from.
    this.renderer.domElement.style.position = 'absolute';
    stage.append(this.renderer.domElement);
    // Three.js recovers its own state first, but doesn't draw.
    this.renderer.domElement.addEventListener('webglcontextrestored', () => this.redraw());

    this.material.onBeforeCompile = (shader) => {
      shader.uniforms['flatness'] = this.flatness;
      shader.fragmentShader = `uniform float flatness;\n${shader.fragmentShader}`.replace(
        '#include <opaque_fragment>',
        'outgoingLight = mix(outgoingLight, diffuseColor.rgb, flatness);\n#include <opaque_fragment>',
      );
    };
    if (this.flat() || this.unfold()) this.progress = 0;

    this.renderer.shadowMap.enabled = true;
    this.ground.receiveShadow = true;
    this.sun.position.set(-50, 80, 15);
    this.sun.castShadow = true;
    const { shadow } = this.sun;
    shadow.mapSize.set(2048, 2048);
    shadow.radius = 4;
    shadow.normalBias = 0.1;
    // Turning the view doesn't move shadows, so they are redrawn only when the bars change.
    shadow.autoUpdate = false;
    Object.assign(shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 200 });
    this.scene.add(this.sun, this.ground, new HemisphereLight('#ffffff', '#c3c7ce', 2.1));

    this.pageTheme.observe(document.documentElement, { attributeFilter: ['style'] });
    this.systemTheme.addEventListener('change', this.onTheme);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.maxPolarAngle = Math.PI / 2;
    // Not on 'start', which a plain click also sends.
    this.controls.addEventListener('change', () => {
      this.moved.set(true);
      this.render();
    });

    this.resizeObserver = new ResizeObserver(() => this.resize(stage));
    this.resizeObserver.observe(stage);
    this.resize(stage);
    this.readTheme();
    this.ready.set(true);
  }

  private resize({ clientWidth, clientHeight }: HTMLElement): void {
    if (!clientWidth || !clientHeight) return;
    this.renderer!.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    this.measure();
    this.redraw();
  }

  private build(run: Run, longest: number): void {
    this.clear();

    this.stepsPerRow = Math.max(1, longest / MAX_ROWS);
    const deepest = Math.ceil(longest / this.stepsPerRow) + 2;
    this.length = Math.min(deepest * MAX_ROW_DEPTH, MAX_LENGTH);
    this.rowDepth = this.length / deepest;

    const first = frameAt(run, 0);
    const toScale = scale(first);
    this.max = Math.max(...first);
    this.colourOf = (value) => barColour(toScale(value));

    const rows = Math.ceil(run.steps.length / this.stepsPerRow) + 1;
    this.rowSteps = Array.from({ length: rows }, (_, row) =>
      Math.min(Math.round(row * this.stepsPerRow), run.steps.length),
    );
    const past = new InstancedMesh(this.box, this.material, rows * run.size);
    const present = new InstancedMesh(this.box, this.material, run.size);
    // Three.js caches the bounds from the first frame, when few rows are visible.
    past.frustumCulled = present.frustumCulled = false;
    past.castShadow = past.receiveShadow = true;
    present.castShadow = present.receiveShadow = true;

    const color = new Color();
    this.rowSteps.forEach((step, row) => {
      frameAt(run, step).forEach((value, i) => {
        const at = row * run.size + i;
        past.setMatrixAt(at, this.barMatrix(run.size, i, value, this.rowZ(row)));
        past.setColorAt(at, color.set(this.colourOf(value)));
      });
    });
    this.scene.add(past, present);
    this.past = past;
    this.present = present;
  }

  private show(run: Run, at: number): void {
    const { past, present, rowSteps } = this;
    if (!past || !present) return;
    const firstHidden = rowSteps.findIndex((step) => step > at);
    past.count = (firstHidden < 0 ? rowSteps.length : firstHidden) * run.size;

    this.now = this.rowZ(at / this.stepsPerRow + 1);
    const step = at < run.steps.length ? run.steps[at - 1] : undefined;
    const color = new Color();
    frameAt(run, at).forEach((value, i) => {
      const active = step && (step.a === i || (step.type !== 'set' && step.b === i));
      const highlight = step?.type === 'compare' ? this.compare : this.write;
      present.setMatrixAt(i, this.barMatrix(run.size, i, value, this.now));
      present.setColorAt(i, active ? highlight : color.set(this.colourOf(value)));
    });
    present.instanceMatrix.needsUpdate = true;
    present.instanceColor!.needsUpdate = true;
    this.sun.shadow.needsUpdate = true;
    // This run's own position, so a finished racer keeps its size while the others play on.
    this.front = this.rowZ(at / this.stepsPerRow + 2);
    this.render();
    // Hides the flat bars, see app.scss.
    this.host.classList.add('drawn');
  }

  private readTheme(): void {
    const style = getComputedStyle(this.stage()!.nativeElement);
    this.compare.set(style.getPropertyValue('--compare'));
    this.write.set(style.getPropertyValue('--write'));
    this.redraw();
  }

  private redraw(): void {
    if (this.ready()) this.show(this.run(), this.at());
  }

  private rowZ(row: number): number {
    return row * this.rowDepth - this.length / 2;
  }

  private barMatrix(size: number, i: number, value: number, z: number): Matrix4 {
    const width = WIDTH / size;
    return new Matrix4()
      .makeScale(width * BAR_FILL, (value / this.max) * HEIGHT, this.rowDepth)
      .setPosition((i + 0.5) * width - WIDTH / 2, 0, z);
  }

  private clear(): void {
    for (const mesh of [this.past, this.present]) {
      mesh?.removeFromParent();
      mesh?.dispose();
    }
  }

  private render(): void {
    const { camera, controls, past, present, turned } = this;
    if (!this.renderer || !controls) return;
    // Once turned by hand, the view stays where it was put.
    if (!this.moved()) this.fit();
    controls.enabled = turned === 1;
    this.flatness.value = 1 - turned;
    this.ground.material.opacity = 0.2 * turned;
    if (past && present) {
      // The history rises from the ground behind the current bars, which gain their depth.
      past.visible = turned > 0;
      past.scale.y = Math.max(turned, 0.001);
      const depth = Math.max(turned, 0.001);
      present.scale.set(1, MathUtils.lerp(this.page.height, 1, turned), depth);
      present.position.z = this.now * (1 - depth);
    }
    const position = camera.position.clone();
    if (turned < 1) this.flatten(turned);
    this.renderer.render(this.scene, camera);
    camera.position.copy(position);
    camera.lookAt(controls.target);
  }
}
