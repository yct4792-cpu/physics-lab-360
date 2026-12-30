# Case ledger

Written by `node tools/docs.mjs` from the code and the saved test results (numeric run 2026-12-30T13:35Z).

| Count | Cases |
|---|---|
| Planned | 100 |
| Implemented (model, apparatus, lesson) | 100 |
| Numerical pass against the reference | 100 |
| Interaction pass, WebGL (emulated) | 100 |
| Interaction pass, 2D canvas (emulated) | 100 |
| Science text checked against an opened source | 100 |

"Interaction pass" means a script pressed the real buttons: prediction, record A, record B, comparison, explanation at three depths, challenge solved, save read back.
"Science text checked" means the linked page was opened and supports the relation. No physicist or teacher has reviewed the texts.

| ID | Experiment | Reading | A | B | Extra inputs | Numbers | WebGL | Canvas | Sources |
|---|---|---|---|---|---|---|---|---|---|
| | **1 Motion gallery** | | | | | | | | |
| 001 | Twin drop 双球下落 | Brass ball fall time, s | 1 → 1 | 5 → 1 | air density, drop clearance | pass | pass | pass | 2.7, 5.2 |
| 002 | Moon jump 月球跳跃 | Highest rise, m | 9.81 → 0.45872 | 1.62 → 2.7778 | take-off speed | pass | pass | pass | 2.7 |
| 003 | Speed gates 光电门 | Time between gates, s | 2 → 6 | 6 → 2 | gate spacing | pass | pass | pass | 2.3 |
| 004 | Turbo rail 加速轨道 | Distance travelled, m | 1 → 8 | 3 → 24 | run time | pass | pass | pass | 2.5 |
| 005 | Brake trail 刹车轨迹 | Stopping distance, m | 4 → 4 | 8 → 16 | braking, reaction delay | pass | pass | pass | 2.5 |
| 006 | River ferry 渡河小船 | Downstream drift, m | 0.5 → 5 | 2 → 20 | boat speed in water, watch from | pass | pass | pass | 3.5 |
| 007 | Table roll 桌边滚落 | Landing reach, m | 1 → 0.5 | 4 → 2 | ledge height | pass | pass | pass | 3.4 |
| 008 | Basket arc 投篮弧线 | Distance back at throw height, m | 15 → 5.0968 | 45 → 10.194 | throw speed | pass | pass | pass | 4.3, 3.4 |
| 009 | Passing train 列车追赶 | Catch-up time, s | 8 → 10 | 11 → 5 | head start, train speed | pass | pass | pass | 2.3, 3.5 |
| 010 | Carousel speed 旋转木马 | Rim speed of the unicorn, m/s | 1 → 2 | 3 → 6 | turning rate | pass | pass | pass | 6.1 |
| | **2 Force workshop** | | | | | | | | |
| 011 | Cargo sled 货运滑车 | Acceleration, m/s² | 2 → 6 | 6 → 2 | pull, runner friction | pass | pass | pass | 4.3 |
| 012 | Tug arena 拔河擂台 | Net force, right is +, N | 6 → -4 | 14 → 4 | left pull | pass | pass | pass | 4.3 |
| 013 | Grip test 摩擦测试 | Friction while sliding, N | 0.1 → 2 | 0.6 → 12 | normal load | pass | pass | pass | 5.1 |
| 014 | Tilt track 倾斜轨道 | Downhill acceleration, m/s² | 0 → 0 | 30 → 4.905 | cart mass | pass | pass | pass | 4.5 |
| 015 | Spring scale 弹簧秤 | Tension, N | 0.04 → 2 | 0.12 → 6 | spring stiffness | pass | pass | pass | 16.1 |
| 016 | Lift scale 电梯体重秤 | Scale force, N | -2 → 156.2 | 2 → 236.2 | parcel mass | pass | pass | pass | 4.7 |
| 017 | Static limit 静摩擦极限 | Pull when it slips, N | 0.2 → 10 | 0.8 → 40 | normal load | pass | pass | pass | 5.1 |
| 018 | Bend tester 转弯测试 | Inward net force, N | 2 → 2 | 6 → 18 | bend radius, buggy mass | pass | pass | pass | 6.3 |
| 019 | Wind tunnel 风洞 | Drag, N | 4 → 4.8 | 8 → 19.2 | frontal area, drag coefficient | pass | pass | pass | 5.2 |
| 020 | Counterweights 滑轮配重 | Acceleration, m/s² | 2 → 3.27 | 3 → 4.905 | lighter mass | pass | pass | pass | 6.1 |
| | **3 Energy park** | | | | | | | | |
| 021 | Coaster canyon 峡谷过山车 | Speed at the valley floor, m/s | 5 → 9.9046 | 20 → 19.809 | push at the start | pass | pass | pass | 7.3 |
| 022 | Tower crane 塔吊 | Energy gained, J | 1 → 19.62 | 5 → 98.1 | load mass | pass | pass | pass | 7.3 |
| 023 | Flyby gate 动能门 | Kinetic energy, J | 2 → 8 | 4 → 32 | glider mass | pass | pass | pass | 7.2 |
| 024 | Elastic vault 弹性储能 | Stored energy, J | 0.1 → 1 | 0.3 → 9 | spring stiffness | pass | pass | pass | 7.4, 16.1 |
| 025 | Angled haul 斜拉箱子 | Work done, J | 0 → 50 | 60 → 25 | pull, distance | pass | pass | pass | 7.1 |
| 026 | Power race 功率赛跑 | Average useful power, W | 3 → 200 | 12 → 50 | energy needed | pass | pass | pass | 7.7 |
| 027 | Generator losses 发电损耗 | Useful output, J | 0.4 → 200 | 0.9 → 450 | energy put in | pass | pass | pass | 7.6 |
| 028 | Friction heater 摩擦生热 | Heat made, J | 2 → 8 | 7 → 28 | friction | pass | pass | pass | 7.5 |
| 029 | Loop summit 环形轨道 | Lowest start that stays on, m | 2 → 5 | 5 → 12.5 | start height ÷ radius | pass | pass | pass | L11, 6.3 |
| 030 | Battery runway 电池续航 | Running time, h | 10 → 6 | 30 → 2 | full battery | pass | pass | pass | 7.7 |
| | **4 Collision and rotation** | | | | | | | | |
| 031 | Docking cars 小车对接 | Shared speed, m/s | 2 → 1 | 6 → 3 | waiting cart mass | pass | pass | pass | 8.5, 8.3 |
| 032 | Elastic swap 弹性碰撞 | Striker after impact, m/s | 1 → -6.3416e-11 | 3 → -1.5 | striker speed | pass | pass | pass | 8.4 |
| 033 | Bounce tower 弹跳塔 | First rebound height, m | 0.5 → 1 | 0.9 → 3.24 | drop height | pass | pass | pass | 8.5 |
| 034 | Cushion landing 缓冲着陆 | Average force, N | 0.1 → 120 | 0.6 → 20 | impulse to absorb | pass | pass | pass | 8.2 |
| 035 | Skater pair 双人滑冰 | Other skater’s velocity, m/s | 2 → -3 | 3 → -2 | push (momentum of first) | pass | pass | pass | 8.3 |
| 036 | Balance beam 平衡木 | Force that balances, N | 1 → 12 | 3 → 4 | known force, its arm | pass | pass | pass | 9.2 |
| 037 | Door torque 开门力矩 | Torque, N·m | 0.2 → 3 | 0.8 → 12 | push, push angle to the door | pass | pass | pass | 9.2 |
| 038 | Spin chair 旋转椅 | Spin rate, rad/s | 6 → 2 | 2 → 6 | angular momentum | pass | pass | pass | 10.5 |
| 039 | Gear wall 齿轮墙 | Driven gear speed, rpm | 24 → 30 | 36 → 20 | driver speed | pass | pass | pass | 12.1 |
| 040 | Rolling race 滚动竞赛 | Speed at the bottom, m/s | 0.7 → 3.1321 | 2.8 → 6.2642 | rolling shape | pass | pass | pass | 10.4, 11.1 |
| | **5 Water hall** | | | | | | | | |
| 041 | Dive bell 潜水钟 | Gauge pressure, Pa | 2 → 19620 | 10 → 98100 | water | pass | pass | pass | 11.4 |
| 042 | Float dock 漂浮码头 | Part under water, % | 250 → 25 | 800 → 80 | liquid density | pass | pass | pass | 11.7 |
| 043 | Sunken treasure 水下宝箱 | Buoyancy, N | 1 → 9.81 | 5 → 49.05 | depth of its top, box mass | pass | pass | pass | 11.7 |
| 044 | Hydraulic lift 液压升降台 | Lifting force, N | 6 → 30 | 20 → 100 | push on 2 cm² piston | pass | pass | pass | 11.5 |
| 045 | River throat 管道缩口 | Speed in the throat, m/s | 60 → 2 | 30 → 4 | flow | pass | pass | pass | 12.1 |
| 046 | Fountain jet 喷泉水柱 | Exit speed, m/s | 0.5 → 3.1321 | 2 → 6.2642 | hole height | pass | pass | pass | 12.3 |
| 047 | Venturi windows 文丘里管 | Pressure drop, Pa | 2 → 1500 | 3 → 4000 | upstream speed | pass | pass | pass | 12.2 |
| 048 | U-tube gauge U形压力计 | Level separation, m | 981 → 0.1 | 2943 → 0.3 | liquid density | pass | pass | pass | 11.6 |
| 049 | Raft load 木筏载重 | Extra draft, m | 100 → 0.05 | 400 → 0.2 | raft area | pass | pass | pass | 11.7 |
| 050 | Waterwheel 水轮机 | Shaft power, W | 2 → 78.48 | 10 → 392.4 | wheel efficiency, drop | pass | pass | pass | 12.3 |
| | **6 Wave theatre** | | | | | | | | |
| 051 | Pendulum clock 单摆时钟 | Time for one swing, s | 0.25 → 1.0032 | 1 → 2.0064 | release angle | pass | pass | pass | 16.4 |
| 052 | Spring dance 弹簧振子 | Time for one cycle, s | 1 → 0.62832 | 4 → 1.2566 | spring stiffness, pull-back | pass | pass | pass | 16.3 |
| 053 | Ripple ruler 波纹尺 | Wavelength, m | 2 → 3 | 6 → 1 | wave speed | pass | pass | pass | 16.9 |
| 054 | Guitar string 吉他弦 | Fundamental frequency, Hz | 25 → 50 | 100 → 100 | string length | pass | pass | pass | 16.10 |
| 055 | Echo cave 回声洞穴 | Echo delay, s | 34.3 → 0.2 | 171.5 → 1 | speed of sound | pass | pass | pass | 17.2 |
| 056 | Beat studio 拍频录音室 | Beats each second, Hz | 442 → 2 | 447 → 7 | listen to | pass | pass | pass | 16.10 |
| 057 | Passing whistle 多普勒汽笛 | Frequency heard, Hz | 0 → 400 | 34.3 → 444.44 | whistle frequency | pass | pass | pass | 17.4 |
| 058 | Pipe organ 管风琴 | Fundamental frequency, Hz | 0.25 → 343 | 0.5 → 171.5 | pattern shown | pass | pass | pass | 17.5 |
| 059 | Sound sphere 声波球面 | Intensity compared with 1 m, × | 2 → 0.25 | 4 → 0.0625 | source power | pass | pass | pass | 16.4 |
| 060 | Phase pool 相位水池 | Amplitude at the probe | 0 → 2 | 180 → 0 | second wave amplitude | pass | pass | pass | 16.5, 16.10 |
| | **7 Light observatory** | | | | | | | | |
| 061 | Mirror maze 镜面迷宫 | Reflected beam turned, ° | 5 → 10 | 20 → 40 | starting incidence | pass | pass | pass | 1, 25.2 |
| 062 | Underwater beam 水下光束 | Refraction angle, ° | 0 → 0 | 30 → 22.024 | liquid index | pass | pass | pass | 25.3 |
| 063 | Light trap 全反射光阱 | Critical angle, ° | 1.5 → 41.81 | 2 → 30 | beam angle inside | pass | pass | pass | 25.4 |
| 064 | Camera focus 相机对焦 | Sharp image distance, cm | 15 → 30 | 30 → 15 | focal length, screen distance | pass | pass | pass | 25.6 |
| 065 | Pinhole city 针孔城市 | Image height, cm | 10 → 5 | 30 → 15 | tower distance, tower height | pass | pass | pass | Developing, 25.1 |
| 066 | Shadow stage 影子舞台 | Shadow height, m | 2 → 3 | 3 → 2 | puppet height | pass | pass | pass | Making, 25.1 |
| 067 | Polarizer wheels 偏振片 | Light let through, % | 0 → 100 | 60 → 25 | filter in between | pass | pass | pass | 27.8 |
| 068 | Double slit 双缝干涉 | Fringe spacing, mm | 0.25 → 4 | 0.5 → 2 | wavelength | pass | pass | pass | 3.2 |
| 069 | Rainbow grating 光栅彩虹 | First-order angle, ° | 500 → 30 | 600 → 36.87 | line spacing | pass | pass | pass | 27.4 |
| 070 | Glass race 玻璃光赛道 | Light speed in glass, Mm/s | 1.5 → 200 | 2 → 150 | track length | pass | pass | pass | 25.3 |
| | **8 Circuit atelier** | | | | | | | | |
| 071 | Ohm bridge 欧姆定律 | Current, mA | 2 → 20 | 5 → 50 | resistor | pass | pass | pass | 20.2 |
| 072 | Series train 串联列车 | Loop current, mA | 100 → 30 | 200 → 20 | supply voltage | pass | pass | pass | 21.1 |
| 073 | Parallel lanes 并联车道 | Combined resistance, Ω | 120 → 60 | 60 → 40 | supply voltage | pass | pass | pass | 21.1 |
| 074 | Divider tower 分压塔 | Output voltage, V | 1 → 3 | 2 → 4 | upper resistor, load on the output | pass | pass | pass | 21.1 |
| 075 | Resistor glow 电阻功率 | Power turned to heat, mW | 2 → 20 | 4 → 80 | resistor | pass | pass | pass | 20.4 |
| 076 | Charge counter 电荷计数器 | Charge passed, mC | 3 → 6 | 10 → 20 | current | pass | pass | pass | 20.1 |
| 077 | Capacitor plates 电容极板 | Capacitance, pF | 1 → 88.54 | 2 → 44.27 | plate area, voltage | pass | pass | pass | 19.5 |
| 078 | RC sunrise 电容充电 | Capacitor voltage, V | 1 → 3.1606 | 3 → 4.7511 | resistor, capacitor | pass | pass | pass | 21.6 |
| 079 | RC sunset 电容放电 | Voltage left, V | 0 → 4 | 2 → 0.54134 | resistor, capacitor | pass | pass | pass | 21.6 |
| 080 | Filter mixer 低通滤波 | Gain | 1 → 0.70711 | 10 → 0.099504 | input peak | pass | pass | pass | Filters |
| | **9 Magnet and motor hall** | | | | | | | | |
| 081 | Compass ring 导线磁场 | Field strength, µT | 1 → 40 | 4 → 10 | wire current | pass | pass | pass | 22.9 |
| 082 | Coil core 长螺线管 | Field inside, mT | 0.5 → 0.62832 | 2 → 2.5133 | turns per metre | pass | pass | pass | 22.9 |
| 083 | Sliding wire 通电导线受力 | Force, up is +, N | -2 → -0.2 | 3 → 0.3 | field strength, wire length in field | pass | pass | pass | 22.7 |
| 084 | Flux window 磁通窗口 | Magnetic flux, Wb | 0 → 0.1 | 60 → 0.05 | field strength, loop area | pass | pass | pass | 23.1 |
| 085 | Magnet plunge 磁铁入线圈 | Average induced voltage, V | 0.1 → 2 | 0.4 → 0.5 | coil turns, magnet moves | pass | pass | pass | 23.2 |
| 086 | Rotor lab 电机转矩 | Torque, N·m | 30 → 0.1 | 90 → 0.2 | coil current, field strength | pass | pass | pass | 22.8 |
| 087 | Hand generator 手摇发电机 | Peak voltage, V | 5 → 1 | 20 → 4 | coil turns, field strength | pass | pass | pass | 23.5 |
| 088 | Transformer twins 变压器 | Output voltage, V RMS | 50 → 2 | 150 → 6 | input voltage | pass | pass | pass | 23.7 |
| 089 | Inductor vault 电感储能 | Stored energy, J | 1 → 0.1 | 3 → 0.9 | inductance | pass | pass | pass | 23.9 |
| 090 | LC exchange 电磁振荡 | Oscillation frequency, Hz | 100 → 159.15 | 400 → 79.577 | inductance | pass | pass | pass | 14.5, 23.12 |
| | **10 Thermal dome** | | | | | | | | |
| 091 | Water warming 水温变化 | Temperature rise, K | 0.5 → 2 | 2 → 0.5 | heat delivered | pass | pass | pass | 14.2 |
| 092 | Ice shelf 冰块融化 | Ice melted, kg | 33.4 → 0.1 | 167 → 0.5 | ice at the start | pass | pass | pass | 14.3 |
| 093 | Mixing pools 冷热水混合 | Final temperature, °C | 1 → 50 | 2 → 60 | hot temperature, cold temperature | pass | pass | pass | 14.2 |
| 094 | Bridge gap 桥梁伸缩 | Growth, mm | 10 → 1.2 | 50 → 6 | bar material, bar length | pass | pass | pass | 13.2 |
| 095 | Wall cutaway 墙体导热 | Heat flow, W | 4 → 20 | 8 → 10 | temperature difference, conductivity | pass | pass | pass | 14.5 |
| 096 | Balloon piston 等温活塞 | Pressure, kPa | 1 → 200 | 4 → 50 | fixed temperature | pass | pass | pass | 13.3 |
| 097 | Floating piston 等压膨胀 | Gas volume, L | 350 → 3.5 | 450 → 4.5 | piston weight sets | pass | pass | pass | 13.3 |
| 098 | Cooling mug 冷却杯 | Drink temperature, °C | 10 → 42.073 | 20 → 28.12 | time constant, air temperature | pass | pass | pass | 2.8 |
| 099 | Radiant tile 热辐射板 | Emission ratio, × | 300 → 1 | 600 → 16 | compare with | pass | pass | pass | 14.7 |
| 100 | Engine ceiling 热机效率上限 | Highest possible efficiency, % | 400 → 25 | 600 → 50 | cold sink | pass | pass | pass | 15.4 |
