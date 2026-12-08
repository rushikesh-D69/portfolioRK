// Skill graph data — rendered by src/components/skills/SkillGraph.tsx.
//
// Hierarchy:  domain  →  skill (engineering competency)  →  tools
//   tools = the specific chips, controllers, sensors, software and libraries
//   actually used to practise that skill. They form the outer ring when a
//   domain is opened on the graph.
//
// level: 1 Aware · 2 Beginner · 3 Proficient · 4 Advanced · 5 Expert
// projectTags: tags from src/data/projects.ts / research.ts that count as
//   evidence; matching projects are listed under "Applied in".
// evidence: work that isn't in projects.ts (e.g. GitHub-only repos).

export type SkillLevel = 1 | 2 | 3 | 4 | 5;

export interface Evidence {
  title: string;
  href?: string;
}

export interface Skill {
  name: string;
  level: SkillLevel;
  /** One line: what this skill means in practice. */
  summary: string;
  /** Specific systems, controllers, sensors, software and libraries. */
  tools: string[];
  projectTags?: string[];
  evidence?: Evidence[];
}

export interface SkillDomain {
  id: string;
  name: string;
  /** Short label shown on the graph. */
  short: string;
  color: string;
  description: string;
  skills: Skill[];
}

export const levelLabels: Record<SkillLevel, string> = {
  1: "Aware",
  2: "Beginner",
  3: "Proficient",
  4: "Advanced",
  5: "Expert",
};

export const levelDescriptions: Record<SkillLevel, string> = {
  1: "Know what it is and where it fits.",
  2: "Have used it with guidance or in small experiments.",
  3: "Can build working things with it independently.",
  4: "Have shipped multiple projects with it; can debug deep issues.",
  5: "Go-to skill; could teach it and design systems around it.",
};

const AERIS: Evidence = {
  title: "AERIS – Language-Guided Indoor Drone (LLM + VLM)",
  href: "https://github.com/rushikesh-D69/AERIS_llm_vlm_drone",
};
const FOLLOWBOT: Evidence = {
  title: "Vision-Based Human-Following TurtleBot",
  href: "https://github.com/rushikesh-D69/Human-Following-Turtle-bot",
};

