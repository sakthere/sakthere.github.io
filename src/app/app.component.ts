import { afterNextRender, Component, DestroyRef, ElementRef, HostListener, inject, NgZone } from '@angular/core';
import { TelescopeComponent } from './telescope.component';
import { FireworksComponent } from './fireworks.component';
import { installVisualPolish } from './visual-polish';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TelescopeComponent, FireworksComponent],
  template: `
    <header class="site-header">
      <a class="wordmark" href="#top">ST<span>.</span></a>
      <button type="button" class="nav-toggle" aria-controls="primary-nav" [attr.aria-expanded]="navOpen" (click)="navOpen = !navOpen">
        <span aria-hidden="true">☰</span> Menu
      </button>
      <nav id="primary-nav" class="portfolio-nav" aria-label="Primary" [class.nav-open]="navOpen">
        @for (section of sections; track section.id) {
          <a [href]="'#' + section.id" [attr.aria-current]="activeSection === section.id ? 'location' : null" (click)="goToSection($event, section.id)">{{ section.label }}</a>
        }
      </nav>
      <div class="header-actions">
      <button type="button" class="theme-toggle" aria-label="Nordic Midnight dark mode" [attr.aria-pressed]="isDark()" (click)="toggleTheme()">
        <svg class="theme-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 15.2A9 9 0 0 1 8.8 3.4 9 9 0 1 0 20.6 15.2Z"/></svg>
        <svg class="theme-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
      </button>
      @if (weather) {
        @for (effect of [weather]; track effect) {
          <svg class="theme-weather" viewBox="0 0 360 165" aria-hidden="true" (animationend)="$event.target === $event.currentTarget && (weather = null)">
            @if (effect.dark) {
              <g class="meteors">
                <path d="M310 12 228 62m46-32-104 64m148-47-112 70m66-28-95 58M196 14 119 61"/>
                <g class="meteor-heads"><circle cx="228" cy="62" r="2"/><circle cx="170" cy="94" r="2.5"/><circle cx="206" cy="117" r="2.4"/><circle cx="177" cy="147" r="1.8"/><circle cx="119" cy="61" r="1.8"/></g>
              </g>
            } @else {
              <g class="breeze">
                <path class="clouds" d="M109 63h115a12 12 0 0 0-9-20 19 19 0 0 0-34-6 22 22 0 0 0-41 4 17 17 0 0 0-31 22Zm103 54h83a10 10 0 0 0-7-17 16 16 0 0 0-29-4 18 18 0 0 0-33 4 11 11 0 0 0-14 17Z"/>
                <path d="M40 83h108q15 0 15-9m-80 32h83q11 0 11 8M165 76h117m-24 58h58"/>
              </g>
            }
          </svg>
        }
      }
    </div></header>
    <main id="top">
      <section class="hero section">
        <div class="hero-copy">
          <p class="eyebrow">GURUGRAM, INDIA</p>
          <h1 class="hero-name" [class.shimmer-tap]="shimmerTap" (click)="shimmerName()" (animationend)="shimmerTap = false">Saket Tiwari</h1>
          <p class="hero-role">Full Stack .NET Developer · Angular, Azure & Applied AI</p>
          <p class="lede">I build enterprise applications from API to interface. At Accenture and Infosys, my work has spanned secure ASP.NET Core services, Angular workflows, and performance tuning for production systems. I also prototype AI features that help users explore data in natural language.</p>
          <div class="actions">
            <a class="button" [href]="resumeUrl" download (click)="launchFireworks($event, fireworks)">Download résumé<svg class="button-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4"/></svg></a>
            <a class="text-link" href="#contact">Let’s work together</a>
          </div>
        </div>
        <div class="portrait-wrap">
          <img src="assets/saket-tiwari-navy-suit.webp" alt="Saket Tiwari in a navy suit" class="portrait" width="800" height="833" fetchpriority="high">
        </div>
      </section>
      <section class="proof section recruiter-proof" aria-label="Fleet platform results at Accenture">
        <article><strong><span class="metric-value">50K+</span><span class="metric-animation" aria-hidden="true"></span></strong><span>monthly active users on the fleet-management platform</span></article>
        <article><strong><span class="metric-value">~30%</span><span class="metric-animation" aria-hidden="true"></span></strong><span>lower P95 latency on a high-traffic transaction flow</span></article>
        <article><strong><span class="metric-value">25%</span><span class="metric-animation" aria-hidden="true"></span></strong><span>less SQL query time on large transactional tables</span></article>
      </section>
      <section id="experience" class="section experience"><div class="section-intro"><p class="eyebrow">01 / EXPERIENCE</p><h2>Engineering systems that hold up under pressure.</h2></div><div class="timeline"><article class="role"><div class="role-meta"><span>Jul 2024 — Present</span><span>Gurugram, India</span></div><div><h3>Full Stack .NET Developer</h3><p class="company"><a class="company-link" href="https://www.accenture.com/en" target="_blank" rel="noopener noreferrer">Accenture</a> <span>· Packaged App Development Analyst</span></p><p>Developing a fleet-management platform for 50,000+ monthly active users. I work across transaction flows, secure APIs, asynchronous services, and production observability.</p><ul class="impact-list"><li><strong>Transaction performance.</strong> Separated reads and writes with CQRS so read-heavy endpoints could scale independently. P95 latency fell by about 30%.</li><li><strong>Asynchronous messaging.</strong> Moved notification delivery to Azure Service Bus to isolate notification failures from the transaction flow.</li><li><strong>API delivery.</strong> Shipped 15+ JWT-secured REST APIs and Azure Functions jobs through Azure DevOps CI/CD.</li><li><strong>Database performance.</strong> Analyzed SQL Server execution plans and redesigned indexes, cutting query time by 25% on large transactional tables.</li><li><strong>Production reliability.</strong> Diagnosed 50+ incidents with client stakeholders using Application Insights. Repeat downtime incidents fell by 20%.</li><li><strong>AI prototyping and mentoring.</strong> Explored prompt-based fleet analytics with Azure AI and LLMs, and mentored four junior developers through reviews and knowledge-sharing sessions.</li></ul></div></article><article class="role"><div class="role-meta"><span>Jun 2022 — Jul 2024</span><span>Gurugram, India</span></div><div><h3>Full Stack .NET Developer</h3><p class="company"><a class="company-link" href="https://www.infosys.com/" target="_blank" rel="noopener noreferrer">Infosys</a> <span>· Digital Specialist Engineer</span></p><p>Built enterprise applications for a Big Four audit and advisory client, with a focus on scalable services and responsive workflow interfaces.</p><ul class="impact-list"><li><strong>Data access.</strong> Tuned EF Core and LINQ queries and database indexes on high-volume datasets, improving retrieval time by 20%.</li><li><strong>Service development.</strong> Delivered 20+ REST APIs across modular ASP.NET Core microservices supporting complex audit and advisory workflows.</li><li><strong>Frontend delivery.</strong> Built responsive Angular workflow screens with reactive forms, validation, and state management connected to backend services.</li><li><strong>Automated testing.</strong> Added xUnit and Moq tests alongside each feature to improve coverage and reliability.</li></ul></div></article></div></section>
      <section id="work" class="section work">
        <div class="section-intro"><p class="eyebrow">02 / SELECTED WORK</p><h2>Projects and design decisions</h2></div>
        <div class="case-study-grid">
          <article class="project ticket-case">
            <p class="project-type">FULL-STACK CASE STUDY</p>
            <h3>Customer Service Ticketing Platform</h3>
            <p>I built a ticketing system that supports the full ticket lifecycle, from creating a request to tracking its resolution.</p>
            <ul class="tags"><li>ASP.NET Core</li><li>Angular</li><li>SQL Server</li><li>CQRS</li></ul>
            <dl class="case-details">
              <dt>API design</dt>
              <dd>Separated commands that change tickets from queries that retrieve them, giving reads and writes their own paths across 30+ REST endpoints.</dd>
              <dt>Workflow and notifications</dt>
              <dd>Used Angular reactive forms for ticket interactions and a message queue to keep notification delivery separate from the main workflow.</dd>
              <dt>Verification</dt>
              <dd>Wrote 80+ automated tests to make the platform easier to maintain as the workflow evolves.</dd>
            </dl>
            <a class="project-link" href="https://github.com/sakthere/distributed-ticket-platform" target="_blank" rel="noopener noreferrer">View ticketing platform on GitHub</a>
          </article>
          <article class="project secondary-project">
            <p class="project-type">IN PROGRESS · APPLIED AI</p>
            <h3>JobHunter</h3>
            <p>A local-first assistant for preparing and reviewing job applications from one verified candidate profile.</p>
            <ul class="tags"><li>TypeScript</li><li>.NET Core</li><li>Claude API</li><li>Playwright</li></ul>
            <dl class="case-details">
              <dt>Verified profile</dt>
              <dd>Reuse candidate details across applications and use verified data to pre-fill forms.</dd>
              <dt>AI drafting</dt>
              <dd>Generate tailored cover letters and résumé adjustments with Claude behind a swappable provider layer.</dd>
              <dt>Review before submission</dt>
              <dd>Playwright handles form pre-fill. Submission requires explicit approval.</dd>
            </dl>
            <a class="project-link" href="https://github.com/sakthere?tab=repositories" target="_blank" rel="noopener noreferrer">Browse my GitHub repositories</a>
          </article>
        </div>
      </section>
      <section id="skills" class="section skills"><div class="section-intro"><p class="eyebrow">03 / EXPERTISE</p><h2>A balanced full-stack practice.</h2></div><div class="skill-grid"><article><h3>Backend & architecture</h3><p class="skill-tags"><span class="skill-chip">C#</span><span class="skill-separator"> · </span><span class="skill-chip">ASP.NET Core</span><span class="skill-separator"> · </span><span class="skill-chip">.NET Core</span><span class="skill-separator"> · </span><span class="skill-chip">EF Core</span><span class="skill-separator"> · </span><span class="skill-chip">REST APIs</span><span class="skill-separator"> · </span><span class="skill-chip">JWT</span><span class="skill-separator"> · </span><span class="skill-chip">LINQ</span><span class="skill-separator"> · </span><span class="skill-chip">CQRS</span><span class="skill-separator"> · </span><span class="skill-chip">Microservices</span></p></article><article><h3>Frontend craft</h3><p class="skill-tags"><span class="skill-chip">Angular</span><span class="skill-separator"> · </span><span class="skill-chip">TypeScript</span><span class="skill-separator"> · </span><span class="skill-chip">JavaScript</span><span class="skill-separator"> · </span><span class="skill-chip">HTML5</span><span class="skill-separator"> · </span><span class="skill-chip">CSS3</span><span class="skill-separator"> · </span><span class="skill-chip">Reactive Forms</span></p></article><article><h3>Cloud & delivery</h3><p class="skill-tags"><span class="skill-chip">Azure App Service</span><span class="skill-separator"> · </span><span class="skill-chip">Functions</span><span class="skill-separator"> · </span><span class="skill-chip">Service Bus</span><span class="skill-separator"> · </span><span class="skill-chip">Blob Storage</span><span class="skill-separator"> · </span><span class="skill-chip">Key Vault</span><span class="skill-separator"> · </span><span class="skill-chip">Azure DevOps</span><span class="skill-separator"> · </span><span class="skill-chip">Docker</span></p></article><article><h3>Applied AI</h3><p class="skill-tags"><span class="skill-chip">Azure AI</span><span class="skill-separator"> · </span><span class="skill-chip">Generative AI</span><span class="skill-separator"> · </span><span class="skill-chip">Retrieval-Augmented Generation (RAG)</span><span class="skill-separator"> · </span><span class="skill-chip">OpenAI</span><span class="skill-separator"> · </span><span class="skill-chip">Claude API</span><span class="skill-separator"> · </span><span class="skill-chip">Prompt Engineering</span><span class="skill-separator"> · </span><span class="skill-chip">Python</span></p></article><article><h3>Data & performance</h3><p class="skill-tags"><span class="skill-chip">SQL Server</span><span class="skill-separator"> · </span><span class="skill-chip">Query Execution Plans</span><span class="skill-separator"> · </span><span class="skill-chip">Index Design</span></p></article><article><h3>Testing & operations</h3><p class="skill-tags"><span class="skill-chip">xUnit</span><span class="skill-separator"> · </span><span class="skill-chip">Moq</span><span class="skill-separator"> · </span><span class="skill-chip">Playwright</span><span class="skill-separator"> · </span><span class="skill-chip">Application Insights</span><span class="skill-separator"> · </span><span class="skill-chip">Git</span><span class="skill-separator"> · </span><span class="skill-chip">CI/CD</span></p></article></div></section>
      <section id="writing" class="section writing" aria-labelledby="writing-heading">
        <div class="section-intro">
          <p class="eyebrow">04 / WRITING</p>
          <div>
            <h2 id="writing-heading">Notes on distributed systems</h2>
            <p class="lede">Selected articles on how distributed systems fail and what makes them easier to operate.</p>
          </div>
        </div>
        <div class="writing-grid">
          <article class="writing-card">
            <p class="eyebrow">CACHING</p>
            <h3 id="article-dac3f7249b25">The Cache Expired and the Database Fell Over</h3>
            <p>Why a cache expiry can send a wave of traffic to the database, and what that means for the reliability of a cached system.</p>
            <a class="writing-article-link" href="https://medium.com/stackademic/the-cache-expired-and-the-database-fell-over-dac3f7249b25" target="_blank" rel="noopener noreferrer" aria-labelledby="article-dac3f7249b25-link article-dac3f7249b25"><span id="article-dac3f7249b25-link">Read on Medium</span></a>
          </article>
          <article class="writing-card">
            <p class="eyebrow">RESILIENCE</p>
            <h3 id="article-c5acbc53ec7c">Your Retries Are Why the Outage Didn’t End</h3>
            <p>How retrying failed requests can add load to a struggling service and make recovery harder.</p>
            <a class="writing-article-link" href="https://medium.com/stackademic/your-retries-are-why-the-outage-didnt-end-c5acbc53ec7c" target="_blank" rel="noopener noreferrer" aria-labelledby="article-c5acbc53ec7c-link article-c5acbc53ec7c"><span id="article-c5acbc53ec7c-link">Read on Medium</span></a>
          </article>
          <article class="writing-card">
            <p class="eyebrow">RELIABLE MESSAGING</p>
            <h3 id="article-817818fc7fa6">Your Database Committed. Your Message Never Left.</h3>
            <p>What can go wrong between committing a database transaction and publishing the event that other services depend on.</p>
            <a class="writing-article-link" href="https://medium.com/stackademic/your-database-committed-your-message-never-left-817818fc7fa6" target="_blank" rel="noopener noreferrer" aria-labelledby="article-817818fc7fa6-link article-817818fc7fa6"><span id="article-817818fc7fa6-link">Read on Medium</span></a>
          </article>
          <article class="writing-card">
            <p class="eyebrow">FAILURE ANALYSIS</p>
            <h3 id="article-9d7faa3dd4ce">Eight Failure Modes and the Four Bugs Underneath Them</h3>
            <p>A look at how different failure symptoms can trace back to the same underlying bugs.</p>
            <a class="writing-article-link" href="https://medium.com/&#64;tiwarisaket3/eight-failure-modes-and-the-four-bugs-underneath-them-9d7faa3dd4ce" target="_blank" rel="noopener noreferrer" aria-labelledby="article-9d7faa3dd4ce-link article-9d7faa3dd4ce"><span id="article-9d7faa3dd4ce-link">Read on Medium</span></a>
          </article>
        </div>
        <p class="writing-footer"><a class="writing-cta" href="https://medium.com/&#64;tiwarisaket3" target="_blank" rel="noopener noreferrer">View all articles on Medium</a></p>
      </section>
      <section id="recognition" class="section recognition"><p class="eyebrow">05 / RECOGNITION & EDUCATION</p><div><h2>Thoughtful delivery,<br>recognized impact.</h2><div class="recognition-list"><p><strong>Client appreciation</strong><span>Accenture · Critical production fixes</span></p><p><strong>Insta Award</strong><span>Infosys · Consistent high performance</span></p><p><strong>B.Tech in Computer Science and Engineering (with Distinction)</strong><span>Dr. APJ Abdul Kalam Technical University · 2018–2022 · 8.0/10</span></p></div></div></section>
      <section id="contact" class="contact"><p class="eyebrow">06 / CONTACT</p><h2>Have an important system to build?</h2><p>I’m open to conversations about full-stack engineering, Azure architecture, and AI-enabled product work.</p><a class="contact-email" href="mailto:tiwarisaket3&#64;gmail.com">{{ email }}</a>
        <div class="contact-actions">
          <button type="button" class="button" (click)="copyEmail(); launchFireworks($event, fireworks)">Copy email address<svg class="button-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4"/></svg></button>
          <a class="text-link" href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=tiwarisaket3%40gmail.com" target="_blank" rel="noopener noreferrer">Compose in Gmail</a>
        </div>
        <p class="copy-status" [class.is-visible]="copyStatusVisible" role="status">{{ copyStatus }}</p><div class="social"><a href="https://www.linkedin.com/in/tiwarisaket3/" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://github.com/sakthere" target="_blank" rel="noreferrer">GitHub</a><a [href]="resumeUrl" target="_blank">Resume</a></div></section>
    </main><footer class="site-footer"><span>© 2026 Saket Tiwari</span><span>Full Stack .NET Developer · Azure & AI</span></footer>
    <app-telescope/>
    <app-fireworks #fireworks/>
  `,
  styleUrl: '../styles.css'
})
export class AppComponent {
  launchFireworks(event: MouseEvent, fireworks: FireworksComponent): void {
    try {
      const button = event.currentTarget as HTMLElement;
      const bounds = button.getBoundingClientRect();
      fireworks.launch(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
    } catch {
      // The optional effect must not interfere with the download or clipboard action.
    }
  }

  readonly sections = [
    { id: 'experience', label: 'Experience' }, { id: 'work', label: 'Work' },
    { id: 'skills', label: 'Expertise' }, { id: 'writing', label: 'Writing' },
    { id: 'recognition', label: 'Recognition' }, { id: 'contact', label: 'Contact' },
  ];
  activeSection = '';
  navOpen = false;
  private readonly systemTheme = matchMedia('(prefers-color-scheme: dark)');

  constructor() {
    const destroy = inject(DestroyRef);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const zone = inject(NgZone);
    const onSystemThemeChange = (event: MediaQueryListEvent) => {
      const root = document.documentElement;
      if (root.dataset['themeSource'] !== 'manual') {
        root.dataset['theme'] = event.matches ? 'dark' : 'light';
      }
    };
    this.systemTheme.addEventListener('change', onSystemThemeChange);
    destroy.onDestroy(() => this.systemTheme.removeEventListener('change', onSystemThemeChange));
    afterNextRender(() => {
      this.updateActiveSection();
      destroy.onDestroy(zone.runOutsideAngular(() => installVisualPolish(host)));
    });
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  @HostListener('window:hashchange')
  updateActiveSection(): void {
    let active = '';
    const readingLine = Math.min(180, innerHeight * .28);
    for (const section of this.sections) {
      const target = document.getElementById(section.id);
      if (target && target.getBoundingClientRect().top <= readingLine) active = section.id;
    }
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4) active = 'contact';
    this.activeSection = active;
  }

  @HostListener('document:keydown.escape')
  closeMenu(): void {
    if (!this.navOpen) return;
    this.navOpen = false;
    document.querySelector<HTMLButtonElement>('.nav-toggle')?.focus();
  }

  goToSection(event: MouseEvent, id: string): void {
    if (!this.navOpen || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    this.navOpen = false;
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    if (location.hash === '#' + id) section.scrollIntoView();
    else location.hash = id;
  }

  shimmerTap = false;

  shimmerName(): void {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.shimmerTap = true;
    }
  }

  weather: { dark: boolean } | null = null;
  isDark(): boolean {
    return document.documentElement.dataset['theme'] === 'dark';
  }

  toggleTheme(): void {
    const theme = this.isDark() ? 'light' : 'dark';
    this.weather = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : { dark: theme === 'dark' };
    document.documentElement.classList.add('theme-transition');
    document.documentElement.dataset['theme'] = theme;
    document.documentElement.dataset['themeSource'] = 'manual';
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // The toggle works for this visit without storage.
    }
  }


  readonly resumeUrl = 'assets/Saket-Tiwari-Resume.pdf?v=0c7021bb';
  readonly email = 'tiwarisaket3@gmail.com';
  copyStatus = '';
  copyStatusVisible = false;
  private copyStatusTimer?: ReturnType<typeof setTimeout>;
  private copyCleanupTimer?: ReturnType<typeof setTimeout>;

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.email);
      clearTimeout(this.copyStatusTimer);
      clearTimeout(this.copyCleanupTimer);
      this.copyStatus = 'Email address copied.';
      this.copyStatusVisible = true;
      this.copyStatusTimer = setTimeout(() => {
        this.copyStatusVisible = false;
      }, 1500);
      this.copyCleanupTimer = setTimeout(() => {
        this.copyStatus = '';
      }, 2000);
    } catch {
      clearTimeout(this.copyStatusTimer);
      clearTimeout(this.copyCleanupTimer);
      this.copyStatus = 'Clipboard unavailable. Select and copy the address above.';
      this.copyStatusVisible = true;
    }
  }
}
