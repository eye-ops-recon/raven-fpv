import type { State } from "./types";

// Level drone at rest at the origin, motor stopped.
export const defaultState: State = {
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    motor: 0,
    theta: 0,
};