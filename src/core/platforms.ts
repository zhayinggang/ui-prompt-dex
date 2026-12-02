import { demoKey } from './types';
import type { DemoContent, PlatformDefinition, PlatformReference } from './types';

export const defaultPlatform: PlatformDefinition = {
  id: 'generic',
  name: '通用 UI',
  instructions: [
    '遵循项目已有的设计变量、组件分层与无障碍约定，按宿主平台选择原生高性能实现机制。',
    '明确标注过渡时长、缓动曲线/弹簧参数，并提供减少动态效果（Reduced Motion）与减少透明度（Reduced Transparency）的降级方案。',
  ],
};

export const platforms: readonly PlatformDefinition[] = [
  defaultPlatform,
  {
    id: 'web',
    name: 'Web',
    instructions: [
      '沿用项目的 Web 框架和样式体系。使用语义化 HTML 控件与 ARIA 状态，并为键盘操作提供完整等效入口。',
      '优先用 transform、opacity、clip-path 与 Web Animations API 表现位移或遮罩过渡，响应 prefers-reduced-motion 与 prefers-reduced-transparency。',
    ],
    references: {
      'music-ktv': { keyword: 'HTMLMediaElement · Web Audio API · requestAnimationFrame · Canvas 2D' },
      'liquid-glass': { keyword: 'backdrop-filter · mask-image · CSS @supports · prefers-reduced-transparency' },
      'liquid-glass/scroll-edge': { keyword: 'mask-image: linear-gradient(…) + backdrop-filter' },
      'mask-reveal': { keyword: 'clip-path · mask-image · CSS @property · SVG mask' },
      transitions: { keyword: 'View Transition API · FLIP · Web Animations API' },
      motion: { keyword: 'Web Animations API · linear() spring easing · cubic-bezier()' },
      'micro-interactions': { keyword: 'PointerEvent · setPointerCapture · CSS transitions' },
      'expressive-fx': { keyword: 'CSS perspective · SVG stroke-dashoffset · @rive-app/canvas · lottie-web' },
      navigation: { keyword: 'nav · role="tablist" · aria-current="page" · CSS anchor/transform' },
      overlays: { keyword: '<dialog> · showModal() · Popover API · inert · Focus Trap' },
      inputs: { keyword: '<input> · :focus-within · fieldset · Constraint Validation API' },
      layout: { keyword: 'CSS Grid · position: sticky · scroll-snap-type · columns' },
      'feedback-visual': { keyword: 'aria-live="polite" · <progress> · CSS custom properties · prefers-color-scheme' },
    },
  },
  {
    id: 'flutter',
    name: 'Flutter',
    instructions: [
      '用 Dart 和 Flutter 实现，复用项目现有的 ThemeData、ColorScheme、路由和组件。',
      '根据交互选择隐式或显式动画（AnimationController / SpringSimulation）。遵循 MediaQuery.disableAnimations 并释放控制器。',
    ],
    references: {
      'music-ktv': { keyword: 'Ticker · CustomPainter · ShaderMask · just_audio' },
      'liquid-glass': { keyword: 'BackdropFilter · ImageFilter.blur · ClipRSuperellipse' },
      'liquid-glass/scroll-edge': {
        keyword: 'ShaderMask (BlendMode.dstIn) + BackdropFilter',
        url: 'https://api.flutter.dev/flutter/widgets/ShaderMask-class.html',
      },
      'mask-reveal': { keyword: 'ClipPath · CustomClipper · ShaderMask' },
      transitions: { keyword: 'PageRouteBuilder · Hero · animations (SharedAxisTransition / OpenContainer)' },
      motion: { keyword: 'SpringSimulation · CurvedAnimation · AnimatedSize' },
      'micro-interactions': { keyword: 'InkWell · Dismissible · RefreshIndicator · ReorderableListView' },
      'expressive-fx': { keyword: 'Transform(Matrix4.identity()..setEntry(3,2,0.001)) · rive · lottie' },
      navigation: { keyword: 'NavigationBar · NavigationRail · NavigationDrawer · SegmentedButton' },
      overlays: { keyword: 'showModalBottomSheet · ScaffoldMessenger · AlertDialog · MenuAnchor' },
      inputs: { keyword: 'TextField(InputDecoration) · Switch · RangeSlider · FilterChip' },
      layout: { keyword: 'SliverAppBar · SliverMainAxisGroup · PageView · flutter_staggered_grid_view' },
      'feedback-visual': { keyword: 'Badge · LinearProgressIndicator · CircularProgressIndicator · ColorScheme.fromSeed' },
    },
  },
  {
    id: 'swiftui',
    name: 'SwiftUI',
    instructions: [
      '用 Swift 和 SwiftUI 实现，复用项目现有的视图结构与设计变量。',
      '完整适配 accessibilityReduceMotion、accessibilityReduceTransparency、Dynamic Type 与 VoiceOver 焦点流转。',
    ],
    references: {
      'music-ktv': { keyword: 'TimelineView(.animation) · Canvas · AVAudioEngine' },
      'liquid-glass': { keyword: '.glassEffect() · GlassEffectContainer · Material · .vibrancyEffect()' },
      'liquid-glass/scroll-edge': {
        keyword: '.scrollEdgeEffectStyle(.soft, for: .top)',
        url: 'https://developer.apple.com/documentation/swiftui/scrolledgeeffectstyle',
      },
      'mask-reveal': { keyword: '.mask · Shape · AnimatableData · Canvas' },
      transitions: { keyword: 'matchedGeometryEffect · .navigationTransition(.zoom) · .transition()' },
      motion: { keyword: 'Animation.spring(duration:bounce:) · phaseAnimator · visualEffect' },
      'micro-interactions': { keyword: '.swipeActions · .refreshable · .sensoryFeedback · .symbolEffect' },
      'expressive-fx': { keyword: '.rotation3DEffect · Path.trimmedPath · RiveRuntime · LottieSwift' },
      navigation: { keyword: 'TabView · NavigationSplitView · .searchable · Picker(.segmented)' },
      overlays: { keyword: '.sheet(presentationDetents:) · .confirmationDialog · .popover · .Menu' },
      inputs: { keyword: 'TextField · Toggle · Stepper · @FocusState' },
      layout: { keyword: 'ScrollView · LazyVStack(pinnedViews:) · .scrollTargetBehavior(.viewAligned) · Grid' },
      'feedback-visual': { keyword: '.badge() · ContentUnavailableView · ProgressView · @Environment(\\.colorScheme)' },
    },
  },
  {
    id: 'compose',
    name: 'Compose',
    instructions: [
      '用 Kotlin 和 Jetpack Compose (Material 3) 实现，遵循状态提升（State Hoisting）与单向数据流。',
      '合理使用 rememberInfiniteTransition、Animatable 与 spring() 规格，通过语义修饰符（Modifier.semantics）保证无障碍可访问性。',
    ],
    references: {
      'music-ktv': { keyword: 'Canvas · withFrameNanos · ExoPlayer / Media3 · graphicsLayer' },
      'liquid-glass': { keyword: 'RenderEffect.createBlurEffect · Haze · Brush.linearGradient · graphicsLayer' },
      'liquid-glass/scroll-edge': { keyword: 'Modifier.graphicsLayer(compositingStrategy = Offscreen) + drawWithContent(BlendMode.DstIn)' },
      'mask-reveal': { keyword: 'GenericShape · Modifier.clip · drawWithCache · BlendMode.DstIn' },
      transitions: { keyword: 'SharedTransitionLayout · AnimatedContent · PredictiveBackHandler' },
      motion: { keyword: 'spring(dampingRatio, stiffness) · animateContentSize · Animatable' },
      'micro-interactions': { keyword: 'ripple() · SwipeToDismissBox · PullToRefreshBox · AnimatedContent' },
      'expressive-fx': { keyword: 'graphicsLayer(rotationY, cameraDistance) · PathMeasure · LottieCompose' },
      navigation: { keyword: 'NavigationBar · NavigationRail · ModalNavigationDrawer · SingleChoiceSegmentedButtonRow' },
      overlays: { keyword: 'ModalBottomSheet · SnackbarHost · AlertDialog · TooltipBox · DropdownMenu' },
      inputs: { keyword: 'OutlinedTextField · ExtendedFloatingActionButton · FilterChip · RangeSlider' },
      layout: { keyword: 'LargeTopAppBar(exitUntilCollapsedScrollBehavior) · stickyHeader · LazyVerticalStaggeredGrid · HorizontalPager' },
      'feedback-visual': { keyword: 'BadgedBox · LinearProgressIndicator · Surface(tonalElevation) · dynamicDarkColorScheme' },
    },
  },
];

export function getPlatform(id: string): PlatformDefinition {
  return platforms.find((platform) => platform.id === id) ?? defaultPlatform;
}

export function getPlatformReference(demo: DemoContent, platform: PlatformDefinition): PlatformReference | undefined {
  return demo.references?.[platform.id]
    ?? platform.references?.[demoKey(demo)]
    ?? platform.references?.[demo.categoryId];
}
