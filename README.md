# Adit Phanse · Robotics Portfolio

**🌐 Portfolio:** [aditphanse.github.io](https://aditphanse.github.io)
**🎮 Play TurboPi Quest:** [aditphanse.github.io/turbopi-quest](https://aditphanse.github.io/turbopi-quest/)
**🤖 Robot code:** [github.com/aditphanse/Hiwonder-TurboPi-](https://github.com/aditphanse/Hiwonder-TurboPi-)

I build robots that drive themselves. This repository hosts my portfolio website and **TurboPi Quest**, an interactive 3D demo of my self-driving robot car.

![My Hiwonder TurboPi robot](turbopi.jpg)

---

## The project: a self-driving Hiwonder TurboPi

I assembled a Hiwonder TurboPi robot kit and programmed it in Python to drive on its own on a taped test track. It can:

- **Follow lanes**, including curves. The camera finds the lane lines with OpenCV and the robot steers back to the centre using proportional-derivative (PD) control.
- **Stop for obstacles.** An ultrasonic sensor makes the robot slow down under 40 cm and stop at 20 cm, then carry on when the path is clear.
- **Obey traffic lights.** HSV colour masking detects red, yellow and green: red means stop, yellow means slow down, green means go.

I built each skill as its own program, then combined them into one control loop that checks, in order of priority: obstacle → red light → follow the lane.

| | |
|---|---|
| **Hardware** | Raspberry Pi 4B, STM32 motor driver board, camera module, HC-SR04 ultrasonic sensor, 4 mecanum wheels, 7.4 V Li-ion battery |
| **Software** | Python 3, OpenCV, multithreading, sensor filtering (median of 5 readings) |
| **Testing** | 10+ runs on the track, fixing lane loss, recovery after stopping, and false colour detections |

The full code and my 13-page design and build report are in the [Hiwonder-TurboPi- repository](https://github.com/aditphanse/Hiwonder-TurboPi-).

---

## TurboPi Quest: the interactive demo

A 3D browser game that lets anyone see how my robot thinks, with no installation needed.

- **Drive or watch.** Steer the robot yourself, or switch on **Autopilot** to watch it use the same rules and distances as my real code.
- **Mumbai traffic.** Kaali-peeli taxis and a BEST bus share the road. The robot keeps its distance, stops behind braking cars and waits in line at red lights, much like adaptive cruise control and automatic emergency braking in real cars.
- **Drive a taxi in front of the robot.** Brake suddenly and watch the robot react.
- **Robot camera view** (simulated). Shows what the robot "sees": lane lines, the traffic light it detects, and sonar distance.
- **7 levels** that explain the hardware, computer vision, sensors, decision logic, debugging and code.
- Set on the **Marine Drive Circuit** in Mumbai, my home city, with day and night modes and sound.

Built with three.js and plain JavaScript.

---

## Files

```
index.html          Portfolio website
turbopi.jpg         Photo of my robot
turbopi-quest/      TurboPi Quest (3D game)
  index.html        Game page
  track.js          Track shape
  traffic.js        Taxi and bus driving logic
  boxphysics.js     Obstacle physics
  models.js         3D models of the robot, taxi and bus
  scenery.js        Mumbai skyline and landmarks
  camview.js        Simulated robot camera view
  audio.js          Generated sound effects
```

---

## Contact

- **Email:** adit.phanse@gmail.com
- **LinkedIn:** [linkedin.com/in/aditphanse](https://www.linkedin.com/in/aditphanse)
- **GitHub:** [github.com/aditphanse](https://github.com/aditphanse)
