import { degreesToRadians } from "../math/degreesToRadians";
import type { Params } from "./types";

export const GRAVITY = 9.81;

export const defaultParams: Params = {
    mass: 0.6,                                      //kg
    gravity: GRAVITY,
    maxThrust: (4 * 1500) / 1000 * GRAVITY,         //4 motors x 1500 gf -> Newton
    rho: 1.225,                                     //kg/m^3, see level
    cd: 1.0,
    area: 0.02,                                     //meter square
    throttleExpo: 0,
    throttleMid: 0.5,
    motorTau: 0.033,
    pitchExpo: 0,
    pitchMaxRate: degreesToRadians(670),            // 670 deg/s -> rad/s
    pitchCenterSensitivity: degreesToRadians(70),   // 70 deg/s per unit stick -> rad/s
};