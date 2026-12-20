---
permalink: /
title: ""
author_profile: true
redirect_from: 
  - /about/
  - /about.html
---

{% if site.google_scholar_stats_use_cdn %}
{% assign gsDataBaseUrl = "https://cdn.jsdelivr.net/gh/" | append: site.repository | append: "@" %}
{% else %}
{% assign gsDataBaseUrl = "https://raw.githubusercontent.com/" | append: site.repository | append: "/" %}
{% endif %}
{% assign url = gsDataBaseUrl | append: "google-scholar-stats/gs_data_shieldsio.json" %}

<span class='anchor' id='about-me'></span>

I am currently a postdoctoral fellow in the Department of Computer Science at Tulane University, working with [Dr. Jiang Ming](https://cs.tulane.edu/~jming/). Prior to this, I was a visiting scholar at Tulane University. I obtained my Ph.D. (2025/12) and B.S. (2019/6) degrees from the School of Cyber Science and Engineering at Wuhan University under the supervision of Prof. Guojun Peng.


E-mail: sideliu@outlook.com \| sliu35@tulane.edu

# Selected Publications
<ul class="publications">
<li>
<div class="publication">
<div class="publication__text" markdown="1">
`USENIX Security '27`  **Evidence Forks: Plural Ground Truth in OOXML-to-LLM Pipelines** <a href="https://arxiv.org/pdf/2608.25880">[pdf]</a>  <a href="/evidence-forks/">[project]</a>  <a href="https://github.com/SD957/Evidence-Forks">[code]</a>  <a href="https://miksumia.com/guide.html#:~:text=Three%20of%20their%20reading%20decisions,never%20what%20the%20file%20stores.">[real-world adoption]</a><br>
  <strong><u>Side Liu</u></strong>, Jiangpeng Liu, Jinwen Xin, Guojun Peng, Jiang Ming<br>
  To Appear in Proceedings of the 36th USENIX Security Symposium (Acceptance rate 11.8%=251/2134 (Cycle 1))
</div>
</div>
</li>

<li>
<div class="publication">
<div class="publication__text" markdown="1">
`S&P '27`  **What Users See Is Not What Models Read: Split-View PDFs in Document-to-LLM Supply Chains** <a href="https://arxiv.org/pdf/2606.15020">[pdf]</a>  <a href="/split-view-pdf/">[project]</a>  <a href="https://github.com/SD957/Split-View-PDF">[code]</a><br>
  <strong><u>Side Liu</u></strong>, Jiang Ming<br>
  To Appear in Proceedings of the 48th IEEE Symposium on Security and Privacy (Acceptance rate 15.8%=160/1012 (Cycle 1))  
  S&P Artifact Badges: Available, Functional, Reproduced
</div>
<div class="publication__badges">
  <img src="{{ '/images/ieeespbadges-available.png' | relative_url }}" alt="IEEE S&amp;P Artifact Available badge" width="68" height="68" loading="eager">
  <img src="{{ '/images/ieeespbadges-functional.png' | relative_url }}" alt="IEEE S&amp;P Artifact Functional badge" width="68" height="68" loading="eager">
  <img src="{{ '/images/ieeespbadges-reproduced.png' | relative_url }}" alt="IEEE S&amp;P Results Reproduced badge" width="68" height="68" loading="eager">
</div>
</div>
</li>

<li>
<div class="publication">
<div class="publication__text" markdown="1">
`CCS '25`  **Analyzing PDFs like Binaries: Adversarially Robust PDF Malware Analysis via Intermediate Representation and Language Model** <a href="https://arxiv.org/pdf/2506.17162">[pdf]</a><br>
  <strong><u>Side Liu</u></strong>, Jiang Ming, Guodong Zhou, Xinyi Liu, Jianming Fu, Guojun Peng<br>
  In Proceedings of the 32nd ACM Conference on Computer and Communications Security (Acceptance rate 13.9%=316/2278)  
  CCS Artifact Badges: Available, Functional, Reproduced
</div>
<div class="publication__badges">
  <img src="{{ '/images/ccs_artifacts_available_v1_1.png' | relative_url }}" alt="ACM Artifacts Available badge" width="68" height="68" loading="eager">
  <img src="{{ '/images/ccs_artifacts_evaluated_functional_v1_1.png' | relative_url }}" alt="ACM Artifacts Evaluated — Functional badge" width="68" height="68" loading="eager">
  <img src="{{ '/images/ccs_results_reproduced_v1_1.png' | relative_url }}" alt="ACM Results Reproduced badge" width="68" height="68" loading="eager">
</div>
</div>
</li>

<li>
<div class="publication">
<div class="publication__text" markdown="1">
`USENIX Security '25`  **VAPD: An Anomaly Detection Model for PDF Malware Forensics with Adversarial Robustness** <a href="https://www.usenix.org/system/files/usenixsecurity25-liu-side.pdf">[pdf]</a><br>
  <strong><u>Side Liu</u></strong>, Jiang Ming, Yilin Zhou, Jianming Fu, Guojun Peng<br>
  In Proceedings of the 34th USENIX Security Symposium (Acceptance rate 17.1%=407/2385)  
  USENIX Artifact Badges: Available, Functional
</div>
<div class="publication__badges">
  <img src="{{ '/images/usenixbadges-available-v2.png' | relative_url }}" alt="USENIX Artifact Available badge" width="68" height="68" loading="eager">
  <img src="{{ '/images/usenixbadges-functional-v2.png' | relative_url }}" alt="USENIX Artifact Evaluated — Functional badge" width="68" height="68" loading="eager">
</div>
</div>
</li>
</ul>


<!-- - `Computers & Security '25`  **A Survey on Android Dynamic Evasive Malware: Taxonomy, Countermeasures and Open Challenges**  
  Dongni Zhang, Xiuzhang Yang, **Side Liu**, Yilin Zhou, Jianming Fu, Guojun Peng  
  *Computers & Security, Volume 159, December 2025*

- `IOTJ '25`  **MODFuzz: A Multi-Objective Directed Fuzzer for USB Drivers**  
  Yilin Zhou, Guojun Peng, Xingliang Wang, Chenyang Wang, Zichuan Li, **Side Liu**, Yanhao Wang, Xiuzhang Yang, Jianming Fu  
  *IEEE Internet of Things Journal, 2025*

- `Computers & Security '24`  **A Survey on the Evolution of Fileless Attacks and Detection Techniques**   
  **Side Liu**, Guojun Peng, Haitao Zeng, Jianming Fu   
  *Computers & Security, Volume 137, February 2024* -->





# Honors and Awards
- *2026 -*  Noteworthy Reviewer Recognition for USENIX Security 2026 Artifact Evaluation.
- *2022 -*  2nd at Datacon Data Security Analytics Competition: Cybercrime Analysis Track.
- *2021 -*  4th at Datacon Data Security Analytics Competition: Email Security Track.
- *2019 -*  Outstanding Bachelor's Degree Thesis of Wuhan University.



# Services

- Program Committee
  - USENIX Secuity 2027 


- Conference Artifact Evaluation Committee (AEC)
  - USENIX Secuity 2026 

- Conference External Reviewer

  - USENIX Secuity 2026, 2025, 2024
  - PLDI 2026

- Journal Reviewer

  - IEEE Transactions on Dependable and Secure Computing (2026)
  - Information Processing and Management (2026)
  - Computers & Security (2026)
  - Cybersecurity (2025)

- Teaching Assistant

  - Software Security@Wuhan University, 2019 Fall, 2021 Fall

  


# Internships
- *2024.06 - 2024.08*, Tencent Keen Lab, China
  - Security research on intrusion detection and analysis, conducting comprehensive analysis of audit logs using provenance graphs and LLMs.
