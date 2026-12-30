---
layout: academic
title: about
permalink: /
campus: true
---

<div class="campus-opening">
  {% include campus.liquid %}

  <section class="campus-intro" aria-labelledby="intro-heading">
    <h1 id="intro-heading">I study how agents <span>learn to interact</span> in games and in the physical world.</h1>
    <p>I’m a master’s student at <a href="https://www.uestc.edu.cn">UESTC</a>, advised by Wen Li and Lixin Duan.</p>
    <div class="campus-links">
      <a href="mailto:{{ site.email }}">{{ site.email }}</a>
      <a href="https://github.com/{{ site.github_username }}">GitHub</a>
      <a href="{{ '/assets/pdf/Chengxing_Lin_Resume_EN_ZH.pdf' | relative_url }}">CV</a>
      <a href="{{ '/slides-zh/' | relative_url }}">Slides</a>
    </div>
  </section>
</div>

<section class="campus-about profile-block" id="about" aria-labelledby="about-heading">
  <div class="portrait-frame"><img class="portrait" src="{{ '/assets/img/lcx.jpg' | relative_url }}" alt="Chengxing Lin" width="768" height="1024" loading="lazy"></div>
  <div class="bio">
    <h2 id="about-heading">About me</h2>
    <p>I am a master's student in Computer Technology at the <a href="https://www.uestc.edu.cn">University of Electronic Science and Technology of China (UESTC)</a>, advised by Prof. Wen Li and Prof. Lixin Duan. I received my bachelor's degree in Computer Science and Technology from <a href="https://www.gdut.edu.cn">Guangdong University of Technology (GDUT)</a>.</p>
    <p>I started out working on 3D point clouds. These days I’m interested in how an agent finds its way through an unfamiliar place. In <a href="#playnavigation">PlayNavigation</a>, we turn navigation into a first-person game. One agent redesigns the interface and game mechanics, while another plays the game and refines its strategy.</p>
  </div>
</section>

<section class="content-section profile-block" id="interests" aria-labelledby="research-heading">
  <div class="section-heading">
    <h2 id="research-heading">Research interests</h2>
    <img class="section-art" src="{{ '/assets/img/campus/interests.webp' | relative_url }}" alt="" width="640" height="480" loading="lazy">
  </div>
  <div class="interest-grid">
    <article class="interest">
      <h3>Agentic AI</h3>
      <p>How can an agent get better at playing a game, writing code, or using a computer by learning from its own attempts?</p>
    </article>
    <article class="interest">
      <h3>Physical AI</h3>
      <p>What can a robot learn from games that helps it follow a long instruction in an unfamiliar building?</p>
    </article>
    <article class="interest">
      <h3>3D understanding</h3>
      <p>How can a model infer a new task from just a few examples of 3D point clouds?</p>
    </article>
  </div>
</section>

<section class="content-section" id="research" aria-label="Research papers">
  <div id="publications">
    {% include research-list.liquid %}
  </div>
</section>

<section class="content-section profile-block history" id="experience" aria-labelledby="experience-heading">
  <h2 id="experience-heading">Experience</h2>
  <article class="history-entry">
    <img class="history-art" src="{{ '/assets/img/campus/wayfinding.webp' | relative_url }}" width="640" height="480" alt="" loading="lazy">
    <img class="affiliation-logo" src="{{ '/assets/img/affiliations/agibot.png' | relative_url }}" width="152" height="152" alt="" loading="lazy">
    <h3>AgiBot</h3>
    <p class="history-meta">Research Intern <span><time datetime="2026-04">Apr 2026</time> – <time datetime="2026-11">Nov 2026</time></span></p>
    <p class="history-note">I helped train and deploy <a href="{{ '/slides/#x-nav-training' | relative_url }}">X-Nav</a>, a vision-language navigation system for the Lingxi X2 humanoid.</p>
  </article>
  <article class="history-entry">
    <img class="history-art" src="{{ '/assets/img/campus/robotaxi.webp' | relative_url }}" width="640" height="480" alt="" loading="lazy">
    <img class="affiliation-logo pony" src="{{ '/assets/img/affiliations/pony.png' | relative_url }}" width="152" height="152" alt="" loading="lazy">
    <h3>Pony.ai</h3>
    <p class="history-meta">Research Intern <span><time datetime="2024-10">Oct 2024</time> – <time datetime="2025-04">Apr 2025</time></span></p>
    <p class="history-note">I worked on <a href="{{ '/slides/#pony-distill' | relative_url }}">vision models for autonomous driving</a>, from pretraining on 10M+ images to distilling ViT-B into ViT-Tiny.</p>
  </article>
</section>

<section class="content-section profile-block history" id="education" aria-labelledby="education-heading">
  <h2 id="education-heading">Education</h2>
  <article class="history-entry">
    <img class="history-art" src="{{ '/assets/img/campus/experience.webp' | relative_url }}" width="640" height="480" alt="" loading="lazy">
    <img class="affiliation-logo seal" src="{{ '/assets/img/affiliations/uestc.png' | relative_url }}" width="152" height="152" alt="" loading="lazy">
    <h3>University of Electronic Science and Technology of China</h3>
    <p class="history-meta">M.S. in Computer Technology <span><time datetime="2025-09">Sep 2025</time> – Present</span></p>
    <p class="history-note">I’m advised by Wen Li and Lixin Duan and rank 2nd in a class of 81.</p>
  </article>
  <article class="history-entry">
    <img class="history-art" src="{{ '/assets/img/campus/education.webp' | relative_url }}" width="640" height="480" alt="" loading="lazy">
    <img class="affiliation-logo seal" src="{{ '/assets/img/affiliations/gdut.png' | relative_url }}" width="152" height="152" alt="" loading="lazy">
    <h3>Guangdong University of Technology</h3>
    <p class="history-meta">B.Eng. in Computer Science and Technology <span><time datetime="2021-09">Sep 2021</time> – <time datetime="2025-06">Jun 2025</time></span></p>
    <p class="history-note">I studied <a href="#point-clouds">self-supervised learning for 3D point clouds</a> under the supervision of Ruichu Cai.</p>
  </article>
</section>

<section class="content-section profile-block" id="awards" aria-labelledby="awards-heading">
  <div class="section-heading">
    <h2 id="awards-heading">Honors &amp; awards</h2>
    <img class="section-art" src="{{ '/assets/img/campus/awards.webp' | relative_url }}" alt="" width="640" height="480" loading="lazy">
  </div>
  <div class="timeline awards-list">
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