export const skillDomains: SkillDomain[] = [
  {
    id: "embedded",
    name: "Embedded Systems",
    short: "Embedded",
    color: "#3B82F6",
    description: "Firmware, real-time systems, and hardware–software integration on microcontrollers and SBCs.",
    skills: [
      {
        name: "Bare-metal Firmware",
        level: 5,
        summary: "Register-level firmware with timers, interrupts and GPIO — no OS underneath.",
        tools: ["LPC2138 (ARM7TDMI)", "Embedded C", "Timers & interrupts", "GPIO keypad input", "7-segment multiplexing", "Character LCD driver"],
        projectTags: ["Embedded C", "ARM7", "LPC2138"],
      },
      {
        name: "RTOS Application Design",
        level: 4,
        summary: "Splitting firmware into prioritised tasks that share data safely and respond deterministically.",
        tools: ["FreeRTOS", "STM32F446RE (Cortex-M4)", "ESP32 dual-core", "Task priorities", "Queues", "STM32CubeMX", "Keil MDK-ARM"],
        projectTags: ["FreeRTOS"],
      },
      {
        name: "Sensor & Actuator Interfacing",
        level: 4,
        summary: "Bringing up sensors, displays and actuators over the right bus for each part.",
        tools: ["DS18B20 (1-Wire)", "MQ-2 gas sensor (ADC)", "MPU-6050 IMU (I²C)", "PCF8574 I²C LCD", "SG90 servo (PWM)", "TB6612FNG motor driver", "UART"],
        projectTags: ["Sensors", "LCD", "7-Segment", "STM32"],
      },
      {
        name: "IoT & Connected Devices",
        level: 4,
        summary: "Device-to-cloud telemetry, remote control, and graceful behaviour when the link drops.",
        tools: ["ESP32 Wi-Fi", "MQTT", "Adafruit IO", "WebSocket", "Bluetooth (HC-05)", "Offline OLED + buzzer fallback"],
        projectTags: ["IoT", "WebSocket", "Bluetooth"],
      },
      {
        name: "Embedded Linux Integration",
        level: 3,
        summary: "Running perception and control software on single-board computers.",
        tools: ["Raspberry Pi 4B", "Ubuntu 22.04", "UDP sensor streaming", "On-device Python"],
        projectTags: ["Raspberry Pi"],
        evidence: [FOLLOWBOT],
      },
      {
        name: "Hardware Debugging",
        level: 4,
        summary: "Bench bring-up and fault-finding on real boards.",
        tools: ["Oscilloscope", "Logic analyser", "Multimeter", "Serial monitor"],
      },
    ],
  },
  {
    id: "electronics",
    name: "Electronics & Circuit Design",
    short: "Electronics",
    color: "#F59E0B",
    description: "Analog, digital and transistor-level circuit design — verified in simulation, then built.",
    skills: [
      {
        name: "Analog Circuit Design",
        level: 4,
        summary: "Op-amp signal chains, oscillators and analog computation.",
        tools: ["Op-amp integrators", "Analog ODE solver", "Oscillators", "Tone generation"],
        projectTags: ["Analog", "Op-Amp", "Circuit Design"],
      },
      {
        name: "Digital Logic Design",
        level: 4,
        summary: "Counters, carry and reset logic built from discrete ICs.",
        tools: ["CD4026 counters", "NE555 timer", "7411 AND gates", "7-segment displays", "Carry / reset logic"],
        projectTags: ["Digital Logic", "IC Design"],
      },
      {
        name: "CMOS / VLSI Design",
        level: 3,
        summary: "Transistor-level design, sizing and characterisation in 45 nm.",
        tools: ["Cadence Virtuoso", "gpdk045 (45 nm)", "Dynamic comparator", "5:2 compressor", "SAR ADC"],
        projectTags: ["CMOS", "VLSI", "Cadence Virtuoso"],
      },
      {
        name: "Circuit Simulation",
        level: 4,
        summary: "Validating circuits before they touch a breadboard.",
        tools: ["Proteus", "NI Multisim", "LTSpice", "Qucs"],
        projectTags: ["Simulation", "Qucs", "Digital Logic"],
      },
      {
        name: "Power Electronics",
        level: 3,
        summary: "Converter analysis and harmonic behaviour of power circuits.",
        tools: ["AC–DC rectifiers", "Harmonic / FFT analysis"],
        projectTags: ["Power Electronics"],
      },
    ],
  },
  {
    id: "control",
    name: "Control Systems",
    short: "Control",
    color: "#F43F5E",
    description: "Modelling dynamic systems and designing the controllers that drive them.",
    skills: [
      {
        name: "Control System Design",
        level: 4,
        summary: "Stability analysis and controller design for dynamic systems.",
        tools: ["Root locus", "PID tuning", "Bode / stability analysis", "ABS slip control"],
        projectTags: ["Control Systems"],
      },
      {
        name: "Model-Based Design",
        level: 4,
        summary: "System-level modelling and simulation before hardware.",
        tools: ["MATLAB", "Simulink", "Simscape Multibody"],
        projectTags: ["Simulink"],
        evidence: [AERIS],
      },
      {
        name: "Motor Drives & Control",
        level: 3,
        summary: "Modelling and controlling electric machines.",
        tools: ["Field-oriented control", "PMSM", "BLDC"],
        projectTags: ["FOC", "BLDC", "PMSM"],
      },
      {
        name: "Energy Management Systems",
        level: 2,
        summary: "Hierarchical control of microgrids and battery storage.",
        tools: ["Hierarchical EMS", "BESS", "Microgrid control"],
        projectTags: ["Microgrid", "BESS", "EMS"],
      },
    ],
  },
  {
    id: "robotics",
    name: "Robotics & Embodied AI",
    short: "Robotics AI",
    color: "#F97316",
    description:
      "Robots that perceive, reason and act — from language-commanded drones to person-following ground robots.",
    skills: [
      {
        name: "Language-Guided Planning",
        level: 4,
        summary: "Turning natural-language instructions into validated robot skill plans, with replanning when the world changes.",
        tools: ["Gemini Robotics-ER", "Qwen 2.5 (Ollama)", "Skill DSL", "Intent router", "Replan manager"],
        evidence: [AERIS],
      },
      {
        name: "Vision-Language Grounding",
        level: 3,
        summary: "Finding what an instruction refers to with a VLM, then verifying it in metres against depth.",
        tools: ["Gemini VLM", "Qwen-VL", "RGB-D height map", "ArUco calibration"],
        evidence: [AERIS],
      },
      {
        name: "Perception & Tracking",
        level: 4,
        summary: "Detecting, re-identifying and tracking people and objects in real time.",
        tools: ["MediaPipe Pose", "OpenCV", "Colour-histogram re-ID", "Gesture recognition"],
        projectTags: ["OpenCV"],
        evidence: [FOLLOWBOT, AERIS],
      },
      {
        name: "Sensor Fusion & Estimation",
        level: 3,
        summary: "Combining noisy sensors into one reliable estimate of where things are.",
        tools: ["Kalman filter", "EKF", "Camera–LiDAR fusion", "PMW3901 optical flow", "VL53L1X ToF"],
        evidence: [FOLLOWBOT, AERIS],
      },
      {
        name: "Motion Planning & Navigation",
        level: 4,
        summary: "Planning collision-free paths and recovering when the target is lost.",
        tools: ["A*", "LDS-02 LiDAR map", "Obstacle-aware routing", "Search behaviour"],
        evidence: [FOLLOWBOT, AERIS],
      },
      {
        name: "Mobile Robot & UAV Control",
        level: 4,
        summary: "Closing the loop on ground robots and quadrotors — following, hovering, holding position.",
        tools: ["ROS 2 Humble", "TurtleBot3 (OpenCR)", "LiteWing ESP32-S3", "Cascaded flight PID", "Distance-keeping PID"],
        evidence: [FOLLOWBOT, AERIS],
      },
      {
        name: "Digital Twins & HIL Testing",
        level: 4,
        summary: "Validating robots in physics simulation and hardware-in-the-loop before real hardware.",
        tools: ["Simscape Multibody", "Unreal Engine", "CARLA", "Virtual-Pi HIL", "pytest benchmarks"],
        projectTags: ["CARLA"],
        evidence: [AERIS, FOLLOWBOT],
      },
      {
        name: "Robot Safety Systems",
        level: 3,
        summary: "Hard limits below the planner so no model output can make the robot unsafe.",
        tools: ["Plan safety validator", "Geofence & speed caps", "Command watchdog", "E-stop / auto-land", "LiDAR stop zone"],
        evidence: [AERIS, FOLLOWBOT],
      },
      {
        name: "ADAS & Autonomy",
        level: 4,
        summary: "Perception-to-actuation pipelines for autonomous vehicles.",
        tools: ["Lane keeping", "Adaptive cruise", "Sign recognition", "Traffic-light recognition", "Decision manager"],
        projectTags: ["ADAS", "CARLA"],
      },
      {
        name: "Robot Kinematics",
        level: 3,
        summary: "Forward and inverse kinematics for multi-joint manipulators.",
        tools: ["Forward kinematics", "Inverse kinematics", "5-DOF servo arm", "Three.js visualiser"],
        projectTags: ["Kinematics", "Robotics"],
      },
    ],
  },
  {
    id: "signals",
    name: "Signals & Communications",
    short: "Signals",
    color: "#06B6D4",
    description: "Processing signals and modelling the wireless, radar and satellite links that carry them.",
    skills: [
      {
        name: "Digital Signal Processing",
        level: 4,
        summary: "Spectral analysis and filtering of real sensor signals.",
        tools: ["FFT", "Digital filtering", "Spectral analysis", "NumPy / SciPy"],
        projectTags: ["FFT"],
      },
      {
        name: "Wireless Systems Modelling",
        level: 3,
        summary: "Link-level modelling of next-generation wireless channels and impairments.",
        tools: ["RIS", "Beamforming", "Phase-noise modelling", "5G concepts"],
        projectTags: ["RIS", "Wireless", "Beamforming"],
      },
      {
        name: "Radar Sensing",
        level: 3,
        summary: "Doppler radar for detecting motion and vital signs through walls.",
        tools: ["Microwave Doppler radar", "Vital-sign extraction"],
        projectTags: ["Microwave Radar"],
      },
      {
        name: "Satellite / NTN Systems",
        level: 2,
        summary: "Non-terrestrial network topology and satellite–ground links.",
        tools: ["NTN topology", "Orbital node modelling"],
        projectTags: ["NTN"],
      },
    ],
  },
  {
    id: "ml",
    name: "Machine Learning",
    short: "ML",
    color: "#10B981",
    description: "Models that learn from data — and get deployed onto real, constrained hardware.",
    skills: [
      {
        name: "Predictive Modelling",
        level: 4,
        summary: "Classical ML for classification, regression and fault prediction.",
        tools: ["scikit-learn", "XGBoost", "LightGBM", "Pandas", "Feature engineering"],
        projectTags: ["scikit-learn", "XGBoost", "LightGBM", "Regression", "Feature Engineering"],
      },
      {
        name: "Deep Learning",
        level: 3,
        summary: "Neural networks for audio, sequence and time-series data.",
        tools: ["CNN", "LSTM", "MobileNetV2"],
        projectTags: ["CNN", "LSTM"],
      },
      {
        name: "Edge AI Deployment",
        level: 3,
        summary: "Quantising and running models on low-power hardware.",
        tools: ["TFLite", "INT8 quantisation", "Raspberry Pi inference"],
        projectTags: ["TFLite", "Embedded AI"],
      },
      {
        name: "Reinforcement Learning",
        level: 2,
        summary: "Learning policies for resource allocation.",
        tools: ["DQN"],
        projectTags: ["DQN"],
      },
    ],
  },
  {
    id: "software",
    name: "Software Engineering",
    short: "Software",
    color: "#8B5CF6",
    description: "Building the apps, tools and interfaces around the hardware.",
    skills: [
      {
        name: "C / C++ Programming",
        level: 4,
        summary: "Systems-level programming for firmware and performance-critical code.",
        tools: ["C", "C++", "Arduino IDE / STM32duino"],
        projectTags: ["C", "Embedded C"],
      },
      {
        name: "Python Tooling",
        level: 5,
        summary: "Scripts, data pipelines, hardware links and engineering web tools.",
        tools: ["Streamlit", "Flask", "Jupyter", "pyserial"],
        projectTags: ["Python", "Streamlit", "Flask", "Jupyter"],
      },
      {
        name: "Mobile App Development",
        level: 4,
        summary: "Cross-platform apps, including hardware companion apps.",
        tools: ["Flutter", "Dart", "Android"],
        projectTags: ["Flutter", "Android"],
      },
      {
        name: "Web & 3D Interfaces",
        level: 3,
        summary: "Interactive dashboards, 3D visualisation and browser extensions.",
        tools: ["JavaScript", "TypeScript", "React / Next.js", "Three.js", "Chrome extensions"],
        projectTags: ["JavaScript", "Three.js", "Vite"],
      },
      {
        name: "Dev Workflow",
        level: 4,
        summary: "Version control and day-to-day Linux development.",
        tools: ["Git & GitHub", "Linux / Bash", "VS Code"],
      },
    ],
  },
];
