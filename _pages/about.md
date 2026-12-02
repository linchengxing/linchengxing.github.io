---
layout: academic
title: about
permalink: /
---

<section class="hero" id="about" aria-labelledby="intro-heading">
  <img class="portrait" src="{{ '/assets/img/lcx.jpg' | relative_url }}" alt="Chengxing Lin" width="768" height="1024" fetchpriority="high">
  <div class="hero-copy">
    <div class="hero-identity">
      <p class="eyebrow">Agentic AI &amp; Physical AI</p>
      <h1 id="intro-heading">Chengxing Lin <span lang="zh-Hans">林程星</span></h1>
    </div>
    <p class="hero-role">Master's student at UESTC</p>
    <nav class="profile-links" aria-label="Contact and profiles">
      <a href="mailto:{{ site.email }}">Email</a>
      <a href="https://github.com/{{ site.github_username }}">GitHub</a>
      <a href="{{ '/assets/pdf/Chengxing_Lin_Resume_EN_ZH.pdf' | relative_url }}" aria-label="CV in English and Chinese">CV</a>
      <a href="{{ '/slides-zh/' | relative_url }}">Slides</a>
    </nav>
    <div class="bio">
      <p>I am a master's student in Computer Technology at the <a href="https://www.uestc.edu.cn">University of Electronic Science and Technology of China (UESTC)</a>, advised by Prof. Wen Li and Prof. Lixin Duan. I received my bachelor's degree in Computer Science and Technology from <a href="https://www.gdut.edu.cn">Guangdong University of Technology (GDUT)</a>.</p>
      <p>My current research focuses on <strong>Agentic AI and Physical AI</strong>: how agents can plan, act, reflect, and continually improve across digital and physical environments. I am interested in agents for coding, computer use, and games, and in whether these approaches can transfer to real-world robotics.</p>
    </div>
  </div>
</section>

<section class="content-section" id="research" aria-labelledby="research-heading">
  <div class="section-heading">
    <h2 id="research-heading">Research interests</h2>
  </div>
  <div class="interest-grid">
    <article class="interest">
      <h3>Agentic AI</h3>
      <p>Agents for coding, terminal operations, computer use, and games.</p>
    </article>
    <article class="interest">
      <h3>Physical AI</h3>
      <p>Transferring agent capabilities to robotics and long-horizon embodied navigation.</p>
    </article>
    <article class="interest">
      <h3>3D understanding</h3>
      <p>Prior work on point cloud representation learning and in-context learning.</p>
    </article>
  </div>
</section>

<section class="content-section" id="publications" aria-label="Research papers">
  {% include research-list.liquid %}
</section>

<section class="content-section" id="experience" aria-labelledby="experience-heading">
  <div class="section-heading">
    <h2 id="experience-heading">Experience</h2>
  </div>
  <div class="timeline">
    <article class="timeline-entry affiliation-entry">
      <p class="timeline-date">Apr 2026 &ndash; Nov 2026</p>
      <div class="affiliation">
        <span class="affiliation-logo"><img src="{{ '/assets/img/affiliations/agibot.png' | relative_url }}" alt="" width="152" height="152" loading="lazy"></span>
        <div class="affiliation-details">
          <h3>Agibot</h3>
          <p>Research Intern</p>
        </div>
      </div>
    </article>
    <article class="timeline-entry affiliation-entry">
      <p class="timeline-date">Oct 2024 &ndash; Apr 2025</p>
      <div class="affiliation">
        <span class="affiliation-logo"><img src="{{ '/assets/img/affiliations/pony.png' | relative_url }}" alt="" width="152" height="152" loading="lazy"></span>
        <div class="affiliation-details">
          <h3>Pony.ai</h3>
          <p>Research Intern</p>
        </div>
      </div>
    </article>
  </div>
</section>

<section class="content-section" id="education" aria-labelledby="education-heading">
  <div class="section-heading">
    <h2 id="education-heading">Education</h2>
  </div>
  <div class="timeline education-list">
    <article class="timeline-entry affiliation-entry">
      <p class="timeline-date">Sep 2025 &ndash; Present</p>
      <div class="affiliation">
        <span class="affiliation-logo"><img src="{{ '/assets/img/affiliations/uestc.png' | relative_url }}" alt="" width="152" height="152" loading="lazy"></span>
        <div class="affiliation-details">
          <h3>University of Electronic Science and Technology of China</h3>
          <p>Master's student in Computer Technology <span class="text-separator">·</span> Rank: 2/81</p>
        </div>
      </div>
    </article>
    <article class="timeline-entry affiliation-entry">
      <p class="timeline-date">Sep 2021 &ndash; Jun 2025</p>
      <div class="affiliation">
        <span class="affiliation-logo"><img src="{{ '/assets/img/affiliations/gdut.png' | relative_url }}" alt="" width="152" height="152" loading="lazy"></span>
        <div class="affiliation-details">
          <h3>Guangdong University of Technology</h3>
          <p>Bachelor's degree in Computer Science and Technology <span class="text-separator">·</span> Advisor: Ruichu Cai</p>
        </div>
      </div>
    </article>
  </div>
</section>

<section class="content-section" id="awards" aria-labelledby="awards-heading">
  <div class="section-heading">
    <h2 id="awards-heading">Honors &amp; awards</h2>
  </div>
  <div class="timeline education-list">
    <article class="timeline-entry">
      <p class="timeline-date">2026</p>
      <div><h3>National Scholarship for Graduate Students</h3></div>
    </article>
    <article class="timeline-entry">
      <p class="timeline-date">2026</p>
      <div><h3>First-Class Graduate Academic Scholarship</h3></div>
    </article>
    <article class="timeline-entry">
      <p class="timeline-date">2025</p>
      <div><h3>Graduate Entrance Scholarship</h3></div>
    </article>
    <article class="timeline-entry">
      <p class="timeline-date">2022, 2023</p>
      <div><h3>Second-Class Undergraduate Scholarship</h3></div>
    </article>
  </div>
</section>
