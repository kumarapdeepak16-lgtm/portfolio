import type { PortfolioData } from '../types/portfolio.ts';

export const DEFAULT_PORTFOLIO: PortfolioData = {
  profile: {
    name: 'Deepak Kumar A. P.',
    headline: 'Deep-Tech Innovator | Electronics Engineer | AI & VLSI Developer',
    heroTagline: 'Engineering Intelligent Solutions for Real-World Challenges.',
    heroDescription:
      'Exploring the intersection of semiconductor engineering, artificial intelligence, embedded systems, and next-generation technology innovation.',
    aboutParagraphs: [
      'I am a third-year Electronics Engineering student specializing in VLSI Design and Technology at PSNA College of Engineering and Technology (Autonomous), Dindigul, Tamil Nadu, India.',
      'My technical interests span semiconductor design, front-end VLSI development, Design for Testability (DFT), Static Timing Analysis (STA), artificial intelligence, machine learning, deep learning, data science, embedded systems, and multi-sensor integration.',
      'I actively develop engineering projects that integrate hardware, software, and intelligent computing. Beyond engineering, I focus on entrepreneurship, intellectual property development, and transforming practical technical concepts into scalable solutions with meaningful societal impact.',
    ],
    degree: 'B.E. Electronics Engineering',
    specialization: 'VLSI Design and Technology',
    institution: 'PSNA College of Engineering and Technology (Autonomous)',
    location: 'Dindigul, Tamil Nadu, India',
    academicStatus: 'Third-year engineering student',
    email: 'kumarapdeepak16@gmail.com',
    linkedinUrl:
      'https://www.linkedin.com/in/deepak-kumar-a-p-757b91339?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    githubHandle: 'kumarapdeepak16-lgtm',
    githubUrl: 'https://github.com/kumarapdeepak16-lgtm',
    profilePhotoUrl: '/assets/aistudio/IMG-20261227-WA0001_d913bd38.jpg',
    coverPhotoUrl: '',
    technicalResumePdfUrl: '',
    founderResumePdfUrl: '',
    technicalResumeSummary:
      'Third-year B.E. Electronics Engineering student specializing in VLSI Design and Technology with hands-on coursework and projects spanning RTL-to-GDS flow (NPTEL), DFT and STA fundamentals, embedded systems, Python/C/C++ development, Linux fundamentals & networking (Red Hat RH104, Alison), data science & machine learning (DecodeLabs Virtual Internship, Alison), and registered software IP (Copyright SW-2026023289).',
    founderResumeSummary:
      'Engineering innovator and inventor with 3 published patents and 1 granted Government of India copyright (SW-2026023289), building early-stage deep-tech initiatives across AI operating systems (MASHA AIOS), environmental restoration (Eden Sync), semiconductor education (VLSI Expert), and renewable-powered marine monitoring.',
  },
  programmingSkills: [
    {
      id: 'skill-c',
      name: 'C',
      domainTag: 'Systems & Embedded',
      description:
        'Structured programming, memory-aware logic, firmware fundamentals, and low-level hardware interfacing.',
      proficiencyLabel: 'Editable in Admin',
      relatedProjects: ['Multi-Mission Drone Monitoring System', 'Underwater Multi-Mission Monitoring System'],
      published: true,
    },
    {
      id: 'skill-cpp',
      name: 'C++',
      domainTag: 'Systems & Compute',
      description:
        'Object-oriented systems programming, algorithmic problem solving, and performance-oriented module design.',
      proficiencyLabel: 'Editable in Admin',
      relatedProjects: ['MASHA AIOS', 'VLSI Expert'],
      published: true,
    },
    {
      id: 'skill-python',
      name: 'Python',
      domainTag: 'AI & Automation',
      description:
        'Machine learning experimentation, computer vision workflows, data processing, and rapid engineering scripting.',
      proficiencyLabel: 'Editable in Admin',
      relatedProjects: ['QR Code-Based Road AI Audit System', 'MASHA AIOS', 'Eden Sync'],
      published: true,
    },
    {
      id: 'skill-shell',
      name: 'Linux Shell Scripting',
      domainTag: 'Dev Environment',
      description:
        'Unix command-line workflows, Linux network administration, task automation, process management, and EDA/development environment scripting.',
      proficiencyLabel: 'Red Hat RH104 & Alison Certified',
      relatedProjects: ['MASHA AIOS', 'VLSI Expert'],
      published: true,
    },
    {
      id: 'skill-verilog',
      name: 'Verilog',
      domainTag: 'Hardware Description',
      description:
        'RTL modeling, combinational and sequential digital design, simulation, and RTL-to-GDSII flow study.',
      proficiencyLabel: 'Editable in Admin',
      relatedProjects: ['VLSI Expert'],
      published: true,
    },
    {
      id: 'skill-systemverilog',
      name: 'SystemVerilog',
      domainTag: 'Design & Verification',
      description:
        'Structured digital design constructs, testbench development fundamentals, and functional verification concepts.',
      proficiencyLabel: 'Editable in Admin',
      relatedProjects: ['VLSI Expert'],
      published: true,
    },
    {
      id: 'skill-embedded-c',
      name: 'Embedded C',
      domainTag: 'Microcontrollers',
      description:
        'ESP32 and microcontroller programming, peripheral interfacing, sensor telemetry, and real-time control routines.',
      proficiencyLabel: 'Editable in Admin',
      relatedProjects: ['Multi-Mission Drone Monitoring System', 'Underwater Multi-Mission Monitoring System'],
      published: true,
    },
    {
      id: 'skill-vhdl',
      name: 'VHDL',
      domainTag: 'Hardware Description',
      description:
        'Strongly typed hardware description for digital logic modeling, academic labs, and semiconductor practice problems.',
      proficiencyLabel: 'Editable in Admin',
      relatedProjects: ['VLSI Expert'],
      published: true,
    },
  ],
  industryDomains: [
    {
      id: 'domain-embedded',
      code: '01',
      title: 'Embedded Systems and Sensor Integration',
      description:
        'Hardware-software integration across microcontrollers, telemetry pipelines, and real-time field monitoring.',
      groups: [
        {
          label: 'Core Capabilities',
          items: [
            'Embedded system development',
            'Embedded C programming',
            'ESP32 and microcontroller integration',
            'Sensor interfacing and multi-sensor integration',
            'IoT architecture',
            'Hardware-software integration',
            'Real-time monitoring systems',
            'Telemetry and communication systems',
          ],
        },
      ],
    },
    {
      id: 'domain-ai',
      code: '02',
      title: 'Artificial Intelligence and Data Technologies',
      description:
        'Applied intelligent systems supporting inspection, environmental observation, and structured data analysis.',
      groups: [
        {
          label: 'Focus Areas',
          items: [
            'Machine Learning (ML)',
            'Deep Learning (DL)',
            'Data Science (DS)',
            'Computer Vision',
            'AI-based monitoring systems',
            'Intelligent data processing',
            'Model development and experimentation',
          ],
        },
      ],
    },
    {
      id: 'domain-vlsi',
      code: '03',
      title: 'VLSI and Semiconductor Engineering',
      description:
        'Front-end digital design, testability architecture, and timing analysis aligned with modern ASIC flows.',
      groups: [
        {
          label: 'Front-End Design',
          items: [
            'RTL Design',
            'Verilog',
            'SystemVerilog',
            'VHDL',
            'Digital Design',
            'Functional Verification',
          ],
        },
        {
          label: 'Design for Testability (DFT)',
          items: [
            'DFT fundamentals',
            'Scan architecture',
            'Design-for-test concepts',
            'Testability analysis',
          ],
        },
        {
          label: 'Static Timing Analysis (STA)',
          items: [
            'STA fundamentals',
            'Timing constraints',
            'Setup and hold analysis',
            'Timing report interpretation',
          ],
        },
      ],
    },
    {
      id: 'domain-computing',
      code: '04',
      title: 'Computing and Development Environments',
      description:
        'Foundational systems tooling, version control workflows, and parallel compute exploration.',
      groups: [
        {
          label: 'Tooling & Workflows',
          items: [
            'Linux environments',
            'Shell scripting',
            'GPU computing fundamentals',
            'CUDA learning and experimentation',
            'Git and GitHub',
            'Structured development workflows',
          ],
        },
      ],
    },
  ],
  ipRecords: [
    {
      id: 'ip-patent-01',
      code: 'Patent 01',
      kind: 'patent',
      statusLabel: 'Published Patent',
      title: 'Multi-Mission Drone System',
      officialTitle: '',
      summary:
        'A drone-based multi-mission monitoring system designed around before, during, and after assessment criteria for structured monitoring, observation, and situational analysis.',
      highlights: [
        'Multi-mission monitoring architecture',
        'Multi-sensor integration framework',
        'Environmental observation workflows',
        'Before, during, and after assessment methodology',
      ],
      patentPublicationNumber: '',
      inventorDetails: '',
      publicationDate: '',
      copyrightRegistrationNumber: '',
      grantDate: '',
      coverImageUrl: '',
      documentPdfUrl: '',
      verificationUrl: '',
      disclaimerNote:
        'Status verified as a published patent (distinct from a granted patent). Official publication numbers and filings can be uploaded via the Admin Dashboard.',
      published: true,
    },
    {
      id: 'ip-patent-02',
      code: 'Patent 02',
      kind: 'patent',
      statusLabel: 'Published Patent',
      title: 'Non-Intrusive Person and Border Scanning Device',
      officialTitle: '',
      summary:
        'A non-intrusive scanning technology concept developed for person and border screening applications.',
      highlights: [
        'Non-intrusive screening concept',
        'Person and border application scope',
        'Confidential technical details withheld for public release',
      ],
      patentPublicationNumber: '',
      inventorDetails: '',
      publicationDate: '',
      copyrightRegistrationNumber: '',
      grantDate: '',
      coverImageUrl: '',
      documentPdfUrl: '',
      verificationUrl: '',
      disclaimerNote:
        'Only approved, non-confidential conceptual information is shown publicly. Official filing details can be updated via the Admin Dashboard.',
      published: true,
    },
    {
      id: 'ip-patent-03',
      code: 'Patent 03',
      kind: 'patent',
      statusLabel: 'Published Patent',
      title: 'Tri-Layer Cup Design',
      officialTitle: '',
      summary:
        'An innovative tri-layer cup design developed as a structured product engineering and intellectual property project.',
      highlights: [
        'Tri-layer structural product concept',
        'Design-oriented intellectual property filing',
        'Ready for official design drawing uploads',
      ],
      patentPublicationNumber: '',
      inventorDetails: '',
      publicationDate: '',
      copyrightRegistrationNumber: '',
      grantDate: '',
      coverImageUrl: '',
      documentPdfUrl: '',
      verificationUrl: '',
      disclaimerNote:
        'Status verified as a published patent (distinct from a granted patent). Add official reference numbers and PDF documents in Admin.',
      published: true,
    },
    {
      id: 'ip-copyright-01',
      code: 'Copyright 01',
      kind: 'copyright',
      statusLabel: 'Copyright Granted',
      title: 'QR Code-Based Road AI Audit System',
      officialTitle:
        'AI - Driven Smart Road Audit System with QR-Based Public Complaint Integration',
      summary:
        'Registered program coding for a road audit system integrating QR-based public complaint workflows, built with Python, HTML, CSS, JavaScript, and TensorFlow. Owner and Publisher: PSNA College of Engineering and Technology, Dindigul – 624622.',
      highlights: [
        'Certificate No.: SW-2026023289 · Application No.: SW-13560/2026-CO',
        'Filed: 25/03/2026 · Date of ROC (Grant): 10/07/2026',
        'Languages: Python, HTML, CSS, JavaScript, TensorFlow',
        'Owner & Publisher: PSNA College of Engineering and Technology',
      ],
      patentPublicationNumber: '',
      inventorDetails:
        'Dr. P. Maniraj Kumar (Professor & Head – EE VLSI Design and Technology), Mithran B, Deepak Kumar A P — PSNA College of Engineering and Technology, Dindigul – 624622',
      publicationDate: '25/03/2026',
      copyrightRegistrationNumber: 'SW-2026023289',
      grantDate: '10/07/2026',
      coverImageUrl: '/assets/aistudio/IMG-20261231-WA0008_0bd23406.jpg',
      documentPdfUrl: '',
      verificationUrl: '',
      disclaimerNote:
        'Official Copyright Certificate issued by the Copyright Office, Government of India (Rule 70 of The Copyright Rules; Extracts from the Register of Copyrights). Application No.: SW-13560/2026-CO.',
      published: true,
    },
  ],
  projects: [
    {
      id: 'proj-road-ai-audit',
      slug: 'qr-code-road-ai-audit-system',
      category: 'completed',
      code: 'Project 01',
      title: 'QR Code-Based Road AI Audit System',
      statusLabel: 'Completed · Copyright Granted',
      shortSummary:
        'Digital road auditing and monitoring system leveraging QR-code identification for asset tracking, inspection workflows, reporting, and structured audit documentation.',
      overview:
        'A digital road auditing and monitoring application built to organize road infrastructure inspection through unique QR-code asset identifiers, enabling consistent reporting and traceable audit documentation.',
      problemStatement:
        'Conventional road inspection records often rely on fragmented manual logs that make it difficult to verify asset identity, inspect longitudinal condition histories, or maintain consistent audit trails.',
      proposedSolution:
        'By associating road segments or assets with scannable QR codes linked to structured digital records and reporting workflows, inspection teams can capture, organize, and review audit entries consistently.',
      technicalArchitecture:
        'Program coding for road audit workflows combining QR-based public complaint integration with TensorFlow-assisted analysis and a web interface built in Python, HTML, CSS, and JavaScript. Upload the final architecture diagram in the Admin Dashboard.',
      technologies: ['Python', 'TensorFlow', 'JavaScript', 'HTML & CSS', 'QR-Based Integration'],
      highlights: [
        'Registered Copyright Certificate No.: SW-2026023289',
        'QR-based road asset & public complaint integration',
        'AI-driven inspection & structured audit documentation',
        'Co-authored with Dr. P. Maniraj Kumar & Mithran B (PSNA CET)',
      ],
      developmentProcess: [
        'Problem definition and QR-based road audit workflow mapping',
        'Python, TensorFlow, HTML, CSS & JavaScript system implementation',
        'Copyright application filed (SW-13560/2026-CO on 25/03/2026)',
        'Official Copyright Certificate issued (SW-2026023289 · ROC 10/07/2026)',
      ],
      ipReferenceId: 'ip-copyright-01',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote:
        'Registered under the Copyright Act, 1957 (Government of India). Certificate No. SW-2026023289, Application No. SW-13560/2026-CO, Owner: PSNA College of Engineering and Technology, Dindigul.',
      published: true,
    },
    {
      id: 'proj-drone-monitoring',
      slug: 'multi-mission-drone-monitoring-system',
      category: 'completed',
      code: 'Project 02',
      title: 'Multi-Mission Drone Monitoring System',
      statusLabel: 'Completed Project · Patent Published',
      shortSummary:
        'Drone-based multi-mission monitoring concept structured around before, during, and after assessment criteria for environmental observation and situational analysis.',
      overview:
        'A multi-mission aerial monitoring concept built to combine sensor integration and structured mission assessment phases—before, during, and after—for reliable observation and analysis.',
      problemStatement:
        'Single-purpose observation flights frequently lack a consistent lifecycle methodology to compare baseline conditions, active event behavior, and post-event outcomes.',
      proposedSolution:
        'A multi-mission drone framework integrating configurable sensors with a structured three-stage assessment model (before, during, and after) to support systematic environmental observation.',
      technicalArchitecture:
        'Multi-sensor payload concept integrated with aerial observation workflows and mission-based data collection pipelines. Upload system architecture diagram and prototype images in the Admin Dashboard.',
      technologies: ['Embedded C', 'Multi-Sensor Integration', 'Telemetry Concepts', 'Environmental Observation'],
      highlights: [
        'Drone system architecture',
        'Multi-sensor integration',
        'Mission-based monitoring workflows',
        'Before, during, and after assessment framework',
      ],
      developmentProcess: [
        'Mission lifecycle definition (before, during, and after criteria)',
        'Sensor integration planning and conceptual system architecture',
        'Prototype documentation and patent publication',
      ],
      ipReferenceId: 'ip-patent-01',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote: 'Published patent status (not yet a granted patent). Upload real prototype photos in Admin.',
      published: true,
    },
    {
      id: 'proj-border-scanning',
      slug: 'non-intrusive-person-border-scanning-device',
      category: 'completed',
      code: 'Project 03',
      title: 'Non-Intrusive Person and Border Scanning Device',
      statusLabel: 'Patent Published',
      shortSummary:
        'Non-intrusive scanning technology concept formulated for person and border screening applications, presented with approved non-confidential information.',
      overview:
        'An intellectual property concept focused on non-intrusive scanning approaches for person and border screening environments.',
      problemStatement:
        'Screening checkpoints benefit from thoughtful non-intrusive engineering concepts designed to respect operational practicality and human safety.',
      proposedSolution:
        'A conceptual non-intrusive scanning device architecture documented as a published patent filing.',
      technicalArchitecture:
        'Public details are limited to approved, non-confidential conceptual descriptions. Technical schematics may be uploaded via the Admin Dashboard once cleared for public display.',
      technologies: ['Electronics Engineering', 'Sensor Concepts', 'System Design', 'Intellectual Property'],
      highlights: [
        'Non-intrusive screening concept',
        'Person and border application scope',
        'Approved non-confidential overview only',
      ],
      developmentProcess: [
        'Conceptual problem formulation',
        'High-level non-intrusive scanning approach definition',
        'Patent documentation and publication',
      ],
      ipReferenceId: 'ip-patent-02',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote:
        'Strictly limited to approved, non-confidential conceptual information and official IP references.',
      published: true,
    },
    {
      id: 'proj-tri-layer-cup',
      slug: 'tri-layer-cup-design',
      category: 'completed',
      code: 'Project 04',
      title: 'Tri-Layer Cup Design',
      statusLabel: 'Patent Published',
      shortSummary:
        'Innovative product design concept centered on a tri-layer cup structure, documented as a published intellectual property filing.',
      overview:
        'A physical product engineering concept exploring a tri-layer cup structural configuration developed as an intellectual property project.',
      problemStatement:
        'Everyday vessel designs present opportunities for structural rethinking across usability, layering, and functional utility.',
      proposedSolution:
        'A tri-layer cup design concept developed with structured product objectives and documented for patent publication.',
      technicalArchitecture:
        'Product design illustration slot ready for CAD renders, cross-section drawings, and approved reference sheets uploaded via the Admin Dashboard.',
      technologies: ['Product Design', 'Structural Concept', 'Design Documentation'],
      highlights: [
        'Tri-layer structural concept',
        'Product design objectives',
        'Official patent reference integration',
      ],
      developmentProcess: [
        'Concept exploration and layer objective definition',
        'Structural design documentation',
        'Patent publication filing',
      ],
      ipReferenceId: 'ip-patent-03',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote: 'Published patent status. Upload approved product illustrations and filing PDF in Admin.',
      published: true,
    },
    {
      id: 'proj-masha-aios',
      slug: 'masha-aios',
      category: 'startup',
      code: 'Venture 01',
      title: 'MASHA AIOS',
      statusLabel: 'In Progress',
      shortSummary:
        'An AI operating system initiative exploring intelligent computing architectures, AI-driven workflows, and operating system integration.',
      overview:
        'MASHA AIOS is an ongoing engineering and startup initiative exploring how artificial intelligence workflows and intelligent interaction models can be integrated closely with operating system layers.',
      problemStatement:
        'Most AI workflows sit loosely above legacy operating systems as isolated tools, creating friction when orchestrating system-level context and automation.',
      proposedSolution:
        'Exploring an AI-oriented operating system architecture centered on intelligent interactions, structured workflow orchestration, and progressive MVP development.',
      technicalArchitecture:
        'Architecture under active development: AIOS system concept, interaction layer design, and early kernel integration exploration. Neither the operating system nor kernel integration is claimed to be fully completed.',
      technologies: ['C / C++', 'Python', 'Linux Environments', 'Shell Scripting', 'AIOS Architecture'],
      highlights: [
        'AIOS architectural exploration',
        'AI-powered interaction concepts',
        'System integration research',
        'Kernel integration work in progress',
        'MVP development',
      ],
      developmentProcess: [
        'AIOS architectural framing and design notes',
        'System interaction prototype planning',
        'Ongoing kernel integration research and MVP iterations',
      ],
      ipReferenceId: '',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote:
        'Active development project. Operating system and kernel integration are ongoing works in progress and are not claimed as complete.',
      published: true,
    },
    {
      id: 'proj-eden-sync',
      slug: 'eden-sync',
      category: 'startup',
      code: 'Venture 02',
      title: 'Eden Sync',
      statusLabel: 'App Development · Project',
      shortSummary:
        'An environmental technology application focused on land restoration, identifying damaged or unused land, and coordinating restoration activities.',
      overview:
        'Eden Sync is a software project dedicated to land restoration and environmental damage control, connecting land identification, field monitoring, digital documentation, and stakeholder coordination.',
      problemStatement:
        'Damaged and underutilized land parcels frequently lack centralized tracking, making it harder for communities and stakeholders to coordinate restoration activities and maintain documentation.',
      proposedSolution:
        'A structured application concept supporting identification of degraded land, restoration project management, field activity tracking, and transparent digital documentation.',
      technicalArchitecture:
        'Application architecture centered on restoration records, environmental monitoring inputs, field documentation workflows, and multi-stakeholder coordination views.',
      technologies: ['Python', 'Application Development', 'Environmental Monitoring', 'Data Workflows'],
      highlights: [
        'Land restoration initiatives',
        'Identification of damaged and unused land',
        'Environmental monitoring and field activity tracking',
        'Digital documentation and stakeholder coordination',
      ],
      developmentProcess: [
        'Environmental impact framing and restoration workflow definition',
        'Application feature scoping and data modeling',
        'Ongoing application development',
      ],
      ipReferenceId: '',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote: 'Application currently under development. Upload screenshots and demos via the Admin Dashboard.',
      published: true,
    },
    {
      id: 'proj-vlsi-expert',
      slug: 'vlsi-expert',
      category: 'startup',
      code: 'Venture 03',
      title: 'VLSI Expert',
      statusLabel: 'Platform Development',
      shortSummary:
        'A specialized hardware engineering learning and coding practice platform designed to build practical Verilog, VHDL, and semiconductor career skills.',
      overview:
        'VLSI Expert is an education and practice platform under development for aspiring electronics, RTL, and semiconductor engineers seeking hands-on hardware coding problems and structured interview preparation.',
      problemStatement:
        'While software engineers benefit from abundant interactive coding platforms, core hardware and VLSI learners have comparatively fewer structured spaces to practice Verilog, VHDL, and semiconductor interview workflows.',
      proposedSolution:
        'A focused platform organizing hardware coding practice, curated Verilog and VHDL problem sets, technical assessments, evaluation workflows, and semiconductor career preparation resources.',
      technicalArchitecture:
        'Platform architecture combining structured problem collections, HDL practice modules, assessment workflows, and learner progress tracking. Currently in platform development.',
      technologies: ['Verilog', 'SystemVerilog', 'VHDL', 'RTL Design', 'Web Platform Development'],
      highlights: [
        'Core hardware coding practice',
        'Verilog and VHDL problem collections',
        'Technical assessments and evaluation workflows',
        'Semiconductor interview and career preparation',
      ],
      developmentProcess: [
        'Curriculum taxonomy and HDL practice scoping',
        'Problem set structure and interview preparation tracks',
        'Platform design and iterative development',
      ],
      ipReferenceId: '',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote: 'Platform currently in development stage.',
      published: true,
    },
    {
      id: 'proj-underwater-monitoring',
      slug: 'underwater-multi-mission-monitoring-system',
      category: 'startup',
      code: 'Venture 04',
      title: 'Underwater Multi-Mission Monitoring System',
      statusLabel: 'Research and Design Development',
      shortSummary:
        'Renewable-energy-supported underwater monitoring architecture combining autonomous underwater pods, surface buoys, and AI-assisted marine observation.',
      overview:
        'An ongoing research and design project exploring a long-duration marine monitoring concept that pairs multi-pod underwater units with surface buoy infrastructure powered by solar and wind renewable energy.',
      problemStatement:
        'Long-duration marine environmental observation, pollution tracking, and underwater infrastructure monitoring face significant power autonomy, communication, and maintenance constraints.',
      proposedSolution:
        'A conceptual architecture linking autonomous underwater monitoring pods to a renewable-energy-equipped surface buoy featuring solar and wind harvesting, energy storage management, communication relays, and AI-assisted data processing.',
      technicalArchitecture:
        'Research architecture spanning underwater multi-pod sensor units, surface buoy communication bridge, solar/wind energy harvesting and storage subsystems, and AI-assisted monitoring pipelines. Upload architecture diagrams and pod concepts in Admin.',
      technologies: [
        'Embedded Systems',
        'Multi-Sensor Integration',
        'Solar & Wind Energy Architecture',
        'Underwater-to-Surface Communication',
        'AI-Assisted Monitoring',
      ],
      highlights: [
        'Multi-pod underwater monitoring concept',
        'Surface buoy with solar and wind renewable energy',
        'Energy storage and management research',
        'Marine pollution, species, and infrastructure observation',
        'Pod-to-surface communication and AI-assisted processing',
      ],
      developmentProcess: [
        'Marine monitoring mission requirements and renewable power study',
        'Surface buoy and underwater pod conceptual architecture',
        'Communication and AI-assisted data workflow exploration',
      ],
      ipReferenceId: '',
      coverImageUrl: '',
      screenshots: [],
      architectureDiagramUrl: '',
      demoVideoUrl: '',
      githubUrl: '',
      liveDemoUrl: '',
      disclaimerNote:
        'Ongoing research and design development project — not a commercially deployed product.',
      published: true,
    },
  ],
  certifications: [
    {
      id: 'cert-nptel-rtl-gdsii',
      title: 'VLSI Design Flow: RTL to GDS',
      issuingOrganization: 'NPTEL · IIIT Delhi & IIT Madras (SWAYAM)',
      dateLabel: 'Jul–Oct 2026',
      kind: 'Certification',
      domain: 'VLSI & Semiconductor',
      credentialId: 'NPTEL26EE147S659501889',
      credentialMeta: '12-week course · 4 credits recommended · Score: 50% (Assignments 18.44/25, Exam 30.75/75)',
      description:
        'Funded by the Ministry of Education, Govt. of India. Covered the end-to-end digital ASIC flow from Register-Transfer Level (RTL) design through GDSII physical implementation among 6,209 registered candidates.',
      credentialNote: 'Roll No.: NPTEL26EE147S659501889 · Signed by Prof. Sumit J. Darak (IIIT Delhi) & Prof. Andrew Thangaraj (IIT Madras).',
      imageUrl: '/assets/aistudio/IMG-20261231-WA0009_ceef4fc9.jpg',
      pdfUrl: '',
      verificationUrl: '',
      published: true,
    },
    {
      id: 'cert-redhat-rh104',
      title: 'Getting Started with Linux Fundamentals (RH104 - RHA) - Ver. 9.1',
      issuingOrganization: 'Red Hat Training',
      dateLabel: 'March 27, 2026',
      kind: 'Certification',
      domain: 'Linux & Systems',
      credentialId: 'RH104 - Ver. 9.1',
      credentialMeta: 'Certificate of Attendance · 16 credit hours',
      description:
        'Foundational Red Hat Linux training covering command-line operations, system navigation, file permissions, and core Linux administration workflows.',
      credentialNote: 'Verified via Credly digital badge.',
      imageUrl: '/assets/aistudio/IMG-20261231-WA0007_90d25a62.jpg',
      pdfUrl: '',
      verificationUrl: 'https://www.credly.com/badges/56ccca60-7273-416d-8617-c2cf0798d258',
      published: true,
    },
    {
      id: 'cert-alison-linux-net',
      title: 'Linux Network Administrator',
      issuingOrganization: 'Alison (CPD Certified)',
      dateLabel: '6/12/2025',
      kind: 'Certification',
      domain: 'Linux & Systems',
      credentialId: '3517-50030047',
      credentialMeta: 'CPD Certified · Date of Award: 6/12/2025',
      description:
        'Coursework focused on Linux networking configuration, administrative services, and system-level network management.',
      credentialNote: 'Verification Code: 3517-50030047.',
      imageUrl: '/assets/aistudio/IMG-20261231-WA0005_f06491f2.jpg',
      pdfUrl: '',
      verificationUrl: '',
      published: true,
    },
    {
      id: 'cert-decodelabs-ds',
      title: 'Virtual Internship Program — Data Science',
      issuingOrganization: 'DecodeLabs',
      dateLabel: 'June 12, 2026 – July 12, 2026',
      kind: 'Virtual Internship',
      domain: 'AI & Data Science',
      credentialId: 'DS062770',
      credentialMeta: 'Issued July 13, 2026 · Student ID: DS062770',
      description:
        'Completed hands-on data science virtual internship tasks spanning practical analysis, applied problem solving, and collaborative deliverables.',
      credentialNote: 'Certificate of Completion · Global Internship Credential.',
      imageUrl: '/assets/aistudio/IMG-20261231-WA0004_cd7700ea.jpg',
      pdfUrl: '',
      verificationUrl: '',
      published: true,
    },
    {
      id: 'cert-alison-ml',
      title: 'Data Analytics - Introduction to Machine Learning',
      issuingOrganization: 'Alison (CPD Certified)',
      dateLabel: '08/07/2025',
      kind: 'Certification',
      domain: 'AI & Data Science',
      credentialId: '1631-58030047',
      credentialMeta: 'CPD Certified · Date of Award: 08/07/2025',
      description:
        'Structured introduction to machine learning fundamentals, supervised/unsupervised modeling concepts, and data analytics workflows.',
      credentialNote: 'Verification Code: 1631-58030047.',
      imageUrl: '/assets/aistudio/IMG-20261231-WA0006_1e8221aa.jpg',
      pdfUrl: '',
      verificationUrl: '',
      published: true,
    },
    {
      id: 'cert-tedx',
      title: 'TEDx Conference Participation',
      issuingOrganization: 'TEDx',
      dateLabel: '',
      kind: 'Conference Participation',
      domain: 'Professional Exposure',
      description:
        'Active participation in the TEDx conference experience engaging with multidisciplinary ideas across technology, design, and innovation.',
      credentialNote: 'Participation record (certificate upload optional in Admin).',
      imageUrl: '',
      pdfUrl: '',
      verificationUrl: '',
      published: true,
    },
  ],
  achievements: [
    {
      id: 'ach-copyright',
      category: 'Copyright',
      title: 'Copyright Grant — SW-2026023289',
      organization: 'Copyright Office, Government of India',
      dateLabel: '10/07/2026',
      description:
        'Registered copyright for "AI - Driven Smart Road Audit System with QR-Based Public Complaint Integration" (Application No. SW-13560/2026-CO, filed 25/03/2026). Co-authored with Dr. P. Maniraj Kumar and Mithran B.',
      published: true,
    },
    {
      id: 'ach-nptel',
      category: 'Certification',
      title: 'NPTEL — VLSI Design Flow: RTL to GDS',
      organization: 'IIIT Delhi & IIT Madras (SWAYAM)',
      dateLabel: 'Jul–Oct 2026',
      description:
        'Completed 12-week certification (Roll No. NPTEL26EE147S659501889, 50% consolidated score, 4 credits recommended).',
      published: true,
    },
    {
      id: 'ach-decodelabs',
      category: 'Bootcamp',
      title: 'DecodeLabs Virtual Internship — Data Science',
      organization: 'DecodeLabs',
      dateLabel: 'July 13, 2026',
      description:
        'Completed one-month Data Science Virtual Internship (June 12 – July 12, 2026, Student ID: DS062770).',
      published: true,
    },
    {
      id: 'ach-redhat',
      category: 'Certification',
      title: 'Red Hat Linux Fundamentals (RH104 - RHA Ver. 9.1)',
      organization: 'Red Hat Training',
      dateLabel: 'March 27, 2026',
      description:
        'Completed 16 credit hours of Red Hat Linux Fundamentals attendance verified via Credly.',
      published: true,
    },
    {
      id: 'ach-alison-linux',
      category: 'Certification',
      title: 'Linux Network Administrator',
      organization: 'Alison (CPD Certified)',
      dateLabel: '6/12/2025',
      description:
        'Completed CPD-certified Linux network administration training (Verification Code: 3517-50030047).',
      published: true,
    },
    {
      id: 'ach-alison-ml',
      category: 'Certification',
      title: 'Data Analytics - Introduction to Machine Learning',
      organization: 'Alison (CPD Certified)',
      dateLabel: '08/07/2025',
      description:
        'Completed CPD-certified machine learning and data analytics coursework (Verification Code: 1631-58030047).',
      published: true,
    },
    {
      id: 'ach-patents',
      category: 'Patent',
      title: 'Three Published Patents',
      organization: 'Intellectual Property Portfolio',
      dateLabel: '',
      description:
        'Published patent filings spanning the Multi-Mission Drone System, Non-Intrusive Person and Border Scanning Device, and Tri-Layer Cup Design.',
      published: true,
    },
    {
      id: 'ach-tedx',
      category: 'Conference',
      title: 'TEDx Conference Participation',
      organization: 'TEDx',
      dateLabel: '',
      description:
        'Participated in a TEDx conference focused on innovation, leadership, and emerging ideas.',
      published: true,
    },
    {
      id: 'ach-projects',
      category: 'Project',
      title: 'Technical & Deep-Tech Venture Development',
      organization: 'Independent Engineering Work',
      dateLabel: 'Ongoing',
      description:
        'Active development across MASHA AIOS, Eden Sync, VLSI Expert, and the Underwater Multi-Mission Monitoring System.',
      published: true,
    },
  ],
  updatedAt: '2026-12-31T00:00:00.000Z',
};
