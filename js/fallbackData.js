/**
 * Technology News — Curated Offline & Fallback Dataset
 * 12 realistic, up-to-date technology articles spanning:
 * Technology, Mobile, AI, Computers, Apps, and Innovations.
 * Global namespace: window.TechNews.fallbackData
 */
(function (global) {
  'use strict';

  const TechNews = (global.TechNews = global.TechNews || {});

  TechNews.fallbackData = [
    {
      id: 'fb-ai-01',
      title: 'On-Device Multimodal AI Models Are Quietly Transforming Everyday Hardware',
      description:
        'Smaller quantized neural networks are running vision, voice, and translation directly on laptops and phones without waiting on cloud servers.',
      contentHtml:
        '<p>For years, cutting-edge artificial intelligence meant sending every prompt to a massive data center. That architecture is shifting rapidly as hardware makers pair dedicated neural processing units (NPUs) with compact multimodal models capable of running locally.</p>' +
        '<h2>Why Local Inference Matters</h2>' +
        '<p>Running inference on the device cuts latency from hundreds of milliseconds down to near-instantaneous responses. Just as importantly, sensitive documents, photos, and voice notes never have to leave the user\'s hardware.</p>' +
        '<ul>' +
          '<li><strong>Zero-latency assistants:</strong> Real-time live translation and screen-aware summaries work even on airplane Wi-Fi.</li>' +
          '<li><strong>Predictable cost:</strong> Developers offload routine classification and summarization to client silicon.</li>' +
          '<li><strong>Privacy by default:</strong> Personal context stays inside encrypted local storage.</li>' +
        '</ul>' +
        '<blockquote>"The biggest AI breakthrough of the year isn\'t a larger cluster—it\'s fitting useful reasoning into a 4-watt mobile envelope."</blockquote>' +
        '<h2>What Comes Next</h2>' +
        '<p>Expect hybrid workflows to become standard: lightweight local models handle 80% of daily tasks instantaneously, escalating only deep research or heavy synthesis to cloud frontier models.</p>',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
      category: 'ai',
      tags: ['ai', 'edge-computing', 'npu', 'machine-learning'],
      author: 'Maya Lin',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-12T10:30:00Z',
      readTime: '5 min read',
      originalUrl: 'https://dev.to/t/ai',
      provider: 'fallback'
    },
    {
      id: 'fb-mobile-01',
      title: 'Silicon-Carbon Batteries Push Flagship Smartphones Past Two Full Days of Heavy Use',
      description:
        'Next-generation anode chemistry packs 6,200mAh into ultra-thin smartphone frames without adding bulk or sacrificing fast-charging speeds.',
      contentHtml:
        '<p>Smartphone screens got brighter and cameras grew sharper, yet battery capacity hovered around 5,000mAh for nearly half a decade. Silicon-carbon (Si/C) anode batteries are finally breaking that ceiling.</p>' +
        '<h2>Higher Energy Density in Slimmer Chassis</h2>' +
        '<p>By replacing a portion of traditional graphite anodes with silicon-carbon composites, manufacturers store noticeably more lithium ions per cubic millimeter. Modern flagships now deliver 6,000mAh+ inside frames thinner than 8 millimeters.</p>' +
        '<ul>' +
          '<li><strong>Weekend endurance:</strong> Continuous 5G navigation, 4K video capture, and high-refresh displays last comfortably into day two.</li>' +
          '<li><strong>Cold-weather resilience:</strong> Newer electrolytes maintain voltage stability well below freezing.</li>' +
          '<li><strong>Smart charge health:</strong> Adaptive thermal throttling preserves over 85% capacity after 1,200 charge cycles.</li>' +
        '</ul>' +
        '<p>Combined with 3nm mobile processors, battery anxiety is quickly becoming a solved problem for mainstream buyers.</p>',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
      category: 'mobile',
      tags: ['mobile', 'smartphones', 'battery', 'hardware'],
      author: 'Daniel Okafor',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-11T14:15:00Z',
      readTime: '4 min read',
      originalUrl: 'https://dev.to/t/mobile',
      provider: 'fallback'
    },
    {
      id: 'fb-computers-01',
      title: 'ARM and x86 Ultrabooks Enter a Golden Era of Silent All-Day Performance',
      description:
        'Fanless workstation power and unified memory architectures are erasing the gap between thin-and-light notebooks and desktop rigs.',
      contentHtml:
        '<p>Not long ago, choosing a laptop meant picking between portability and real compute power. Today\'s latest generation of mobile workstation chips delivers desktop-class single-core responsiveness inside silent, cool-running aluminum shells.</p>' +
        '<h2>Efficiency Wins Across Both Architectures</h2>' +
        '<p>Competition between ARM-based SoCs and redesigned x86 chiplet processors has sparked massive gains in performance-per-watt. Video editors, software engineers, and 3D designers can now compile large codebases or scrub multi-stream 4K timelines unplugged.</p>' +
        '<ul>' +
          '<li><strong>Unified high-bandwidth memory:</strong> Faster GPU and NPU sharing eliminates redundant data copies.</li>' +
          '<li><strong>Tandem OLED displays:</strong> Peak HDR brightness paired with lower power draw at typical indoor levels.</li>' +
          '<li><strong>Modular repairability:</strong> Major vendors are returning to socketed SSDs and tool-accessible batteries.</li>' +
        '</ul>' +
        '<p>For everyday buyers, the practical takeaway is simple: even mid-tier notebooks now last an entire workday without a charger in your bag.</p>',
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80',
      category: 'computers',
      tags: ['hardware', 'laptops', 'processors', 'computers'],
      author: 'Elena Rostova',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-10T09:00:00Z',
      readTime: '6 min read',
      originalUrl: 'https://dev.to/t/hardware',
      provider: 'fallback'
    },
    {
      id: 'fb-tech-01',
      title: 'Wi-Fi 7 & Matter 1.4 Are Finally Making Smart Homes Feel Effortless',
      description:
        'Multi-link wireless routing and standardized energy-aware smart home protocols cut latency and eliminate hub clutter.',
      contentHtml:
        '<p>The promise of the smart home has long been hindered by flaky connections and fragmented vendor apps. With Wi-Fi 7 routers entering mainstream pricing and Matter 1.4 expanding device support, home networks are becoming noticeably more reliable.</p>' +
        '<h2>Multi-Link Operation in Plain English</h2>' +
        '<p>Wi-Fi 7 allows compatible phones and laptops to transmit across the 5 GHz and 6 GHz bands simultaneously. If one channel experiences interference from a neighbor\'s network, packets route cleanly over the other without dropping your video call.</p>' +
        '<h2>Energy Management Built Into Matter</h2>' +
        '<p>Meanwhile, Matter 1.4 brings standardized support for solar inverters, EV chargers, heat pumps, and battery storage—letting homeowners automate power usage around off-peak utility rates without proprietary cloud lock-in.</p>',
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
      category: 'technology',
      tags: ['technology', 'networking', 'wifi7', 'smarthome'],
      author: 'Samir Patel',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-09T16:45:00Z',
      readTime: '4 min read',
      originalUrl: 'https://dev.to/t/technology',
      provider: 'fallback'
    },
    {
      id: 'fb-apps-01',
      title: 'Local-First Productivity Apps Are Replacing Bloated Cloud Suites',
      description:
        'A new wave of fast, offline-capable note, task, and canvas apps stores your files locally while syncing seamlessly via CRDTs.',
      contentHtml:
        '<p>Users are growing tired of waiting three seconds for a web document to load just to jot down a quick thought. Local-first software flips the traditional SaaS model on its head: your data lives right on your SSD or phone storage, and cloud sync happens silently in the background.</p>' +
        '<h2>Speed as a Feature</h2>' +
        '<p>Because every click reads and writes to local IndexedDB or SQLite storage, interactions happen in under 16 milliseconds. Conflict-free Replicated Data Types (CRDTs) allow teammates to collaborate offline and merge edits cleanly when reconnected.</p>' +
        '<ul>' +
          '<li><strong>Instant search:</strong> Filter tens of thousands of notes without network round-trips.</li>' +
          '<li><strong>Data ownership:</strong> Open Markdown and JSON exports mean you never lose access to your work.</li>' +
          '<li><strong>End-to-end encryption:</strong> Sync servers only ever store encrypted blobs.</li>' +
        '</ul>',
      image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=1200&q=80',
      category: 'apps',
      tags: ['productivity', 'apps', 'local-first', 'software'],
      author: 'Chloe Bennett',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-08T11:20:00Z',
      readTime: '5 min read',
      originalUrl: 'https://dev.to/t/productivity',
      provider: 'fallback'
    },
    {
      id: 'fb-innovations-01',
      title: 'Lightweight AR Smart Glasses Cross the All-Day Comfort Threshold',
      description:
        'MicroLED waveguides and ultra-thin prescription lenses pack heads-up navigation, live captions, and hands-free translation into 42-gram frames.',
      contentHtml:
        '<p>Early smart glasses looked like sci-fi prototypes and weighed down the bridge of your nose after twenty minutes. New MicroLED optical engines and etched waveguide lenses are changing the equation dramatically.</p>' +
        '<h2>Subtle Utility Over Full Immersion</h2>' +
        '<p>Instead of trying to replace your monitor with floating 3D windows, the latest generation focuses on glanceable assistance: turn-by-turn walking arrows, real-time bilingual subtitles during travel, and discreet calendar reminders.</p>' +
        '<blockquote>"The best wearable display is the one people around you don\'t even notice you\'re wearing."</blockquote>' +
        '<p>With custom prescription inserts and magnetic charging cases offering 18 hours of mixed use, everyday eyewear is becoming the most natural interface for ambient computing.</p>',
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
      category: 'innovations',
      tags: ['future', 'ar', 'wearables', 'gadgets'],
      author: 'Tariq Hassan',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-07T08:10:00Z',
      readTime: '5 min read',
      originalUrl: 'https://dev.to/t/future',
      provider: 'fallback'
    },
    {
      id: 'fb-ai-02',
      title: 'Agentic Coding Workflows Shift Developers From Boilerplate to System Architecture',
      description:
        'Automated test verification, multi-file refactoring, and sandboxed tool runners are redefining how small engineering teams ship software.',
      contentHtml:
        '<p>Autocomplete was just the warm-up. Modern software engineering tools now plan multi-step edits, execute test suites in isolated sandboxes, inspect failing stack traces, and propose clean diffs for human review.</p>' +
        '<h2>Keeping Engineers in the Driver\'s Seat</h2>' +
        '<p>Rather than replacing software developers, agentic workflows elevate their day-to-day focus toward architecture, security boundaries, data modeling, and user experience.</p>' +
        '<ul>' +
          '<li><strong>Automated regression checks:</strong> Every proposed patch is validated against unit and integration tests before review.</li>' +
          '<li><strong>Faster onboarding:</strong> New contributors map unfamiliar codebases in minutes with traceable symbol citations.</li>' +
        '</ul>',
      image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80',
      category: 'ai',
      tags: ['ai', 'devtools', 'programming', 'automation'],
      author: 'Nadia Kowalski',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-06T15:00:00Z',
      readTime: '4 min read',
      originalUrl: 'https://dev.to/t/ai',
      provider: 'fallback'
    },
    {
      id: 'fb-mobile-02',
      title: 'Computational Photography Meets 1-Inch Mobile Sensors for True Optical Depth',
      description:
        'Variable-aperture lenses and zero-shutter-lag RAW pipelines let pocket cameras rival dedicated mirrorless setups in low light.',
      contentHtml:
        '<p>Artificial portrait blur is giving way to genuine optical physics. By combining larger 1-inch type image sensors with multi-stop mechanical apertures, flagship camera phones capture natural bokeh and crisp edge detail without synthetic halos.</p>' +
        '<h2>Pro-Grade Video in Your Pocket</h2>' +
        '<p>Log color profiles, external SSD recording over USB-C 10Gbps, and hardware-stabilized telephoto periscopes have turned smartphones into serious B-cams for documentary filmmakers and creators.</p>',
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80',
      category: 'mobile',
      tags: ['mobile', 'camera', 'photography', 'smartphones'],
      author: 'Julian Mercer',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-05T12:40:00Z',
      readTime: '4 min read',
      originalUrl: 'https://dev.to/t/mobile',
      provider: 'fallback'
    },
    {
      id: 'fb-computers-02',
      title: 'PCIe 5.0 Compact Mini-PCs Pack Serious Graphics and AI Compute on Any Desk',
      description:
        'Vapor-chamber cooling and external oculink/Thunderbolt 5 docks let palm-sized desktops drive multi-4K studios and local LLM workloads.',
      contentHtml:
        '<p>Towering beige boxes are no longer required for serious desktop computing. Today\'s sub-2-liter mini-PCs pack 16-core mobile workstation silicon, dual Gen 5 NVMe slots, and high-speed Thunderbolt 5 ports into an aluminum footprint smaller than a hardcover book.</p>' +
        '<h2>Quiet Power for Creators and Labs</h2>' +
        '<p>With unified memory configurations scaling up to 128GB, developers and researchers are clustering compact desktops on studio shelves to run local models, containers, and media servers silently.</p>',
      image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1200&q=80',
      category: 'computers',
      tags: ['hardware', 'pc', 'workstation', 'computers'],
      author: 'Marcus Vance',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-04T17:20:00Z',
      readTime: '5 min read',
      originalUrl: 'https://dev.to/t/hardware',
      provider: 'fallback'
    },
    {
      id: 'fb-tech-02',
      title: 'Passkeys Reach Mainstream Tipping Point as Password Fatigue Fades',
      description:
        'Cross-platform credential syncing via FIDO2 and WebAuthn eliminates phishing-prone SMS codes across banking, cloud, and retail accounts.',
      contentHtml:
        '<p>Phishing attacks rely on tricking people into typing secrets onto lookalike domains. Passkeys solve that vulnerability at the cryptographic protocol level by binding biometric authentication strictly to verified origin domains.</p>' +
        '<h2>Seamless Cross-Device Sync</h2>' +
        '<p>With modern browsers and password managers supporting instant passkey portability, signing into a new laptop takes a single QR scan or fingerprint tap—no 16-character passwords or authenticator gymnastics required.</p>',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      category: 'technology',
      tags: ['technology', 'security', 'passkeys', 'web'],
      author: 'Hannah Kim',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-03T13:10:00Z',
      readTime: '4 min read',
      originalUrl: 'https://dev.to/t/technology',
      provider: 'fallback'
    },
    {
      id: 'fb-apps-02',
      title: 'WebGPU Unlocks Near-Native 3D Design and Video Editing Right Inside Your Browser',
      description:
        'Zero-install browser apps now tap directly into modern GPU compute shaders for CAD modeling, audio mastering, and real-time motion graphics.',
      contentHtml:
        '<p>WebGL opened the door to 3D graphics in the browser, but WebGPU tears down the performance ceiling. By exposing modern Vulkan, Metal, and DirectX 12 capabilities through a clean JavaScript API, web applications can run complex compute shaders directly on client GPUs.</p>' +
        '<h2>Creative Tools Without 4GB Installers</h2>' +
        '<p>Designers can now open massive vector scenes, scrub multi-track timelines, and even run WebGPU-accelerated AI background removal inside a single browser tab—across Windows, macOS, and Linux.</p>',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      category: 'apps',
      tags: ['productivity', 'apps', 'webgpu', 'browsers'],
      author: 'Leo Fernandez',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-02T10:05:00Z',
      readTime: '4 min read',
      originalUrl: 'https://dev.to/t/productivity',
      provider: 'fallback'
    },
    {
      id: 'fb-innovations-02',
      title: 'Solid-State Wearable Power & Micro-Robotics Herald Smarter Medical Gadgets',
      description:
        'Flexible micro-batteries and ultra-low-power biosensors enable bandage-thin continuous health patches with multi-week autonomy.',
      contentHtml:
        '<p>Wearable tech is moving beyond wristwatches. Researchers and medical hardware startups are shipping flexible skin patches powered by solid-state micro-batteries and energy-harvesting Bluetooth Low Energy radios.</p>' +
        '<h2>Continuous Insights Without Daily Charging</h2>' +
        '<p>By sampling heart rate variability, skin temperature, and hydration markers locally before transmitting compressed summaries, next-gen health gadgets provide clinicians and athletes with actionable trends rather than noisy raw streams.</p>',
      image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80',
      category: 'innovations',
      tags: ['future', 'robotics', 'gadgets', 'healthtech'],
      author: 'Dr. Priya Nair',
      sourceName: 'Technology News Editorial',
      publishedAt: '2026-12-01T09:30:00Z',
      readTime: '5 min read',
      originalUrl: 'https://dev.to/t/future',
      provider: 'fallback'
    }
  ];
})(window);
